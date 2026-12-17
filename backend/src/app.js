import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import { healthRoutes } from './routes/healthRoutes.js';
import { searchRoutes } from './routes/searchRoutes.js';
import { companyRoutes } from './routes/companyRoutes.js';
import { statsRoutes } from './routes/statsRoutes.js';
import { orchestrationRoutes } from './routes/orchestrationRoutes.js';
import { errorHandler, notFound } from './middlewares/errorHandler.js';

import { authRoutes } from './routes/authRoutes.js';
import { requireAuth, comprobarOrigen } from './middlewares/auth.js';

export const app = express();
app.disable('x-powered-by');
app.use(helmet());
app.use(cors({ origin: env.FRONTEND_ORIGIN }));
app.use(express.json({ limit: '32kb' }));
app.use(comprobarOrigen);
app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/searches', requireAuth, searchRoutes);
app.use('/api/companies', requireAuth, companyRoutes);
app.use('/api/stats', requireAuth, statsRoutes);
app.use('/api/orchestration', orchestrationRoutes);
app.use(notFound);
app.use(errorHandler);
