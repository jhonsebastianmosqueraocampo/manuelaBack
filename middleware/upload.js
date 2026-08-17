const multer = require('multer');
const path = require('path');
const fs = require('fs');

const STORAGE_DRIVER = process.env.STORAGE_DRIVER === 'cloudinary' ? 'cloudinary' : 'local';

const ALLOWED_IMAGE = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'];
const ALLOWED_VIDEO = ['video/mp4', 'video/quicktime', 'video/webm'];

function fileFilter(req, file, cb) {
    if ([...ALLOWED_IMAGE, ...ALLOWED_VIDEO].includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Tipo de archivo no permitido'));
    }
}

let storage;

if (STORAGE_DRIVER === 'cloudinary') {
    // Guardamos el archivo en memoria; attachCloudinaryUrl lo sube después.
    storage = multer.memoryStorage();
} else {
    const uploadDir = path.join(__dirname, '..', 'uploads');
    if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
    }
    storage = multer.diskStorage({
        destination: (req, file, cb) => cb(null, uploadDir),
        filename: (req, file, cb) => {
            const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
            cb(null, `${unique}${path.extname(file.originalname)}`);
        },
    });
}

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 100 * 1024 * 1024 }, // 100MB, para dejar espacio a video
});

// Middleware opcional que va DESPUÉS de upload.single(...)/upload.array(...).
// En modo local no hace nada (el archivo ya quedó en disco). En modo
// cloudinary, sube el buffer en memoria y adjunta la URL resultante.
async function attachCloudinaryUrl(req, res, next) {
    if (STORAGE_DRIVER !== 'cloudinary' || !req.file) {
        return next();
    }
    try {
        const cloudinary = require('../config/cloudinary');
        const isVideo = req.file.mimetype.startsWith('video/');

        const result = await new Promise((resolve, reject) => {
            const uploadStream = cloudinary.uploader.upload_stream(
                { resource_type: isVideo ? 'video' : 'image', folder: 'manuela' },
                (error, uploadResult) => (error ? reject(error) : resolve(uploadResult))
            );
            uploadStream.end(req.file.buffer);
        });

        req.file.cloudinaryUrl = result.secure_url;
        return next();
    } catch (error) {
        return next(error);
    }
}

// Fuente única de verdad para construir la URL pública del archivo subido,
// sin importar qué driver de almacenamiento esté activo.
function getMediaUrl(file) {
    if (!file) return null;
    if (file.cloudinaryUrl) return file.cloudinaryUrl;
    return `/uploads/${file.filename}`;
}

module.exports = { upload, attachCloudinaryUrl, getMediaUrl, STORAGE_DRIVER };
