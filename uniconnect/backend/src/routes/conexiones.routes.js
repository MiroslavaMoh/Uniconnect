const { Router } = require('express');
const {
    crearConexion,
    actualizarConexion,
    listarSolicitudesPendientes
} = require('../controllers/conexiones.controller');

const router = Router();

router.post('/', crearConexion);
router.patch('/:id', actualizarConexion);
router.get('/pendientes/:id', listarSolicitudesPendientes);

module.exports = router;
