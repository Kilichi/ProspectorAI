import { env } from '../config/env.js';
import { userDAO } from '../dao/UserDAO.js';
import { hashPassword } from './authService.js';
import { logger } from '../utils/logger.js';

// SEED DE DEMOSTRACIÓN, separado y desactivado por defecto (DEMO_ADMIN=false).
// Solo para instalaciones locales: la contraseña está publicada en la documentación.
export async function crearAdminDemo({
  config = env,
  dao = userDAO,
  hash = hashPassword,
  log = logger,
} = {}) {
  if (!config.DEMO_ADMIN) return false;
  if (await dao.buscar(config.DEMO_ADMIN_USER)) return false;
  await dao.crear({
    usuario: config.DEMO_ADMIN_USER,
    passwordHash: await hash(config.DEMO_ADMIN_PASSWORD),
    rol: 'admin',
    estado: 'aprobado',
  });
  // Nunca se registra la contraseña.
  log.warn(
    `Usuario de demostración "${config.DEMO_ADMIN_USER}" creado. Cambia DEMO_ADMIN a false y crea tu propio administrador antes de compartir la aplicación.`,
  );
  return true;
}
