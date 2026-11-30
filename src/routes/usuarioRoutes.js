const express = require('express');
const { verificarToken } = require("../middlewares/authMiddleware");
const { obtenerPlazasAsociadas, adoptarPlaza } = require('../controllers/usuarioController');
const router = express.Router();

//rutas para funcionalidades de usuario.

router.get('/mis-plazas', verificarToken, obtenerPlazasAsociadas );

//adoptar una plaza.
router.post('/adopcion', verificarToken, adoptarPlaza);


module.exports = router;