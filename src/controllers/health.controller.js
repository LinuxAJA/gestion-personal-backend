import { verifyManagementDatabase } from "../repositories/database.repository.js";
import { HttpError } from "../utils/http-error.js";

export const healthController = {
  basic(req, res) {
    res.status(200).json({
      status: "ok",
      service: "gestion-personal",
      timestamp: new Date().toISOString(),
    });
  },

  async database(req, res) {
    try {
      res.json({ status: "ok", ...(await verifyManagementDatabase()) });
    } catch (error) {
      console.error("Error original de PostgreSQL:", {
        name: error.name,
        code: error.code,
        message: error.message,
      });
      throw new HttpError(
        503,
        "No fue posible verificar el acceso a la base de datos.",
      );
    }
  },
};
