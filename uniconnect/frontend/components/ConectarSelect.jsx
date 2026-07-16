import { useEffect, useState } from 'react';
import { buscarUsuarios, crearConexion } from '../services/api';

function ConectarSelect({ usuarioActualId }) {
  const [usuarios, setUsuarios] = useState([]);
  const [seleccionado, setSeleccionado] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelado = false;

    buscarUsuarios({})
      .then((datos) => {
        if (cancelado) return;
        const otros = datos.filter((usuario) => usuario.id !== Number(usuarioActualId));
        setUsuarios(otros);
        setSeleccionado(otros[0]?.id ?? '');
      })
      .catch((err) => {
        if (!cancelado) setError(err.message);
      });

    return () => {
      cancelado = true;
    };
  }, [usuarioActualId]);

  const enviarSolicitud = async () => {
    if (!seleccionado) return;

    setEnviando(true);
    setError('');
    setMensaje('');

    try {
      await crearConexion(usuarioActualId, seleccionado);
      setMensaje('Solicitud enviada');
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  };

  if (usuarios.length === 0) return null;

  return (
    <div className="conectar-rapido">
      <select
        value={seleccionado}
        onChange={(evento) => {
          setSeleccionado(evento.target.value);
          setMensaje('');
          setError('');
        }}
      >
        {usuarios.map((usuario) => (
          <option key={usuario.id} value={usuario.id}>
            {usuario.nombre}
            {usuario.carrera ? ` · ${usuario.carrera}` : ''}
          </option>
        ))}
      </select>
      <button type="button" onClick={enviarSolicitud} disabled={enviando}>
        {enviando ? 'Enviando...' : 'Conectar'}
      </button>
      {mensaje && <span className="mensaje-ok">{mensaje}</span>}
      {error && <span role="alert">{error}</span>}
    </div>
  );
}

export default ConectarSelect;
