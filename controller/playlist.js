const PlaylistSong = require('../model/playlistSong');

const serialize = (doc) => ({
    id: doc._id,
    title: doc.title,
    artist: doc.artist || undefined,
    url: doc.url || undefined,
    addedBy: doc.addedBy,
    addedAt: doc.createdAt,
});

const list = async (req, res) => {
    try {
        const items = await PlaylistSong.find().sort({ createdAt: -1 });
        return res.json(items.map(serialize));
    } catch (error) {
        console.error('list playlist error:', error);
        return res.status(500).json({ message: 'Error al obtener la playlist' });
    }
};

const create = async (req, res) => {
    try {
        const { title, artist, url } = req.body;
        if (!title || !title.trim()) {
            return res.status(400).json({ message: 'Falta el título de la canción' });
        }
        const doc = await PlaylistSong.create({
            title: title.trim(),
            artist: artist ? artist.trim() : undefined,
            url: url ? url.trim() : undefined,
            addedBy: req.profileId,
        });
        return res.status(201).json(serialize(doc));
    } catch (error) {
        console.error('create playlist song error:', error);
        return res.status(500).json({ message: 'Error al guardar la canción' });
    }
};

module.exports = { list, create };
