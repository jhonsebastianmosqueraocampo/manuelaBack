const mongoose = require('mongoose');

const db = async () => {
    try {
        const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/manuela';
        await mongoose.connect(uri);
        console.log('Conectado a la base de datos');
    } catch (error) {
        console.error('Error al conectar a la base de datos:', error);
        throw new Error('No se ha establecido la conexión');
    }
}

module.exports = db;