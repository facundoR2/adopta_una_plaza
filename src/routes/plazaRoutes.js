const express = require('express');
const router = express.Router();
const Plaza = require('../models/Plaza');
const { buscarPlaza,buscarPLazas} = require("../controllers/plazaController");


//ruta 'api/plazas'.
// 1. Endpoint para obtener todas las plazas (GET /api/plazas)
router.get('/getPlaza', buscarPLazas);
//buscar plaza por id.
router.get('/:id', buscarPlaza);

// Exportamos el router para que app.js lo pueda usar
module.exports = router;