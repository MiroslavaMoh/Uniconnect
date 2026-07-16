const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(data?.error || 'Ocurrió un error al comunicarse con el servidor');
  }

  return data;
}

export function obtenerUsuario(usuario_id) {
  return request(`/usuarios/${usuario_id}`);
}

export function buscarUsuarios({ carrera, habilidad }) {
  const params = new URLSearchParams();
  if (carrera) params.set('carrera', carrera);
  if (habilidad) params.set('habilidad', habilidad);

  const query = params.toString();
  return request(`/usuarios/buscar${query ? `?${query}` : ''}`);
}

export function crearConexion(usuario_id, conectado_id) {
  return request('/conexiones', {
    method: 'POST',
    body: JSON.stringify({ usuario_id, conectado_id })
  });
}

export function actualizarConexion(id, estado) {
  return request(`/conexiones/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ estado })
  });
}

export function listarSolicitudesPendientes(usuario_id) {
  return request(`/conexiones/pendientes/${usuario_id}`);
}

export function listarConexionesUsuario(usuario_id) {
  return request(`/usuarios/${usuario_id}/conexiones`);
}

export function obtenerFeed(usuario_id) {
  return request(`/feed/${usuario_id}`);
}

export function crearPublicacion(usuario_id, contenido) {
  return request('/publicaciones', {
    method: 'POST',
    body: JSON.stringify({ usuario_id, contenido })
  });
}

export function toggleLike(publicacion_id, usuario_id) {
  return request(`/publicaciones/${publicacion_id}/like`, {
    method: 'POST',
    body: JSON.stringify({ usuario_id })
  });
}

export function listarComentarios(publicacion_id) {
  return request(`/publicaciones/${publicacion_id}/comentarios`);
}

export function crearComentario(publicacion_id, usuario_id, contenido) {
  return request(`/publicaciones/${publicacion_id}/comentarios`, {
    method: 'POST',
    body: JSON.stringify({ usuario_id, contenido })
  });
}
