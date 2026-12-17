import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import { connectDatabase, disconnectDatabase } from '../src/config/database.js';
import { userDAO } from '../src/dao/UserDAO.js';
import { hashPassword } from '../src/services/authService.js';
import { credencialesSchema } from '../src/routes/authRoutes.js';

// Ocultar la contraseña en terminal; nunca se recibe como argumento de proceso.
let ocultar = false;
const salida = new Writable({
  write(chunk, encoding, callback) {
    if (!ocultar) process.stdout.write(chunk, encoding);
    callback();
  },
});
const terminal = createInterface({
  input: process.stdin,
  output: salida,
  terminal: true,
});
try {
  const usuario = await terminal.question('Nombre del administrador: ');
  process.stdout.write('Contraseña (mínimo 12 caracteres, entrada oculta): ');
  ocultar = true;
  const password = await terminal.question('');
  ocultar = false;
  process.stdout.write('\n');
  const datos = credencialesSchema.parse({ usuario, password });
  await connectDatabase();
  await userDAO.crear({
    usuario: datos.usuario,
    passwordHash: await hashPassword(datos.password),
    rol: 'admin',
    estado: 'aprobado',
  });
  console.log('Administrador creado. Ya puedes iniciar sesión.');
} catch {
  console.error(
    'No se pudo crear el administrador. Revisa los campos, MongoDB y que el usuario no exista.',
  );
  process.exitCode = 1;
} finally {
  terminal.close();
  await disconnectDatabase();
}
