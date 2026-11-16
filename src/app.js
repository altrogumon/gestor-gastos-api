import express from "express";
import healthRoutes from "./presentation/routes/health.routes.js";

const app = express();
app.use(express.json());
app.use("/api/v1", healthRoutes);
app.use((req, res) => res.status(404).json({ error: "Ruta no encontrada" }));

export default app;
