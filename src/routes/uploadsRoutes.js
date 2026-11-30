const cloudinary = require('cloudinary').v2;
const { verificarToken } = require('../middlewares/authMiddleware');

const { Router } = require('express');




const CARPETAS_PERMITIDAS = ['avances', 'noticias', 'plazas'];

const router = Router();

router.post('/firma', verificarToken, (req, res) => {
    const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
    if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
        const faltan = ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET']
            .filter((nombre) => !process.env[nombre]);
        console.error('Faltan en process.env:', faltan.join(', '));
        console.error('Faltan variables CLOUDINARY en el env del backend');
        return res.status(500).json({ message: 'La subida de imagenes no esta configurada en el servidor'});
    }

    cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_APY_KEY,
        api_secret: process.env.CLOUDINARY_APY_SECRET,
        secure: true,
    });
    const folder = CARPETAS_PERMITIDAS.includes(req.body?.folder) ? req.body.folder : 'plazas';
    const timestamp = Math.round(Date.now() / 1000);

    const signature = cloudinary.utils.api_sign_request({ timestamp, folder }, CLOUDINARY_API_SECRET);

    res.json({
        cloudName: CLOUDINARY_CLOUD_NAME,
        apiKey: CLOUDINARY_API_KEY,
        timestamp,
        folder,
        signature,
    });
});

module.exports = router;