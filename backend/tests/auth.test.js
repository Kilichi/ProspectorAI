import { beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
vi.mock('../src/dao/UserDAO.js', () => ({
  userDAO: {
    buscar: vi.fn(),
    obtener: vi.fn(),
    crear: vi.fn(),
    guardarSesion: vi.fn(),
    buscarSesion: vi.fn(),
    borrarSesion: vi.fn(),
    listar: vi.fn(),
    cambiarEstado: vi.fn(),
    borrarSesionesUsuario: vi.fn(),
  },
}));
import { userDAO } from '../src/dao/UserDAO.js';
import { hashPassword, hashToken } from '../src/services/authService.js';
import { app } from '../src/app.js';
const id = 'a'.repeat(24);
const token = 'b'.repeat(64);
const usuario = {
  _id: id,
  usuario: 'docente',
  rol: 'usuario',
  estado: 'aprobado',
};
const cookie = `prospectorai_session=${token}`;
function sesion(rol = 'usuario') {
  userDAO.buscarSesion.mockResolvedValue({ userId: id });
  userDAO.obtener.mockResolvedValue({ ...usuario, rol });
}
describe('Acceso y administración', () => {
  beforeEach(() => vi.resetAllMocks());
  it('protege los datos sin sesión', async () => {
    for (const ruta of [
      '/api/companies',
      '/api/searches/' + id,
      '/api/stats',
      '/api/auth/users',
    ]) {
      expect((await request(app).get(ruta)).status).toBe(401);
    }
  });
  it('registra siempre como pendiente sin exponer contraseña', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ usuario: 'Docente', password: 'UnaClaveLarga123' });
    expect(res.status).toBe(201);
    const datos = userDAO.crear.mock.calls[0][0];
    expect(datos.usuario).toBe('docente');
    expect(datos.passwordHash).not.toContain('UnaClaveLarga123');
    expect(datos.rol).toBeUndefined();
    expect(res.text).not.toContain(datos.passwordHash);
  });
  it('rechaza escalado de rol, contraseñas cortas y nombres duplicados', async () => {
    expect(
      (
        await request(app).post('/api/auth/register').send({
          usuario: 'docente',
          password: 'UnaClaveLarga123',
          rol: 'admin',
        })
      ).status,
    ).toBe(400);
    expect(
      (
        await request(app)
          .post('/api/auth/register')
          .send({ usuario: 'docente', password: '123' })
      ).status,
    ).toBe(400);
    userDAO.crear.mockRejectedValue({ code: 11000 });
    expect(
      (
        await request(app)
          .post('/api/auth/register')
          .send({ usuario: 'docente', password: 'UnaClaveLarga123' })
      ).status,
    ).toBe(409);
  });
  it('comprueba contraseña y aprobación antes de crear una sesión', async () => {
    userDAO.buscar.mockResolvedValue({
      ...usuario,
      estado: 'pendiente',
      passwordHash: await hashPassword('UnaClaveLarga123'),
    });
    expect(
      (
        await request(app)
          .post('/api/auth/login')
          .send({ usuario: 'docente', password: 'OtraClaveLarga123' })
      ).status,
    ).toBe(401);
    expect(
      (
        await request(app)
          .post('/api/auth/login')
          .send({ usuario: 'docente', password: 'UnaClaveLarga123' })
      ).status,
    ).toBe(403);
    expect(userDAO.guardarSesion).not.toHaveBeenCalled();
  });
  it('crea una cookie HttpOnly y persiste solo el hash de sesión', async () => {
    userDAO.buscar.mockResolvedValue({
      ...usuario,
      passwordHash: await hashPassword('UnaClaveLarga123'),
    });
    const res = await request(app)
      .post('/api/auth/login')
      .send({ usuario: 'docente', password: 'UnaClaveLarga123' });
    expect(res.status).toBe(200);
    expect(res.headers['set-cookie'][0]).toContain('HttpOnly');
    expect(res.headers['set-cookie'][0]).toContain('SameSite=Strict');
    const raw = res.headers['set-cookie'][0].split(';')[0].split('=')[1];
    expect(userDAO.guardarSesion.mock.calls[0][0].tokenHash).toBe(
      hashToken(raw),
    );
    expect(res.body.user.passwordHash).toBeUndefined();
  });
  it('limita gestión a administradores y rechaza orígenes externos', async () => {
    sesion();
    expect(
      (await request(app).get('/api/auth/users').set('Cookie', cookie)).status,
    ).toBe(403);
    expect(
      (
        await request(app)
          .post('/api/auth/login')
          .set('Origin', 'https://otro.example')
          .send({})
      ).status,
    ).toBe(403);
    sesion('admin');
    userDAO.listar.mockResolvedValue([usuario]);
    expect(
      (await request(app).get('/api/auth/users').set('Cookie', cookie)).status,
    ).toBe(200);
  });
  it('aprueba, suspende y revoca sesiones sin permitir alterar administradores', async () => {
    sesion('admin');
    userDAO.cambiarEstado.mockResolvedValue({ ...usuario, estado: 'aprobado' });
    expect(
      (
        await request(app)
          .patch(`/api/auth/users/${id}`)
          .set('Cookie', cookie)
          .send({ estado: 'aprobado' })
      ).status,
    ).toBe(200);
    userDAO.cambiarEstado.mockResolvedValue({
      ...usuario,
      estado: 'suspendido',
    });
    expect(
      (
        await request(app)
          .patch(`/api/auth/users/${id}`)
          .set('Cookie', cookie)
          .send({ estado: 'suspendido' })
      ).status,
    ).toBe(200);
    expect(userDAO.borrarSesionesUsuario).toHaveBeenCalledWith(id);
    userDAO.cambiarEstado.mockResolvedValue(null);
    expect(
      (
        await request(app)
          .patch(`/api/auth/users/${id}`)
          .set('Cookie', cookie)
          .send({ estado: 'suspendido' })
      ).status,
    ).toBe(404);
  });
  it('rechaza sesiones caducadas y cuentas suspendidas, y cierra sesión', async () => {
    expect(
      (await request(app).get('/api/auth/me').set('Cookie', cookie)).status,
    ).toBe(401);
    sesion();
    userDAO.obtener.mockResolvedValue({ ...usuario, estado: 'suspendido' });
    expect(
      (await request(app).get('/api/auth/me').set('Cookie', cookie)).status,
    ).toBe(401);
    const res = await request(app)
      .post('/api/auth/logout')
      .set('Cookie', cookie);
    expect(res.status).toBe(200);
    expect(userDAO.borrarSesion).toHaveBeenCalledWith(hashToken(token));
    expect(res.headers['set-cookie'][0]).toContain('Expires=Thu, 01 Jan 1970');
  });
});
