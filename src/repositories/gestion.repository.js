import { HttpError } from '../utils/http-error.js';

// Repositorio HTTP: no existe cliente SQL en este servicio.
export class GestionRepository {
  constructor({ gestionUrl, timeoutMs, fetchImpl = globalThis.fetch }) {
    this.url = gestionUrl;
    this.timeoutMs = timeoutMs;
    this.fetch = fetchImpl;
  }

  async request(path, signal, authorization) {
    let response;
    try {
      response = await this.fetch(new URL(path, this.url), {
        method: 'GET',
        headers: { Accept: 'application/json', ...(authorization ? { Authorization: authorization } : {}) },
        redirect: 'error', // nunca reenviar el Bearer a otro origen por redirección
        signal
      });
      if (!response.ok) {
        await response.body?.cancel().catch(() => {});
        if (response.status === 401) throw new HttpError(401, 'Gestión rechazó el token del usuario.');
        if (response.status === 403) throw new HttpError(403, 'Gestión rechazó el acceso solicitado.');
        if ([429, 503, 504].includes(response.status)) throw new HttpError(503, 'Gestión no está disponible temporalmente.');
        throw new HttpError(502, 'Gestión no pudo completar la consulta.');
      }
      if (!(response.headers.get('content-type') || '').toLowerCase().includes('application/json')) {
        await response.body?.cancel().catch(() => {});
        throw new HttpError(502, 'Gestión devolvió una respuesta que no es JSON.');
      }
      try { return await response.json(); }
      catch (error) {
        if (signal.aborted) throw error;
        throw new HttpError(502, 'Gestión devolvió JSON inválido.');
      }
    } catch (error) {
      if (error instanceof HttpError) throw error;
      if (signal.aborted) throw new HttpError(503, 'Gestión no respondió dentro del tiempo permitido.');
      throw new HttpError(502, 'No fue posible comunicarse con gestión.');
    }
  }

  async obtenerDatos(authorization) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const bodies = await Promise.all(['/api/usuarios', '/api/telefonos', '/api/perfiles-sociales']
        .map(path => this.request(path, controller.signal, authorization)));
      if (!bodies.every(body => body && Array.isArray(body.data))) {
        throw new HttpError(502, 'Gestión devolvió una estructura de datos inválida.');
      }
      return bodies.map(body => body.data);
    } finally {
      clearTimeout(timer);
      controller.abort();
    }
  }

  async health() {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const body = await this.request('/health', controller.signal);
      if (!body || body.status !== 'ok') throw new HttpError(502, 'Gestión devolvió un estado de salud inválido.');
    } finally {
      clearTimeout(timer);
      controller.abort();
    }
  }
}
