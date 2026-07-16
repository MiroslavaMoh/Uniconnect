import { useEffect, useState } from 'react';
import { listarConexionesUsuario } from '../services/api';

function Conexiones({ usuarioActualId }) {
  const [conexiones, setConexiones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelado = false;

    setCargando(true);
    setError('');

    listarConexionesUsuario(usuarioActualId)
      .then((datos) => {
        if (!cancelado) setConexiones(datos);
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

  if (cargando) return <p>Cargando conexiones...</p>;

  return (
    <section>
      <h2>Tus conexiones</h2>

      {error && <p role="alert">{error}</p>}

      {conexiones.length === 0 && <p>Todavía no tienes conexiones aceptadas.</p>}

      <ul>
        {conexiones.map((conexion) => (
          <li key={conexion.id}>
            <strong>{conexion.nombre}</strong>
            {conexion.carrera && <span> · {conexion.carrera}</span>}
            {conexion.generacion && <span> · Generación {conexion.generacion}</span>}
            {conexion.bio && <p>{conexion.bio}</p>}
            {conexion.habilidades && <p>Habilidades: {conexion.habilidades}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default Conexiones;
