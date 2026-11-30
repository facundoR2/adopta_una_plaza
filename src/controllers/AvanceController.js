//aqui se aplica  la logica para el procesamiento de imagenes.
//debe recibir la imagen y revisar que el archivo sea una imagen.
//hay que enviarlo a la api de imagenes para guardarlo, una vez dado el okey
//y devolvernos la URL a la imagen, guardar ese avance anexado a la actividad correspondiente.
const mongoose = require('mongoose');
const Avance = require('../models/Avance');
const Actividad = require('../models/Actividad');
const Adopcion = require('../models/Adopcion');
const { hayJornadaActiva } = require('../utils/Jornadautils');

const esUrlImagenCloudinary = (valor) => {
    if (typeof valor !== 'string') return false;

    try {
        const url = new URL(valor);
        const segmentos = url.pathname.split('/').filter(Boolean);

        return url.protocol === 'https:'
            && url.hostname === 'res.cloudinary.com'
            && !url.username
            && !url.password
            && segmentos.length >= 4
            && segmentos[1] === 'image'
            && segmentos[2] === 'upload';
    } catch {
        return false;
    }
};

const crearAvance = async (req, res) => {
    try {
        const jornadaActiva = await hayJornadaActiva();
        if (!jornadaActiva) {
            return res.status(403).json({ mensaje: 'La jornada activa termino. la app entró en modo Votacion: no se pueden subir avances'});
        }
        const usuarioId = req.usuario._id;
        const { actividad: actividadId, texto, fotos } = req.body;
        const fotosRecibidas = fotos ?? [];

        if (!actividadId) {
            return res.status(400).json({ mensaje: 'Falta indicar actividad'});
        }
        if (!Array.isArray(fotosRecibidas) || fotosRecibidas.some((foto) => !esUrlImagenCloudinary(foto))) {
            return res.status(400).json({ mensaje: 'Todas las fotos deben ser URLs de imágenes alojadas en Cloudinary'});
        }
        if ((!texto || texto.trim().length === 0) && fotosRecibidas.length === 0) {
            return res.status(400).json({ mensaje: 'El avance necesita texto o al menos una foto'});
        }

        const actividad = await Actividad.findById(actividadId);
        if (!actividad) {
            return res.status(404).json({ mensaje: 'Actividad no encontrada'});
        }
        const adopcion = await Adopcion.findOne({
            usuario: usuarioId,
            plaza: actividad.plaza,
            estado: 'activa'
        });
        if (!adopcion) {
            return res.status(403).json({ mensaje: 'No tenes permisos para subir avances en esta activiadad'});
        }
        const avance = await Avance.create({
            actividad: actividadId,
            usuario: usuarioId,
            texto,
            fotos: fotosRecibidas
        });

        const avancePoblado = await Avance.findById(avance._id)
            .populate('usuario', 'nombre')
            .populate('actividad', 'nombre');

        res.status(201).json(avancePoblado);

    } catch (error) {
        if(error.name === 'ValidationError') {
            return res.status(400).json({ mensaje: 'Datos inválidos ', error: error.message});
        }
        res.status(500).json({ mensaje: 'Error al crear el avance', error: error.message});
    }
};

//obtener avances de una actividad especifica.
const obtenerAvancesPorActividad = async (req, res) =>{
    try {
        const { actividadId } = req.params;

        const avances = await Avance.find({ actividad: actividadId })
            .populate('usuario', 'nombre')
            .sort({ createdAt: -1 });

        res.json(avances);
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al obtener los avances', error: error.message});
    }
};

//--------- NUEVO: BUSCAR TODAS LAS ACTIVIDADES, almenos 30 de UNA plaza---//
const obtenerAvancesPorPlaza = async (req, res) => {
    try {
        const { plazaId } = req.params;
        if (!mongoose.isValidObjectId(plazaId)) {
            return res.status(400).json({ mensaje: 'Plaza inválida'});
        }
        // los avances cuelgan de una actividad, y la actividad de una plaza
        const actividades = await Actividad.find({ plaza: plazaId }).select('_id');

        const avances = await Avance.find({ actividad: { $in: actividades.map((a) => a._id) } })
            .populate('usuario', 'nombre')
            .populate('actividad', 'nombre fechaProgramada')
            .sort({ createdAt: -1 })
            .limit(30);

        res.json(avances);
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al obtener los avances de la plaza', error: error.message});
    }
};

module.exports = { crearAvance, obtenerAvancesPorActividad, obtenerAvancesPorPlaza};