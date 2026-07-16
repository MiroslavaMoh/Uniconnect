const pool = require('../config/db');

const esEnteroPositivo = (valor) => Number.isInteger(Number(valor)) && Number(valor) > 0;

const crearPublicacion = async (req, res) => {
  const { usuario_id, contenido } = req.body;

  if (!esEnteroPositivo(usuario_id)) {
    return res.status(400).json({ error: 'usuario_id debe ser un entero positivo' });
  }

  if (typeof contenido !== 'string' || !contenido.trim()) {
    return res.status(400).json({ error: 'El contenido no puede estar vacío' });
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO publicaciones (usuario_id, contenido)
       VALUES ($1, $2)
       RETURNING id, usuario_id, contenido, creada_en`,
      [usuario_id, contenido.trim()]
    );

    res.status(201).json(rows[0]);
  } catch (error) {
    console.error('Error al crear publicación:', error);
    res.status(500).json({ error: 'Error al crear publicación' });
  }
};

const obtenerFeed = async (req, res) => {
  const { usuario_id } = req.params;

  if (!esEnteroPositivo(usuario_id)) {
    return res.status(400).json({ error: 'usuario_id debe ser un entero positivo' });
  }

  try {
    const { rows } = await pool.query(
      `SELECT p.*, u.nombre,
         COUNT(DISTINCT l.id)::int AS total_likes,
         COUNT(DISTINCT c.id)::int AS total_comentarios,
         BOOL_OR(l.usuario_id = $1) AS dio_like
       FROM publicaciones p
       JOIN usuarios u ON u.id = p.usuario_id
       LEFT JOIN likes l ON l.publicacion_id = p.id
       LEFT JOIN comentarios c ON c.publicacion_id = p.id
       WHERE p.usuario_id = $1 OR p.usuario_id IN (
         SELECT CASE WHEN usuario_id = $1 THEN conectado_id ELSE usuario_id END
         FROM conexiones
         WHERE (usuario_id = $1 OR conectado_id = $1) AND estado = 'aceptada'
       )
       GROUP BY p.id, u.nombre
       ORDER BY p.creada_en DESC`,
      [usuario_id]
    );

    res.json(rows.map((fila) => ({ ...fila, dio_like: Boolean(fila.dio_like) })));
  } catch (error) {
    console.error('Error al obtener feed:', error);
    res.status(500).json({ error: 'Error al obtener feed' });
  }
};

const toggleLike = async (req, res) => {
  const { id } = req.params;
  const { usuario_id } = req.body;

  if (!esEnteroPositivo(id)) {
    return res.status(400).json({ error: 'El id de la publicación debe ser numérico' });
  }

  if (!esEnteroPositivo(usuario_id)) {
    return res.status(400).json({ error: 'usuario_id debe ser un entero positivo' });
  }

  try {
    const publicacion = await pool.query('SELECT id FROM publicaciones WHERE id = $1', [id]);
    if (publicacion.rows.length === 0) {
      return res.status(404).json({ error: 'Publicación no encontrada' });
    }

    const existente = await pool.query(
      'SELECT id FROM likes WHERE publicacion_id = $1 AND usuario_id = $2',
      [id, usuario_id]
    );

    let dioLike;

    if (existente.rows.length > 0) {
      await pool.query('DELETE FROM likes WHERE id = $1', [existente.rows[0].id]);
      dioLike = false;
    } else {
      await pool.query(
        'INSERT INTO likes (publicacion_id, usuario_id) VALUES ($1, $2)',
        [id, usuario_id]
      );
      dioLike = true;
    }

    const { rows } = await pool.query(
      'SELECT COUNT(*)::int AS total_likes FROM likes WHERE publicacion_id = $1',
      [id]
    );

    res.json({ publicacion_id: Number(id), dioLike, totalLikes: rows[0].total_likes });
  } catch (error) {
    console.error('Error al procesar like:', error);
    res.status(500).json({ error: 'Error al procesar like' });
  }
};

const crearComentario = async (req, res) => {
  const { id } = req.params;
  const { usuario_id, contenido } = req.body;

  if (!esEnteroPositivo(id)) {
    return res.status(400).json({ error: 'El id de la publicación debe ser numérico' });
  }

  if (!esEnteroPositivo(usuario_id)) {
    return res.status(400).json({ error: 'usuario_id debe ser un entero positivo' });
  }

  if (typeof contenido !== 'string' || !contenido.trim()) {
    return res.status(400).json({ error: 'El contenido no puede estar vacío' });
  }

  try {
    const publicacion = await pool.query('SELECT id FROM publicaciones WHERE id = $1', [id]);
    if (publicacion.rows.length === 0) {
      return res.status(404).json({ error: 'Publicación no encontrada' });
    }

    const { rows } = await pool.query(
      `INSERT INTO comentarios (publicacion_id, usuario_id, contenido)
       VALUES ($1, $2, $3)
       RETURNING id, publicacion_id, usuario_id, contenido`,
      [id, usuario_id, contenido.trim()]
    );

    res.status(201).json(rows[0]);
  } catch (error) {
    console.error('Error al crear comentario:', error);
    res.status(500).json({ error: 'Error al crear comentario' });
  }
};

const listarComentarios = async (req, res) => {
  const { id } = req.params;

  if (!esEnteroPositivo(id)) {
    return res.status(400).json({ error: 'El id de la publicación debe ser numérico' });
  }

  try {
    const { rows } = await pool.query(
      `SELECT c.id, c.publicacion_id, c.usuario_id, c.contenido, u.nombre
       FROM comentarios c
       JOIN usuarios u ON u.id = c.usuario_id
       WHERE c.publicacion_id = $1
       ORDER BY c.id ASC`,
      [id]
    );

    res.json(rows);
  } catch (error) {
    console.error('Error al listar comentarios:', error);
    res.status(500).json({ error: 'Error al listar comentarios' });
  }
};

module.exports = {
  crearPublicacion,
  obtenerFeed,
  toggleLike,
  crearComentario,
  listarComentarios
};
