import * as auth from '../services/authService.js';
import { tokenSesion } from '../middlewares/auth.js';
import { env } from '../config/env.js';
const cookie = {
  httpOnly: true,
  sameSite: 'strict',
  secure: env.SESSION_COOKIE_SECURE,
  path: '/api',
};
export async function registrar(req, res) {
  await auth.registrar(req.validated.body);
  res.status(201).json({
    message:
      'Registro recibido. El administrador debe aprobar tu cuenta antes de que puedas acceder.',
  });
}
export async function login(req, res) {
  const { token, user } = await auth.iniciarSesion(req.validated.body);
  res
    .cookie('prospectorai_session', token, {
      ...cookie,
      maxAge: 8 * 60 * 60 * 1000,
    })
    .json({ user });
}
export async function logout(req, res) {
  await auth.cerrarSesion(tokenSesion(req));
  res
    .clearCookie('prospectorai_session', cookie)
    .json({ message: 'Sesión cerrada.' });
}
export function actual(req, res) {
  res.json({ user: req.user });
}
export async function listar(req, res) {
  res.json({ users: await auth.listarUsuarios() });
}
export async function cambiar(req, res) {
  res.json({
    user: await auth.gestionarUsuario(
      req.validated.params.id,
      req.validated.body.estado,
    ),
  });
}
