import { expect, test } from '@playwright/test';
const user = {
  id: 'a'.repeat(24),
  usuario: 'administrador',
  rol: 'admin',
  estado: 'aprobado',
};
test('registro pendiente, login y administración de usuarios', async ({
  page,
}) => {
  await page.route('http://localhost:5174/api/**', (route) =>
    route.fulfill({
      status: 401,
      json: { error: { message: 'Inicia sesión.' } },
    }),
  );
  await page.route('**/api/health', (route) =>
    route.fulfill({ json: { status: 'ok' } }),
  );
  await page.route('**/api/auth/register', (route) =>
    route.fulfill({
      status: 201,
      json: { message: 'Registro recibido. Pendiente de aprobación.' },
    }),
  );
  await page.route('**/api/auth/login', (route) =>
    route.fulfill({ json: { user } }),
  );
  await page.route('**/api/auth/logout', (route) =>
    route.fulfill({ json: { message: 'Sesión cerrada.' } }),
  );
  await page.route('**/api/auth/users', (route) =>
    route.fulfill({
      json: {
        users: [
          {
            ...user,
            id: 'b'.repeat(24),
            usuario: 'docente',
            rol: 'usuario',
            estado: 'pendiente',
          },
        ],
      },
    }),
  );
  await page.route('**/api/auth/users/*', (route) =>
    route.fulfill({
      json: {
        user: {
          ...user,
          id: 'b'.repeat(24),
          usuario: 'docente',
          rol: 'usuario',
          estado: route.request().postDataJSON().estado,
        },
      },
    }),
  );
  await page.goto('/empresas');
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole('navigation')).toHaveCount(0);
  await page
    .getByRole('button', { name: 'Solicitar una cuenta nueva' })
    .click();
  await page.getByLabel('Usuario', { exact: true }).fill('docente');
  await page.getByLabel('Contraseña', { exact: true }).fill('UnaClaveLarga123');
  await page
    .getByRole('button', { name: 'Solicitar acceso', exact: true })
    .click();
  await expect(page.getByRole('status')).toContainText(
    'Pendiente de aprobación',
  );
  await page.getByLabel('Usuario', { exact: true }).fill('administrador');
  await page.getByLabel('Contraseña', { exact: true }).fill('UnaClaveLarga123');
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  await expect(page).toHaveURL('http://localhost:5174/');
  await page.getByRole('button', { name: 'Gestión de usuarios' }).click();
  await page.getByRole('button', { name: 'Aprobar acceso' }).click();
  await expect(page.getByText('Docente · aprobado')).toBeVisible();
  await page.getByRole('button', { name: 'Suspender acceso' }).click();
  await expect(page.getByText('Docente · suspendido')).toBeVisible();
  await page.getByRole('button', { name: 'Cerrar sesión' }).click();
  await expect(page).toHaveURL(/\/login$/);
  await expect(
    page.getByRole('heading', { name: 'Iniciar sesión' }),
  ).toBeVisible();
});
