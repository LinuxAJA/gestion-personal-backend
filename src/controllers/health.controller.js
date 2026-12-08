export class HealthController {
  constructor(repository) { this.repository = repository; }
  basic = (req, res) => res.json({ status: 'ok', service: 'personal-reportes', timestamp: new Date().toISOString() });
  gestion = async (req, res) => {
    await this.repository.health();
    res.json({ status: 'ok', service: 'personal-reportes', gestion: 'ok' });
  };
}
