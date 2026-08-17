const Profile = require('../model/profile');
const { getMediaUrl } = require('../middleware/upload');

const listPublic = async (req, res) => {
    try {
        const profiles = await Profile.find({}, 'name avatarUrl');
        return res.json(
            profiles.map((p) => ({ id: p._id, name: p.name, avatarUrl: p.avatarUrl }))
        );
    } catch (error) {
        console.error('listPublic error:', error);
        return res.status(500).json({ message: 'Error al obtener perfiles' });
    }
};

const updateAvatar = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No se recibió ninguna imagen' });
        }
        const avatarUrl = getMediaUrl(req.file);
        const profile = await Profile.findByIdAndUpdate(
            req.profileId,
            { avatarUrl },
            { new: true }
        );
        return res.json({ id: profile._id, name: profile.name, avatarUrl: profile.avatarUrl });
    } catch (error) {
        console.error('updateAvatar error:', error);
        return res.status(500).json({ message: 'Error al actualizar la foto de perfil' });
    }
};

module.exports = { listPublic, updateAvatar };
