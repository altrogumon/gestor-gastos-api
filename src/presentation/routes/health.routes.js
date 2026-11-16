import { Router } from "express";
import { getHealth } from "../../application/use-cases/health.service.js";

/**
 * @swagger
 * /health:
 *   get:
 *     summary: Consultar el estado de la API
 *     security: []
 *     responses:
 *       200:
 *         description: API disponible
 */
const router = Router();
router.get("/health", (req, res) => res.json(getHealth()));

export default router;
