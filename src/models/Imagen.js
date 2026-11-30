const mongoose = require('mongoose');

const ImagenSchema = new mongoose.Schema(
    { url: { 
        type: String, required: true 
    },
      publicId: { 
        type: String, required: true 
    },
      ancho: Number, alto: Number },
    { _id: false }
);


module.exports = mongoose.model('Imagen', ImagenSchema);