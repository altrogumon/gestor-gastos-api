import { Router } from "express";
import WalletService from "../../application/use-cases/wallet.service.js";
import WalletMySQLRepository from "../../infrastructure/database/mysql/wallet.mysql.repository.js";
import WalletController from "../controllers/wallet.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";

const controller = new WalletController(new WalletService(new WalletMySQLRepository()));
const router = Router();
router.use(authMiddleware);

/**
 * @swagger
 * /wallets:
 *   post:
 *     summary: Crear una billetera del usuario autenticado
 *     tags: [Wallets]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name:
 *                 type: string
 *                 example: Efectivo
 *     responses:
 *       201:
 *         description: Billetera creada
 *       400:
 *         description: Nombre inválido
 *       401:
 *         description: Se requiere token
 *   get:
 *     summary: Listar solamente mis billeteras
 *     tags: [Wallets]
 *     responses:
 *       200:
 *         description: Lista de billeteras propias
 *       401:
 *         description: Se requiere token
 * /wallets/{id}:
 *   delete:
 *     summary: Eliminar una billetera propia y desvincular sus transacciones
 *     tags: [Wallets]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *     responses:
 *       200:
 *         description: Billetera eliminada
 *       404:
 *         description: Billetera inexistente o de otra cuenta
 */
router.post("/", controller.create);
router.get("/", controller.list);
router.delete("/:id", controller.delete);

export default router;
