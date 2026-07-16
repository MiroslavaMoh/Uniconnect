import { useState } from 'react';
import { buscarUsuarios, crearConexion } from '../services/api';

function BuscarPerfiles({ usuarioActualId }) {
  const [carrera, setCarrera] = useState('');
  const [habilidad, setHabilidad] = useState('');
  const [resultados, setResultados] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [estadoConexion, setEstadoConexion] = useState({});

  const buscar = async (evento) => {
    evento.preventDefault();
    setCargando(true);
    setError('');

    try {
      const usuarios = await buscarUsuarios({ carrera, habilidad });
      setResultados(usuarios.filter((usuario) => usuario.id !== Number(usuarioActualId)));
    } catch (err) {
      setError(err.message);
      setResultados(null);
    } finally {
      setCargando(false);
    }
  };

  const conectar = async (usuarioId) => {
    setEstadoConexion((previo) => ({ ...previo, [usuarioId]: { cargando: true, error: '', enviada: false } }));

    try {
      await crearConexion(usuarioActualId, usuarioId);
      setEstadoConexion((previo) => ({ ...previo, [usuarioId]: { cargando: false, error: '', enviada: true } }));
    } catch (err) {
      setEstadoConexion((previo) => ({ ...previo, [usuarioId]: { cargando: false, error: err.message, enviada: false } }));
    }
  };

  return (
    <section>
      <h2>Buscar perfiles</h2>

      <form onSubmit={buscar}>
        <input
          type="text"
          placeholder="Carrera"
          value={carrera}
          onChange={(evento) => setCarrera(evento.target.value)}
        />
        <input
          type="text"
          placeholder="Habilidad"
          value={habilidad}
          onChange={(evento) => setHabilidad(evento.target.value)}
        />
        <button type="submit" disabled={cargando}>
          {cargando ? 'Buscando...' : 'Buscar'}
        </button>
      </form>

      {error && <p role="alert">{error}</p>}

      {resultados && resultados.length === 0 && <p>No se encontraron perfiles.</p>}

      <ul>
        {resultados?.map((usuario) => {
          const estado = estadoConexion[usuario.id];

          return (
            <li key={usuario.id}>
              <strong>{usuario.nombre}</strong>
              {usuario.carrera && <span> · {usuario.carrera}</span>}
              {usuario.generacion && <span> · Generación {usuario.generacion}</span>}
              {usuario.bio && <p>{usuario.bio}</p>}
              {usuario.habilidades && <p>Habilidades: {usuario.habilidades}</p>}

              <button
                type="button"
                onClick={() => conectar(usuario.id)}
                disabled={estado?.cargando || estado?.enviada}
              >
                {estado?.enviada ? 'Solicitud enviada' : estado?.cargando ? 'Enviando...' : 'Conectar'}
              </button>

              {estado?.error && <p role="alert">{estado.error}</p>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default BuscarPerfiles;
