const LoveReason = require('../model/loveReason');

const serialize = (doc) => ({
    id: doc._id,
    text: doc.text,
    authorId: doc.authorId,
    createdAt: doc.createdAt,
});

const list = async (req, res) => {
    try {
        const items = await LoveReason.find().sort({ createdAt: -1 });
        return res.json(items.map(serialize));
    } catch (error) {
        console.error('list loveReasons error:', error);
        return res.status(500).json({ message: 'Error al obtener las razones' });
    }
};

const create = async (req, res) => {
    try {
        const { text } = req.body;
        if (!text || !text.trim()) {
            return res.status(400).json({ message: 'Falta el texto' });
        }
        const doc = await LoveReason.create({ text: text.trim(), authorId: req.profileId });
        return res.status(201).json(serialize(doc));
    } catch (error) {
        console.error('create loveReason error:', error);
        return res.status(500).json({ message: 'Error al guardar la razón' });
    }
};

module.exports = { list, create };
