import { useState } from 'react';
import { login, registrarUsuario } from '../api/client.js';

export default function Access({ onLogin }) {
  const [registro, setRegistro] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  async function enviar(event) {
    event.preventDefault();
    const datos = new FormData(event.currentTarget);
    setOcupado(true);
    setError('');
    setMensaje('');
    try {
      const credenciales = {
        usuario: datos.get('usuario'),
        password: datos.get('password'),
      };
      if (registro) {
        setMensaje((await registrarUsuario(credenciales)).message);
        event.target.reset();
        setRegistro(false);
      } else onLogin((await login(credenciales)).user);
    } catch (fallo) {
      setError(fallo.message);
    } finally {
      setOcupado(false);
    }
  }
  return (
    <main className="access-shell">
      <div className="panel access-panel">
        <div className="eyebrow">PROSPECTORAI · ACCESO DOCENTE</div>
        <h1>{registro ? 'Solicitar acceso' : 'Iniciar sesión'}</h1>
        <p>
          {registro
            ? 'Tu cuenta necesitará la aprobación del administrador.'
            : 'Accede a las empresas y al espacio de trabajo del centro.'}
        </p>
        <form onSubmit={enviar} className="access-form">
          <fieldset disabled={ocupado}>
            <label>
              Usuario
              <input
                name="usuario"
                required
                minLength={3}
                maxLength={50}
                pattern="[a-zA-Z0-9._\-]+"
                autoComplete="username"
              />
            </label>
            <small>
              Entre 3 y 50 caracteres: letras sin acentos, números, punto, guion
              o guion bajo.
            </small>
            <label>
              Contraseña
              <input
                name="password"
                type="password"
                required
                minLength={12}
                maxLength={128}
                autoComplete={registro ? 'new-password' : 'current-password'}
              />
            </label>
            <small>Mínimo 12 caracteres.</small>
            <button className="button full" disabled={ocupado}>
              {ocupado
                ? 'Procesando…'
                : registro
                  ? 'Solicitar acceso'
                  : 'Entrar'}
            </button>
          </fieldset>
        </form>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        {mensaje && <p role="status">{mensaje}</p>}
        <button
          type="button"
          className="text-button access-toggle"
          disabled={ocupado}
          onClick={() => {
            setRegistro(!registro);
            setError('');
            setMensaje('');
          }}
        >
          {registro ? 'Ya tengo una cuenta' : 'Solicitar una cuenta nueva'}
        </button>
      </div>
    </main>
  );
}
