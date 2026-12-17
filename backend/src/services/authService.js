import {
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
  createHash,
} from 'node:crypto';
import { promisify } from 'node:util';
import { userDAO } from '../dao/UserDAO.js';
import { AppError } from '../utils/AppError.js';

const scrypt = promisify(scryptCallback);
export const hashToken = (token) =>
  createHash('sha256').update(token).digest('hex');
export const publico = (user) => ({
  id: String(user._id),
  usuario: user.usuario,
  rol: user.rol,
  estado: user.estado,
});
export async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const hash = await scrypt(password, salt, 64);
  return `${salt}:${hash.toString('hex')}`;
}
async function comprobar(password, almacenado) {
  const [salt, hash] = almacenado.split(':');
  const derivado = await scrypt(password, salt, 64);
  const esperado = Buffer.from(hash, 'hex');
  return (
    esperado.length === derivado.length && timingSafeEqual(esperado, derivado)
  );
}
export async function registrar({ usuario, password }) {
  try {
    await userDAO.crear({
      usuario,
      passwordHash: await hashPassword(password),
    });
  } catch (error) {
    if (error.code === 11000)
      throw new AppError(
        409,
        'USER_EXISTS',
        'Ese nombre de usuario ya está registrado.',
      );
    throw error;
  }
}
export async function iniciarSesion({ usuario, password }) {
  const user = await userDAO.buscar(usuario);
  // También derivar una contraseña para nombres inexistentes.
  const hash = user?.passwordHash ?? `${'0'.repeat(32)}:${'0'.repeat(128)}`;
  if (!(await comprobar(password, hash)) || !user)
    throw new AppError(
      401,
      'INVALID_CREDENTIALS',
      'Usuario o contraseña incorrectos.',
    );
  if (user.estado !== 'aprobado')
    throw new AppError(
      403,
      'ACCOUNT_INACTIVE',
      'Tu cuenta está pendiente de aprobación o suspendida. Contacta con el administrador.',
    );
  const token = randomBytes(32).toString('hex');
  await userDAO.guardarSesion({
    tokenHash: hashToken(token),
    userId: user._id,
    expiresAt: new Date(Date.now() + 8 * 60 * 60 * 1000),
  });
  return { token, user: publico(user) };
}
export async function autenticar(token) {
  if (!/^[a-f0-9]{64}$/.test(token ?? '')) return null;
  const sesion = await userDAO.buscarSesion(hashToken(token));
  if (!sesion) return null;
  const user = await userDAO.obtener(sesion.userId);
  return user?.estado === 'aprobado' ? publico(user) : null;
}
export const cerrarSesion = (token) => userDAO.borrarSesion(hashToken(token));
export async function listarUsuarios() {
  return (await userDAO.listar()).map(publico);
}
export async function gestionarUsuario(id, estado) {
  const user = await userDAO.cambiarEstado(id, estado);
  if (!user)
    throw new AppError(
      404,
      'USER_NOT_FOUND',
      'Usuario no encontrado o cuenta de administrador protegida.',
    );
  if (estado !== 'aprobado') await userDAO.borrarSesionesUsuario(id);
  return publico(user);
}
