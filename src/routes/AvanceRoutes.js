const express = require('express');
const router = express.Router();
const { crearAvance, obtenerAvancesPorActividad, obtenerAvancesPorPlaza } = require('../controllers/AvanceController');
const { verificarToken } = require('../middlewares/authMiddleware');

//ruta: api/avances

// sin verificar rol para que tanto lo vecino como lo coordinadores suban imagenes.
router.post('/', verificarToken, crearAvance);
router.get('/actividad/:actividadId', verificarToken, obtenerAvancesPorActividad);
router.get('/plaza/:plazaId', obtenerAvancesPorPlaza);
module.exports = router;