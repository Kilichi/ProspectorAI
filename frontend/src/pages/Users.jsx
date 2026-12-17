import { useEffect, useState } from 'react';
import { listarUsuarios, cambiarEstadoUsuario } from '../api/client.js';

export default function Users() {
  const [usuarios, setUsuarios] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [ocupado, setOcupado] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    listarUsuarios(controller.signal)
      .then((datos) => setUsuarios(datos.users))
      .catch((fallo) => {
        if (!controller.signal.aborted) setError(fallo.message);
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);
  async function cambiar(id, estado) {
    setOcupado(true);
    setError('');
    try {
      const { user } = await cambiarEstadoUsuario(id, estado);
      setUsuarios((actuales) =>
        actuales.map((actual) => (actual.id === id ? user : actual)),
      );
    } catch (fallo) {
      setError(fallo.message);
    } finally {
      setOcupado(false);
    }
  }
  return (
    <div className="page-narrow">
      <div className="eyebrow">ADMINISTRACIÓN</div>
      <h1>Gestión de usuarios</h1>
      <p>
        Aprueba solicitudes de acceso o suspende cuentas. Las empresas son
        compartidas por el centro.
      </p>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {loading && <p role="status">Cargando usuarios…</p>}
      {usuarios.map((user) => (
        <article className="panel user-row" key={user.id}>
          <div>
            <strong>{user.usuario}</strong>
            <p>
              {user.rol === 'admin' ? 'Administrador' : 'Docente'} ·{' '}
              {user.estado}
            </p>
          </div>
          {user.rol !== 'admin' && (
            <button
              className={`button small-button ${
                user.estado === 'aprobado' ? 'secondary' : ''
              }`}
              disabled={ocupado}
              onClick={() =>
                cambiar(
                  user.id,
                  user.estado === 'aprobado' ? 'suspendido' : 'aprobado',
                )
              }
            >
              {user.estado === 'aprobado'
                ? 'Suspender acceso'
                : 'Aprobar acceso'}
            </button>
          )}
        </article>
      ))}
    </div>
  );
}
