const { Router } = require('express');
const {
    obtenerUsuario,
    actualizarUsuario,
    buscarUsuarios
} = require('../controllers/usuarios.controller');
const { listarConexionesUsuario } = require('../controllers/conexiones.controller');

const router = Router();

router.get('/buscar', buscarUsuarios);
router.get('/:id/conexiones', listarConexionesUsuario);
router.get('/:id', obtenerUsuario);
router.put('/:id', actualizarUsuario);

module.exports = router;
