import { describe, expect, it, vi } from 'vitest';
import { crearAdminDemo } from '../src/services/demoAdminService.js';

const config = {
  DEMO_ADMIN: true,
  DEMO_ADMIN_USER: 'demo',
  DEMO_ADMIN_PASSWORD: 'ProspectorAI-demo',
};
const crearDao = (existente = null) => ({
  buscar: vi.fn().mockResolvedValue(existente),
  crear: vi.fn().mockResolvedValue({}),
});
const hash = vi.fn().mockResolvedValue('hash');
const log = { warn: vi.fn() };

describe('Usuario de demostración', () => {
  it('no hace nada si DEMO_ADMIN está desactivado', async () => {
    const dao = crearDao();
    expect(
      await crearAdminDemo({
        config: { ...config, DEMO_ADMIN: false },
        dao,
        hash,
        log,
      }),
    ).toBe(false);
    expect(dao.buscar).not.toHaveBeenCalled();
  });
  it('crea un administrador aprobado sin registrar la contraseña', async () => {
    const dao = crearDao();
    expect(await crearAdminDemo({ config, dao, hash, log })).toBe(true);
    expect(dao.crear).toHaveBeenCalledWith({
      usuario: 'demo',
      passwordHash: 'hash',
      rol: 'admin',
      estado: 'aprobado',
    });
    expect(JSON.stringify(log.warn.mock.calls)).not.toContain(
      'ProspectorAI-demo',
    );
  });
  it('no sobrescribe un usuario existente', async () => {
    const dao = crearDao({ usuario: 'demo' });
    expect(await crearAdminDemo({ config, dao, hash, log })).toBe(false);
    expect(dao.crear).not.toHaveBeenCalled();
  });
});
