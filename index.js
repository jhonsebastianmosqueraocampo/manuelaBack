require('dotenv').config();

const path = require('path');
const express = require('express');
const cors = require('cors');
const db = require('./db/db');
const seedProfiles = require('./scripts/seed');

const authRoutes = require('./routes/auth');
const profileRoutes = require('./routes/profile');
const contentRoutes = require('./routes/content');
const notificationRoutes = require('./routes/notification');
const loveReasonRoutes = require('./routes/loveReason');
const playlistRoutes = require('./routes/playlist');
const dailyAnswerRoutes = require('./routes/dailyAnswer');
const dailyQuestionRoutes = require('./routes/dailyQuestion');
const nextVisitRoutes = require('./routes/nextVisit');
const greetingRoutes = require('./routes/greeting');

const app = express();
app.set('PORT', process.env.PORT || 3001);

app.use(
    cors({
        origin: '*',
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api/profiles', profileRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/love-reasons', loveReasonRoutes);
app.use('/api/playlist', playlistRoutes);
app.use('/api/daily-answers', dailyAnswerRoutes);
app.use('/api/daily-question', dailyQuestionRoutes);
app.use('/api/next-visit', nextVisitRoutes);
app.use('/api/greeting', greetingRoutes);

app.use((req, res) => res.status(404).json({ message: 'Ruta no encontrada' }));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
    console.error(err);
    if (err.message === 'Tipo de archivo no permitido') {
        return res.status(400).json({ message: err.message });
    }
    // Errores de validación de Cloudinary (archivo corrupto/no soportado) traen http_code.
    if (err.http_code) {
        return res.status(err.http_code).json({ message: err.message || 'Archivo inválido' });
    }
    res.status(500).json({ message: 'Error interno del servidor' });
});

async function start() {
    await db();
    await seedProfiles();
    app.listen(app.get('PORT'), () => {
        console.log(`🚀 Servidor corriendo en el puerto ${app.get('PORT')}`);
    });
}

start().catch((error) => {
    console.error('No se pudo iniciar el servidor:', error);
    process.exit(1);
});
