const { Router } = require('express');
const {
    crearPublicacion,
    obtenerFeed,
    toggleLike,
    crearComentario,
    listarComentarios
} = require('../controllers/publicaciones.controller');

const router = Router();

router.post('/publicaciones', crearPublicacion);
router.post('/publicaciones/:id/like', toggleLike);
router.post('/publicaciones/:id/comentarios', crearComentario);
router.get('/publicaciones/:id/comentarios', listarComentarios);
router.get('/feed/:usuario_id', obtenerFeed);

module.exports = router;
