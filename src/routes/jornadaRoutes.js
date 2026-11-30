const express = require('express');
const router = express.Router();
const {
    obtenerJornadas,
    crearJornada,
    actualizarJornada,
    eliminarJornada
} = require('../controllers/jornadaController');
const { verificarToken, verificarRol } = require('../middlewares/authMiddleware');

router.use(verificarToken, verificarRol('administrador'));

router.get('/', obtenerJornadas);
router.post('/', crearJornada);
router.put('/:id', actualizarJornada);
router.delete('/:id', eliminarJornada);

module.exports = router;
