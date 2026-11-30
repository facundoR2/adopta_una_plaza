// Carga la URL de Cloudinary de cada plaza en la BD.
// Uso (desde la raíz del proyecto):  node scripts/cargarImagenesPlazas.js
// Requisito: el campo "imagen" ya tiene que estar en models/Plaza.js (si no, Mongoose descarta el dato sin avisar).
require('dotenv').config();
const mongoose = require('mongoose');
const conectarDB = require('../config/db');
const Plaza = require('../models/Plaza');

// uId de la plaza -> URL de la imagen en Cloudinary. COMPLETAR con tus datos.
const IMAGENES = {
    1: 'https://res.cloudinary.com/oy0eae73/image/upload/v1795038761/hcq0yb8ckj6llfggamhr.jpg',
    2: 'https://res.cloudinary.com/oy0eae73/image/upload/v1795038760/kppjdrgte3pvs0dwebus.jpg',
    3: 'https://res.cloudinary.com/oy0eae73/image/upload/v1795038756/bhhicdyfyjtuaqpgntha.jpg',
    4: 'https://res.cloudinary.com/oy0eae73/image/upload/v1795038761/upgenltnfltmpwzve3ll.jpg',
    5: 'https://res.cloudinary.com/oy0eae73/image/upload/v1795038757/bhd5xbpdjkfenennoulg.webp',
    6: 'https://res.cloudinary.com/oy0eae73/image/upload/v1795038765/pxufguzfbnxqqfhe5pso.jpg',
    7: 'https://res.cloudinary.com/oy0eae73/image/upload/v1795038757/wmkzvklobpygiduzqzaq.jpg',
    8: 'https://res.cloudinary.com/oy0eae73/image/upload/v1795038760/ztflsjh1bgr2xqtwxi1t.jpg',
    9: 'https://res.cloudinary.com/oy0eae73/image/upload/v1795038756/l9n2wpozop8egac51ich.jpg',
    10: 'https://res.cloudinary.com/oy0eae73/image/upload/v1795038756/mu6ynzxkapv0y0br0mkk.jpg',
};

const ES_CLOUDINARY = /^https:\/\/res\.cloudinary\.com\/.+\/image\/upload\/.+/;

async function main() {
    // bulkWrite no corre los validadores del esquema: se valida acá antes de tocar la BD
    const invalidas = Object.entries(IMAGENES).filter(([, url]) => !ES_CLOUDINARY.test(url));
    if (invalidas.length > 0) {
        console.error('URLs que no son de Cloudinary (uId):', invalidas.map(([uId]) => uId).join(', '));
        process.exitCode = 1;
        return;
    }

    await conectarDB();

    const operaciones = Object.entries(IMAGENES).map(([uId, imagen]) => ({
        updateOne: { filter: { uId: Number(uId) }, update: { $set: { imagen } } }
    }));
    const resultado = await Plaza.bulkWrite(operaciones);
    console.log(`Plazas encontradas: ${resultado.matchedCount} de ${operaciones.length}. Modificadas: ${resultado.modifiedCount}.`);

    const sinImagen = await Plaza.find({ $or: [{ imagen: null }, { imagen: '' }] }, 'uId nombre').sort({ uId: 1 });
    if (sinImagen.length > 0) {
        console.log('Plazas que siguen sin imagen:');
        sinImagen.forEach((p) => console.log(`  uId ${p.uId}: ${p.nombre}`));
    } else {
        console.log('Todas las plazas tienen imagen.');
    }
}

main()
    .catch((error) => {
        console.error('Error cargando imágenes:', error);
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());