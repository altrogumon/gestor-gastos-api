import { Router } from "express";
import { getHealth } from "../../application/use-cases/health.service.js";

const router = Router();
router.get("/health", (req, res) => res.json(getHealth()));

export default router;
