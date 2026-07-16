import { useEffect, useState } from 'react';
import { crearPublicacion, obtenerFeed } from '../services/api';
import Publicacion from './Publicacion';

function Feed({ usuarioActualId }) {
  const [publicaciones, setPublicaciones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const [contenido, setContenido] = useState('');
  const [publicando, setPublicando] = useState(false);

  useEffect(() => {
    let cancelado = false;

    setCargando(true);
    setError('');

    obtenerFeed(usuarioActualId)
      .then((datos) => {
        if (!cancelado) setPublicaciones(datos);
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

  const publicar = async (evento) => {
    evento.preventDefault();
    if (!contenido.trim()) return;

    setPublicando(true);
    setError('');

    try {
      const nueva = await crearPublicacion(usuarioActualId, contenido);
      setPublicaciones((previo) => [
        { ...nueva, nombre: 'Tú', total_likes: 0, total_comentarios: 0, dio_like: false },
        ...previo
      ]);
      setContenido('');
    } catch (err) {
      setError(err.message);
    } finally {
      setPublicando(false);
    }
  };

  return (
    <section>
      <h2>Feed</h2>

      <form onSubmit={publicar}>
        <textarea
          placeholder="¿Qué quieres compartir?"
          value={contenido}
          onChange={(evento) => setContenido(evento.target.value)}
        />
        <button type="submit" disabled={publicando}>
          {publicando ? 'Publicando...' : 'Publicar'}
        </button>
      </form>

      {error && <p role="alert">{error}</p>}

      {cargando && <p>Cargando feed...</p>}

      {!cargando && publicaciones.length === 0 && <p>Aún no hay publicaciones en tu feed.</p>}

      {publicaciones.map((publicacion) => (
        <Publicacion key={publicacion.id} publicacion={publicacion} usuarioActualId={usuarioActualId} />
      ))}
    </section>
  );
}

export default Feed;
