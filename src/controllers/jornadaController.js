const mongoose = require('mongoose');
const Jornada = require('../models/Jornada');
const Plaza = require('../models/Plaza');

const fechaValida = (valor) => {
    if (typeof valor !== 'string' && !(valor instanceof Date)) return false;
    const fecha = new Date(valor);
    if (Number.isNaN(fecha.getTime())) return false;

    if (typeof valor === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(valor)) {
        return fecha.toISOString().slice(0, 10) === valor;
    }

    return true;
};

const validarPlazas = async (plazas) => {
    if (!Array.isArray(plazas) || plazas.length === 0) {
        return 'Seleccioná al menos una plaza';
    }

    if (plazas.some((id) => !mongoose.Types.ObjectId.isValid(id))) {
        return 'Una o más plazas seleccionadas no son válidas';
    }

    const cantidadEncontrada = await Plaza.countDocuments({ _id: { $in: plazas } });
    if (cantidadEncontrada !== new Set(plazas.map(String)).size) {
        return 'Una o más plazas seleccionadas no existen';
    }

    return null;
};

const manejarError = (res, error, mensaje) => {
    if (error.name === 'ValidationError' || error.name === 'CastError') {
        return res.status(400).json({ mensaje: 'Datos inválidos', error: error.message });
    }
    return res.status(500).json({ mensaje, error: error.message });
};

const obtenerJornadas = async (req, res) => {
    try {
        const jornadas = await Jornada.find()
            .populate('plazas', 'nombre barrio')
            .sort({ fechaInicio: -1 });
        res.json(jornadas);
    } catch (error) {
        manejarError(res, error, 'Error al obtener las jornadas');
    }
};

const crearJornada = async (req, res) => {
    try {
        const { codigo, fechaInicio, fechaFin, estado, plazas } = req.body;

        if (typeof codigo !== 'string' || codigo.trim().length === 0) {
            return res.status(400).json({ mensaje: 'El código de la jornada es obligatorio' });
        }
        if (!fechaValida(fechaInicio) || !fechaValida(fechaFin)) {
            return res.status(400).json({ mensaje: 'Ingresá fechas de inicio y fin válidas' });
        }
        if (new Date(fechaInicio) > new Date(fechaFin)) {
            return res.status(400).json({ mensaje: 'La fecha de inicio no puede ser posterior a la fecha de fin' });
        }

        const errorPlazas = await validarPlazas(plazas);
        if (errorPlazas) return res.status(400).json({ mensaje: errorPlazas });

        const jornada = await Jornada.create({
            codigo: codigo.trim(),
            fechaInicio,
            fechaFin,
            estado,
            plazas
        });
        await jornada.populate('plazas', 'nombre barrio');
        res.status(201).json(jornada);
    } catch (error) {
        manejarError(res, error, 'Error al crear la jornada');
    }
};

const actualizarJornada = async (req, res) => {
    try {
        const jornada = await Jornada.findById(req.params.id);
        if (!jornada) return res.status(404).json({ mensaje: 'Jornada no encontrada' });

        const { codigo, fechaInicio, fechaFin, estado, plazas } = req.body;
        const nuevaFechaInicio = fechaInicio === undefined ? jornada.fechaInicio : fechaInicio;
        const nuevaFechaFin = fechaFin === undefined ? jornada.fechaFin : fechaFin;

        if (codigo !== undefined && (typeof codigo !== 'string' || codigo.trim().length === 0)) {
            return res.status(400).json({ mensaje: 'El código de la jornada es obligatorio' });
        }
        if ((fechaInicio !== undefined && !fechaValida(fechaInicio)) ||
            (fechaFin !== undefined && !fechaValida(fechaFin)) ||
            !fechaValida(nuevaFechaInicio) ||
            !fechaValida(nuevaFechaFin)) {
            return res.status(400).json({ mensaje: 'Ingresá fechas de inicio y fin válidas' });
        }
        if (new Date(nuevaFechaInicio) > new Date(nuevaFechaFin)) {
            return res.status(400).json({ mensaje: 'La fecha de inicio no puede ser posterior a la fecha de fin' });
        }
        if (plazas !== undefined) {
            const errorPlazas = await validarPlazas(plazas);
            if (errorPlazas) return res.status(400).json({ mensaje: errorPlazas });
        }

        if (codigo !== undefined) jornada.codigo = codigo.trim();
        if (fechaInicio !== undefined) jornada.fechaInicio = fechaInicio;
        if (fechaFin !== undefined) jornada.fechaFin = fechaFin;
        if (estado !== undefined) jornada.estado = estado;
        if (plazas !== undefined) jornada.plazas = plazas;

        await jornada.save();
        await jornada.populate('plazas', 'nombre barrio');
        res.json(jornada);
    } catch (error) {
        manejarError(res, error, 'Error al actualizar la jornada');
    }
};

const eliminarJornada = async (req, res) => {
    try {
        const jornada = await Jornada.findByIdAndDelete(req.params.id);
        if (!jornada) return res.status(404).json({ mensaje: 'Jornada no encontrada' });
        res.json({ mensaje: 'Jornada eliminada correctamente' });
    } catch (error) {
        manejarError(res, error, 'Error al eliminar la jornada');
    }
};

module.exports = { obtenerJornadas, crearJornada, actualizarJornada, eliminarJornada };
