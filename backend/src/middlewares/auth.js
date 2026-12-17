import { autenticar } from '../services/authService.js';
import { AppError } from '../utils/AppError.js';
import { env } from '../config/env.js';

export function comprobarOrigen(req, res, next) {
  if (
    !['GET', 'HEAD', 'OPTIONS'].includes(req.method) &&
    req.headers.origin &&
    req.headers.origin !== env.FRONTEND_ORIGIN
  ) {
    return next(
      new AppError(
        403,
        'INVALID_ORIGIN',
        'Origen de la petición no permitido.',
      ),
    );
  }
  next();
}
export function tokenSesion(req) {
  return (
    req.headers.cookie
      ?.split(';')
      .map((parte) => parte.trim())
      .find((parte) => parte.startsWith('prospectorai_session='))
      ?.slice('prospectorai_session='.length) ?? ''
  );
}
export async function requireAuth(req, res, next) {
  req.user = await autenticar(tokenSesion(req));
  if (!req.user)
    throw new AppError(401, 'AUTH_REQUIRED', 'Inicia sesión para continuar.');
  next();
}
export function requireAdmin(req, res, next) {
  if (req.user?.rol !== 'admin')
    return next(
      new AppError(
        403,
        'ADMIN_REQUIRED',
        'Esta operación requiere una cuenta de administrador.',
      ),
    );
  next();
}
