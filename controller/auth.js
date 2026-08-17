const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const Profile = require('../model/profile');

const login = async (req, res) => {
    try {
        const { profileId, pin } = req.body;
        if (!profileId || !pin) {
            return res.status(400).json({ message: 'Falta profileId o pin' });
        }

        const profile = await Profile.findById(profileId);
        if (!profile) {
            return res.status(401).json({ message: 'Perfil no encontrado' });
        }

        const valid = await bcrypt.compare(pin, profile.pinHash);
        if (!valid) {
            return res.status(401).json({ message: 'PIN incorrecto' });
        }

        const token = jwt.sign({ sub: profile._id }, process.env.JWT_SECRET, {
            expiresIn: '90d',
        });

        return res.json({
            token,
            profile: { id: profile._id, name: profile.name, avatarUrl: profile.avatarUrl },
        });
    } catch (error) {
        console.error('login error:', error);
        return res.status(500).json({ message: 'Error al iniciar sesión' });
    }
};

module.exports = { login };
