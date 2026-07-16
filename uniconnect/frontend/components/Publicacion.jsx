import { useState } from 'react';
import { crearComentario, listarComentarios, toggleLike } from '../services/api';

function Publicacion({ publicacion, usuarioActualId }) {
  const [dioLike, setDioLike] = useState(publicacion.dio_like);
  const [totalLikes, setTotalLikes] = useState(publicacion.total_likes);
  const [cargandoLike, setCargandoLike] = useState(false);

  const [comentarios, setComentarios] = useState(null);
  const [mostrarComentarios, setMostrarComentarios] = useState(false);
  const [cargandoComentarios, setCargandoComentarios] = useState(false);
  const [nuevoComentario, setNuevoComentario] = useState('');
  const [enviandoComentario, setEnviandoComentario] = useState(false);
  const [error, setError] = useState('');

  const alternarLike = async () => {
    setCargandoLike(true);
    setError('');

    try {
      const resultado = await toggleLike(publicacion.id, usuarioActualId);
      setDioLike(resultado.dioLike);
      setTotalLikes(resultado.totalLikes);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargandoLike(false);
    }
  };

  const alternarComentarios = async () => {
    const proximoValor = !mostrarComentarios;
    setMostrarComentarios(proximoValor);

    if (proximoValor && comentarios === null) {
      setCargandoComentarios(true);
      try {
        const datos = await listarComentarios(publicacion.id);
        setComentarios(datos);
      } catch (err) {
        setError(err.message);
      } finally {
        setCargandoComentarios(false);
      }
    }
  };

  const enviarComentario = async (evento) => {
    evento.preventDefault();
    if (!nuevoComentario.trim()) return;

    setEnviandoComentario(true);
    setError('');

    try {
      const comentario = await crearComentario(publicacion.id, usuarioActualId, nuevoComentario);
      setComentarios((previo) => [...(previo || []), comentario]);
      setNuevoComentario('');
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviandoComentario(false);
    }
  };

  return (
    <article>
      <header>
        <strong>{publicacion.nombre}</strong>
        <time dateTime={publicacion.creada_en}>
          {new Date(publicacion.creada_en).toLocaleString()}
        </time>
      </header>

      <p>{publicacion.contenido}</p>

      {error && <p role="alert">{error}</p>}

      <button type="button" onClick={alternarLike} disabled={cargandoLike}>
        {dioLike ? '💜 Te gusta' : '🤍 Me gusta'} ({totalLikes})
      </button>

      <button type="button" onClick={alternarComentarios}>
        {mostrarComentarios ? 'Ocultar comentarios' : `Comentarios (${publicacion.total_comentarios})`}
      </button>

      {mostrarComentarios && (
        <section>
          {cargandoComentarios && <p>Cargando comentarios...</p>}

          <ul>
            {comentarios?.map((comentario) => (
              <li key={comentario.id}>
                <strong>{comentario.nombre}</strong>: {comentario.contenido}
              </li>
            ))}
          </ul>

          <form onSubmit={enviarComentario}>
            <input
              type="text"
              placeholder="Escribe un comentario..."
              value={nuevoComentario}
              onChange={(evento) => setNuevoComentario(evento.target.value)}
            />
            <button type="submit" disabled={enviandoComentario}>
              Comentar
            </button>
          </form>
        </section>
      )}
    </article>
  );
}

export default Publicacion;
