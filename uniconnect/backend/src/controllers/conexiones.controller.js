const pool = require('../config/db');

const esEnteroPositivo = (valor) => Number.isInteger(Number(valor)) && Number(valor) > 0;

const crearConexion = async (req, res) => {
  const { usuario_id, conectado_id } = req.body;

  if (!esEnteroPositivo(usuario_id) || !esEnteroPositivo(conectado_id)) {
    return res.status(400).json({ error: 'usuario_id y conectado_id deben ser enteros positivos' });
  }

  if (Number(usuario_id) === Number(conectado_id)) {
    return res.status(400).json({ error: 'Un usuario no puede conectar consigo mismo' });
  }

  try {
    const existente = await pool.query(
      `SELECT id FROM conexiones
       WHERE (usuario_id = $1 AND conectado_id = $2)
          OR (usuario_id = $2 AND conectado_id = $1)`,
      [usuario_id, conectado_id]
    );

    if (existente.rows.length > 0) {
      return res.status(409).json({ error: 'Ya existe una conexión entre estos usuarios' });
    }

    const { rows } = await pool.query(
      `INSERT INTO conexiones (usuario_id, conectado_id, estado)
       VALUES ($1, $2, 'pendiente')
       RETURNING id, usuario_id, conectado_id, estado`,
      [usuario_id, conectado_id]
    );

    res.status(201).json(rows[0]);
  } catch (error) {
    console.error('Error al crear conexión:', error);
    res.status(500).json({ error: 'Error al crear conexión' });
  }
};

const actualizarConexion = async (req, res) => {
  const { id } = req.params;
  const { estado } = req.body;

  if (!esEnteroPositivo(id)) {
    return res.status(400).json({ error: 'El id debe ser numérico' });
  }

  if (estado !== 'aceptada' && estado !== 'rechazada') {
    return res.status(400).json({ error: "El estado debe ser 'aceptada' o 'rechazada'" });
  }

  try {
    const { rows } = await pool.query(
      `UPDATE conexiones SET estado = $1 WHERE id = $2
       RETURNING id, usuario_id, conectado_id, estado`,
      [estado, id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Solicitud de conexión no encontrada' });
    }

    res.json(rows[0]);
  } catch (error) {
    console.error('Error al actualizar conexión:', error);
    res.status(500).json({ error: 'Error al actualizar conexión' });
  }
};

const listarConexionesUsuario = async (req, res) => {
  const { id } = req.params;

  if (!esEnteroPositivo(id)) {
    return res.status(400).json({ error: 'El id debe ser numérico' });
  }

  try {
    const { rows } = await pool.query(
      `SELECT c.id AS conexion_id, u.id, u.nombre, u.correo, u.carrera, u.generacion, u.bio, u.habilidades
       FROM conexiones c
       JOIN usuarios u ON u.id = CASE WHEN c.usuario_id = $1 THEN c.conectado_id ELSE c.usuario_id END
       WHERE (c.usuario_id = $1 OR c.conectado_id = $1)
         AND c.estado = 'aceptada'`,
      [id]
    );

    res.json(rows);
  } catch (error) {
    console.error('Error al listar conexiones:', error);
    res.status(500).json({ error: 'Error al listar conexiones' });
  }
};

const listarSolicitudesPendientes = async (req, res) => {
  const { id } = req.params;

  if (!esEnteroPositivo(id)) {
    return res.status(400).json({ error: 'El id debe ser numérico' });
  }

  try {
    const { rows } = await pool.query(
      `SELECT c.id AS conexion_id, u.id, u.nombre, u.correo, u.carrera, u.generacion, u.bio, u.habilidades
       FROM conexiones c
       JOIN usuarios u ON u.id = c.usuario_id
       WHERE c.conectado_id = $1 AND c.estado = 'pendiente'
       ORDER BY c.id DESC`,
      [id]
    );

    res.json(rows);
  } catch (error) {
    console.error('Error al listar solicitudes pendientes:', error);
    res.status(500).json({ error: 'Error al listar solicitudes pendientes' });
  }
};

module.exports = {
  crearConexion,
  actualizarConexion,
  listarConexionesUsuario,
  listarSolicitudesPendientes
};
