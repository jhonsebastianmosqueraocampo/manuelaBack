const NextVisit = require('../model/nextVisit');

const get = async (req, res) => {
    try {
        const doc = await NextVisit.findById('next-visit');
        return res.json({ date: doc?.date || null });
    } catch (error) {
        console.error('get nextVisit error:', error);
        return res.status(500).json({ message: 'Error al obtener la fecha' });
    }
};

const set = async (req, res) => {
    try {
        const { date } = req.body;
        const doc = await NextVisit.findByIdAndUpdate(
            'next-visit',
            { date: date || null },
            { upsert: true, new: true }
        );
        return res.json({ date: doc.date });
    } catch (error) {
        console.error('set nextVisit error:', error);
        return res.status(500).json({ message: 'Error al guardar la fecha' });
    }
};

module.exports = { get, set };
