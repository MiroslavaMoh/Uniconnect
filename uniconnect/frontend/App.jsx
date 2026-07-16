import { useState } from 'react';
import BuscarPerfiles from './components/BuscarPerfiles';
import Feed from './components/Feed';
import SolicitudesConexion from './components/SolicitudesConexion';
import './App.css';

const PESTANAS = [
  { id: 'feed', etiqueta: 'Feed' },
  { id: 'buscar', etiqueta: 'Buscar perfiles' },
  { id: 'solicitudes', etiqueta: 'Solicitudes' }
];

function App() {
  const [usuarioActualId, setUsuarioActualId] = useState(
    () => localStorage.getItem('uniconnect_usuario_id') || ''
  );
  const [pestanaActiva, setPestanaActiva] = useState('feed');

  const cambiarUsuario = (evento) => {
    const valor = evento.target.value;
    setUsuarioActualId(valor);
    localStorage.setItem('uniconnect_usuario_id', valor);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>UniConnect</h1>
        <label>
          Tu ID de usuario:
          <input
            type="number"
            min="1"
            value={usuarioActualId}
            onChange={cambiarUsuario}
            placeholder="Ej. 1"
          />
        </label>
      </header>

      {!usuarioActualId ? (
        <p>Ingresa un ID de usuario para simular tu sesión.</p>
      ) : (
        <>
          <nav className="app-nav">
            {PESTANAS.map((pestana) => (
              <button
                key={pestana.id}
                type="button"
                className={pestana.id === pestanaActiva ? 'activa' : ''}
                onClick={() => setPestanaActiva(pestana.id)}
              >
                {pestana.etiqueta}
              </button>
            ))}
          </nav>

          <main>
            {pestanaActiva === 'feed' && <Feed usuarioActualId={usuarioActualId} />}
            {pestanaActiva === 'buscar' && <BuscarPerfiles usuarioActualId={usuarioActualId} />}
            {pestanaActiva === 'solicitudes' && <SolicitudesConexion usuarioActualId={usuarioActualId} />}
          </main>
        </>
      )}
    </div>
  );
}

export default App;
