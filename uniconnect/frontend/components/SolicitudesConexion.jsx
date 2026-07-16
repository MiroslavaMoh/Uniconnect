import { useEffect, useState } from 'react';
import { actualizarConexion, listarSolicitudesPendientes } from '../services/api';

function SolicitudesConexion({ usuarioActualId }) {
  const [solicitudes, setSolicitudes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [procesando, setProcesando] = useState({});

  useEffect(() => {
    let cancelado = false;

    setCargando(true);
    setError('');

    listarSolicitudesPendientes(usuarioActualId)
      .then((datos) => {
        if (!cancelado) setSolicitudes(datos);
      })
      .catch((err) => {
        if (!cancelado) setError(err.message);
      })
      .finally(() => {
        if (!cancelado) setCargando(false);
      });

    return () => {
      cancelado = true;
    };
  }, [usuarioActualId]);

  const responder = async (conexionId, estado) => {
    setProcesando((previo) => ({ ...previo, [conexionId]: true }));

    try {
      await actualizarConexion(conexionId, estado);
      setSolicitudes((previo) => previo.filter((solicitud) => solicitud.conexion_id !== conexionId));
    } catch (err) {
      setError(err.message);
      setProcesando((previo) => ({ ...previo, [conexionId]: false }));
    }
  };

  if (cargando) return <p>Cargando solicitudes...</p>;

  return (
    <section>
      <h2>Solicitudes de conexión</h2>

      {error && <p role="alert">{error}</p>}

      {solicitudes.length === 0 && <p>No tienes solicitudes pendientes.</p>}

      <ul>
        {solicitudes.map((solicitud) => (
          <li key={solicitud.conexion_id}>
            <strong>{solicitud.nombre}</strong>
            {solicitud.carrera && <span> · {solicitud.carrera}</span>}
            {solicitud.habilidades && <p>Habilidades: {solicitud.habilidades}</p>}

            <button
              type="button"
              onClick={() => responder(solicitud.conexion_id, 'aceptada')}
              disabled={procesando[solicitud.conexion_id]}
            >
              Aceptar
            </button>
            <button
              type="button"
              onClick={() => responder(solicitud.conexion_id, 'rechazada')}
              disabled={procesando[solicitud.conexion_id]}
            >
              Rechazar
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default SolicitudesConexion;
