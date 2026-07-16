const express = require('express');
const cors = require('cors');

const usuariosRoutes = require('./routes/usuarios.routes');
const conexionesRoutes = require('./routes/conexiones.routes');
const publicacionesRoutes = require('./routes/publicaciones.routes');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/usuarios', usuariosRoutes);
app.use('/api/conexiones', conexionesRoutes);
app.use('/api', publicacionesRoutes);

module.exports = app;
