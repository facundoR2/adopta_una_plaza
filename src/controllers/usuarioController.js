const { default: mongoose } = require('mongoose');
const Adopcion = require('../models/Adopcion');
const Plaza = require('../models/Plaza');

const obtenerPlazasAsociadas = async (req, res) => {
    try {
        const usuarioId = req.usuario._id;

        const adopciones = await Adopcion.find({ usuario: usuarioId, estado: 'activa'})
            .populate('plaza', 'nombre barrio uId imagen');

        const plazas = adopciones.map(adopcion => adopcion.plaza);

        res.json({ plazas});
    } catch (error) {
        res.status(500).json({
            mensaje: 'error al obtener plazas asociadas',
            error: error.message
        });
    }
};

//agrege el paso opcional de adoptar una plaza.
//una plaza puede tener varios usuarios y un usuario varias plazas
async function adoptarPlaza(req, res){
    try {
        const { plazaId, esGrupo } = req.body;
        if (!mongoose.isValidObjectId(plazaId)) {
            return res.status(400).json({ mensaje: 'Plaza inválida'});
        }
        if (!(await Plaza.exists({ _id: plazaId }))) {
            return res.status(404).json({ mensaje: 'La plaza no existe' });
        }
        const yaParticipa = await Adopcion.exists({ usuario: req.usuario._id, plaza: plazaId, estado: 'activa'});
        if (yaParticipa) {
            return res.status(409).json({ mensaje: 'Ya participás en esta plaza'});
        }

        const adopcion = await Adopcion.create({
            usuario: req.usuario._id,
            plaza: plazaId,
            estado: 'activa',
            tipo: esGrupo ? 'grupo' : 'voluntario'
        });
        res.status(201).json({ mensaje: 'Adopción exitosa', adopcion });
    } catch (error) {
        res.status(500).json({ mensaje: 'Error en el servidor al adoptar la plaza', error: error.message });
    }
}

module.exports = {obtenerPlazasAsociadas, adoptarPlaza }