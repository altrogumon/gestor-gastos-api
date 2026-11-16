import { fileURLToPath } from "node:url";
import swaggerJSDoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";

const options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "API de Gestión de Gastos e Ingresos",
            version: "1.0.0",
            description: "Documentación de la API para control de ingresos, egresos, presupuestos, monedas por fecha, reportes y auditorías"
        },
        servers: [
            { url: "/api/v1" }
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT"
                }
            }
        },
        security: [{ bearerAuth: [] }]
    },
    apis: [fileURLToPath(new URL("../../presentation/routes/", import.meta.url)).replaceAll("\\", "/") + "*.js"]
};

const swaggerSpec = swaggerJSDoc(options);

export const setupSwagger = (app) => {
    app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
    app.get("/api-docs.json", (req, res) => res.json(swaggerSpec));
};
