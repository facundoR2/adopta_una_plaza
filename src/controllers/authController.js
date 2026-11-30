const mongoose = require('mongoose');
const Usuario = require('../models/Usuario');
const Adopcion = require('../models/Adopcion');
const Plaza = require('../models/Plaza');
const jwt = require('jsonwebtoken');
//funcionalidad para registrar el usuario.

async function registrarUsuario(req, res) {
    try {
        const { nombre, apellido, email, password } = req.body;
        const datos = [nombre, apellido, email, password];
        if (!datos.every((v) => typeof v === 'string' && v.trim())) {
            return res.status(400).json({ mensaje: 'Completá todos los campos' });
        }
        if (password.length < 8) {
            return res.status(400).json({ mensaje: 'La contraseña debe tener al menos 8 caracteres' });
        }
        const emailSano = email.trim().toLowerCase(); // igual que en el login
        if (await Usuario.findOne({ email: emailSano })) {
            return res.status(400).json({ mensaje: 'El correo ya está registrado' });
        }
        const usuario = await Usuario.create({
            nombre: nombre.trim(), apellido: apellido.trim(), email: emailSano, password
        });
        res.status(201).json({
            mensaje: 'Registro exitoso',
            usuario: { _id: usuario._id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol }
        });
    } catch (error) {
        res.status(500).json({ mensaje: 'Error en el servidor al registrar', error: error.message });
    }
}

async function adoptarPlaza(req, res) {
    try {
        const { plazaId, esGrupo } = req.body;
        if (!mongoose.isValidObjectId(plazaId)) return res.status(400).json({ mensaje: 'Plaza inválida' });
        if (!(await Plaza.findById(plazaId))) return res.status(404).json({ mensaje: 'La plaza no existe' });
        const yaAdopta = await Adopcion.findOne({ usuario: req.usuario._id, plaza: plazaId, estado: 'activa' });
        if (yaAdopta) return res.status(409).json({ mensaje: 'Ya participás en esta plaza' });

        const adopcion = await Adopcion.create({ usuario: req.usuario._id, plaza: plazaId, estado: 'activa' });
        await Usuario.findByIdAndUpdate(req.usuario._id, { tipo: esGrupo ? 'grupo' : 'voluntario' });
        res.status(201).json({ mensaje: 'Adopción exitosa', adopcion });
    } catch (error) {
        res.status(500).json({ mensaje: 'Error en el servidor al adoptar', error: error.message });
    }
}



const verificarEmail = async (req, res) => {
    try {
        const { email } = req.body;
        const usuarioExiste = await Usuario.findOne({ email });

        if (usuarioExiste) {
            return res.status(400).json({ existe: true, mensaje: 'El correo ya está registrado'});
        }
        res.status(200).json({ existe: false});
    } catch (error) {
        res.status(500).json({mensaje: 'Error en el servidor'});
    }
};

const validarLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        //validar si existe y si son strings.
        if (!email || !password || typeof email !== 'string' || typeof password !== 'string') {
             return res.status(400).json({ mensaje: 'Ingrese un email y contraseña validos'});
        }
        //sanitizamos el email.
        const emailSano = email.trim().toLocaleLowerCase();
        //buscamos una coincidencia
        const usuario = await Usuario.findOne({ email: emailSano });
        if(!usuario) {
            return res.status(401).json({ mensaje: 'Credenciales invalidas' });
        }
        //comprobamos password.
        const passwordCorrecto = await usuario.comprobarPassword(password);
        if(!passwordCorrecto) {
            return res.status(401).json({ mensaje: 'Credenciales invalidas'});
        }

        //creamos el dto para el token.
        //se empaqueta solo los datos solicitados.
        const tokenPayload = {
            _id: usuario._id,
            nombre: usuario.nombre,
            email: usuario.email,
            rol: usuario.rol
        };

        //generamos el token.
        const token = jwt.sign(
            tokenPayload,
            process.env.JWT_SECRET,
            { expiresIn: '2h'} //ponemos que expire en 2 horas por ahora.
        );

        // reutilizamos el tokenPayload como dto para no enviar la contra.



        //respuesta correcta.
        res
            .cookie('access_token',token,{
                httpOnly: true, //la cookie solo se puede acceder en el servidor.
                sameSite: 'strict', //la cookie solo se puede acceeder desde el mismo dominio.
                maxAge: 1000 * 60 * 60 *2 // la cookie tiene valides de 2 horas.
            })
            .json({
            mensaje: 'LoginExitoso',
            usuario: tokenPayload
        });

    } catch (error) {
        res.status(500).json({ mensaje: 'Error en el servidor durante el login', error: error.message });
    }
};

module.exports = { registrarUsuario, adoptarPlaza, verificarEmail, validarLogin };