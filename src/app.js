import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import 'express-async-errors';
import morgan from 'morgan';
import { loggerMiddleware } from './presentation/middlewares/logger.middleware.js';
import { setupSwagger } from './infrastructure/config/swagger.config.js';

import walletRoutes from './presentation/routes/wallet.routes.js';
import healthRoutes from './presentation/routes/health.routes.js';
import authRoutes from './presentation/routes/auth.routes.js';
import currencyRoutes from './presentation/routes/currency.routes.js';
import categoryRoutes from './presentation/routes/category.routes.js';
import transactionRoutes from './presentation/routes/transaction.routes.js';
import budgetRoutes from './presentation/routes/budget.routes.js';
import reportRoutes from './presentation/routes/report.routes.js';

const app = express();

app.use(cors());
app.use(express.json());
setupSwagger(app);
app.use(loggerMiddleware);
app.use(morgan('dev'));

app.use('/api/v1', healthRoutes);

app.use('/api/v1/wallets', walletRoutes);
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/currencies', currencyRoutes);
app.use('/api/v1/categories', categoryRoutes);
app.use('/api/v1/transactions', transactionRoutes);
app.use('/api/v1/budgets', budgetRoutes);
app.use('/api/v1/reports', reportRoutes);

app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));

// Middleware de manejo de errores global
app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'JSON inválido' });
    }
    if (err.status) return res.status(err.status).json({ error: err.message });
    console.error(err.stack);
    res.status(500).json({ error: 'Error interno del servidor' });
});

export default app;
