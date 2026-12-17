import { readFile, writeFile, copyFile, access } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const raiz = fileURLToPath(new URL('../', import.meta.url));
const archivo = new URL('../backend/.env', import.meta.url);
const accion = process.argv[2] || 'prepare';
if (!['prepare', 'up', 'down', 'check'].includes(accion)) {
  throw new Error('Acción Docker desconocida.');
}
if (accion === 'prepare' || accion === 'up') {
  try {
    await access(archivo);
  } catch {
    await copyFile(
      new URL('../backend/.env.example', import.meta.url),
      archivo,
    );
  }
  let contenido = await readFile(archivo, 'utf8');
  const token = contenido.match(/^ORCHESTRATOR_TOKEN=(.*)$/m)?.[1]?.trim();
  if (!token || token === '""' || token === "''") {
    const linea = `ORCHESTRATOR_TOKEN=${randomBytes(32).toString('hex')}`;
    contenido = /^ORCHESTRATOR_TOKEN=/m.test(contenido)
      ? contenido.replace(/^ORCHESTRATOR_TOKEN=.*$/m, linea)
      : `${contenido.trimEnd()}\n${linea}\n`;
    await writeFile(archivo, contenido, { mode: 0o600 });
  }
  // Instalación local: activar el usuario de demostración salvo decisión previa.
  if (!/^DEMO_ADMIN=/m.test(contenido)) {
    contenido = `${contenido.trimEnd()}\n# Usuario de demostración (demo / ProspectorAI-demo). Pon false para desactivarlo.\nDEMO_ADMIN=true\n`;
    await writeFile(archivo, contenido, { mode: 0o600 });
  }
  console.log(
    'Entorno preparado. Las API keys existentes se conservan. El token permanece en backend/.env.',
  );
}
if (accion !== 'prepare') {
  const argumentos =
    accion === 'up'
      ? ['up', '-d', '--build']
      : accion === 'down'
        ? ['down']
        : ['config', '--quiet'];
  const resultado = spawnSync('docker', ['compose', ...argumentos], {
    cwd: raiz,
    stdio: 'inherit',
    windowsHide: true,
  });
  if (resultado.error)
    console.error(
      'No se puede ejecutar Docker. Comprueba Docker Desktop y los permisos de tu terminal.',
    );
  process.exitCode = resultado.status ?? 1;
  if (accion === 'up' && resultado.status === 0)
    await crearPropietarioN8nDemo();
}

// Cuenta de demostración de n8n (solo con DEMO_ADMIN=true y sin propietario).
async function crearPropietarioN8nDemo() {
  const entorno = await readFile(archivo, 'utf8');
  if (!/^DEMO_ADMIN=true\s*$/m.test(entorno)) return;
  const base = 'http://127.0.0.1:5678';
  const limite = Date.now() + 180000;
  let ajustes;
  while (Date.now() < limite) {
    try {
      const respuesta = await fetch(`${base}/rest/settings`, {
        signal: AbortSignal.timeout(3000),
      });
      // healthz responde antes de que n8n esté listo: esperar a sus ajustes JSON.
      ajustes = (await respuesta.json()).data;
      if (ajustes?.userManagement) break;
    } catch {
      /* n8n sigue arrancando. */
    }
    await new Promise((resolve) => setTimeout(resolve, 3000));
  }
  if (!ajustes?.userManagement?.showSetupOnFirstLoad) return;
  const respuesta = await fetch(`${base}/rest/owner/setup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'demo@prospectorai.test',
      firstName: 'Demo',
      lastName: 'ProspectorAI',
      password: 'ProspectorAI-demo1',
    }),
  });
  console.log(
    respuesta.ok
      ? 'n8n: cuenta de demostración creada (demo@prospectorai.test).'
      : 'n8n: no se pudo crear la cuenta de demostración; créala en http://localhost:5678.',
  );
}
