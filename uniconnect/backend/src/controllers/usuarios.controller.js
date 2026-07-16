const pool = require('../config/db');

const esNumero = (valor) => valor !== undefined && valor !== null && valor !== '' && !isNaN(Number(valor));

const obtenerUsuario = async (req, res) => {
  const { id } = req.params;

  if (!esNumero(id)) {
    return res.status(400).json({ error: 'El id debe ser numérico' });
  }

  try {
    const { rows } = await pool.query(
      'SELECT id, nombre, correo, carrera, generacion, bio, habilidades FROM usuarios WHERE id = $1',
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    res.json(rows[0]);
  } catch (error) {
    console.error('Error al obtener usuario:', error);
    res.status(500).json({ error: 'Error al obtener usuario' });
  }
};

const actualizarUsuario = async (req, res) => {
  const { id } = req.params;
  const { carrera, bio, habilidades } = req.body;

  if (!esNumero(id)) {
    return res.status(400).json({ error: 'El id debe ser numérico' });
  }

  const campos = [];
  const valores = [];
  let indice = 1;

  if (carrera !== undefined) {
    campos.push(`carrera = $${indice++}`);
    valores.push(carrera || null);
  }

  if (bio !== undefined) {
    campos.push(`bio = $${indice++}`);
    valores.push(bio || null);
  }

  if (habilidades !== undefined) {
    campos.push(`habilidades = $${indice++}`);
    valores.push(habilidades || null);
  }

  if (campos.length === 0) {
    return res.status(400).json({ error: 'Debe enviar al menos un campo para actualizar (carrera, bio o habilidades)' });
  }

  valores.push(id);

  try {
    const { rows } = await pool.query(
      `UPDATE usuarios SET ${campos.join(', ')} WHERE id = $${indice}
       RETURNING id, nombre, correo, carrera, generacion, bio, habilidades`,
      valores
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    res.json(rows[0]);
  } catch (error) {
    console.error('Error al actualizar usuario:', error);
    res.status(500).json({ error: 'Error al actualizar usuario' });
  }
};

const buscarUsuarios = async (req, res) => {
  const { carrera, habilidad } = req.query;

  const condiciones = [];
  const valores = [];
  let indice = 1;

  if (carrera) {
    condiciones.push(`carrera ILIKE $${indice++}`);
    valores.push(`%${carrera}%`);
  }

  if (habilidad) {
    condiciones.push(`habilidades ILIKE $${indice++}`);
    valores.push(`%${habilidad}%`);
  }

  const where = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';

  try {
    const { rows } = await pool.query(
      `SELECT id, nombre, correo, carrera, generacion, bio, habilidades
       FROM usuarios
       ${where}
       ORDER BY nombre ASC`,
      valores
    );

    res.json(rows);
  } catch (error) {
    console.error('Error al buscar usuarios:', error);
    res.status(500).json({ error: 'Error al buscar usuarios' });
  }
};

module.exports = {
  obtenerUsuario,
  actualizarUsuario,
  buscarUsuarios
};
