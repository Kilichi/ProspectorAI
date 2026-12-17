import { Router } from 'express';
import { z } from 'zod';
import { rateLimit } from 'express-rate-limit';
import { validate } from '../middlewares/validate.js';
import { requireAuth, requireAdmin } from '../middlewares/auth.js';
import * as controller from '../controllers/authController.js';
export const credencialesSchema = z
  .object({
    usuario: z
      .string()
      .trim()
      .toLowerCase()
      .min(3)
      .max(50)
      .regex(/^[a-z0-9._-]+$/),
    password: z.string().min(12).max(128),
  })
  .strict();
const limite = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    error: {
      code: 'AUTH_RATE_LIMIT',
      message: 'Demasiados intentos. Espera unos minutos.',
    },
  },
});
export const authRoutes = Router();
authRoutes.post(
  '/register',
  limite,
  validate(credencialesSchema),
  controller.registrar,
);
authRoutes.post(
  '/login',
  limite,
  validate(credencialesSchema),
  controller.login,
);
authRoutes.post('/logout', controller.logout);
authRoutes.get('/me', requireAuth, controller.actual);
authRoutes.get('/users', requireAuth, requireAdmin, controller.listar);
authRoutes.patch(
  '/users/:id',
  requireAuth,
  requireAdmin,
  validate(z.object({ id: z.string().regex(/^[a-f\d]{24}$/i) }), 'params'),
  validate(z.object({ estado: z.enum(['aprobado', 'suspendido']) }).strict()),
  controller.cambiar,
);
