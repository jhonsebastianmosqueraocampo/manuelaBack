const DailyAnswer = require('../model/dailyAnswer');

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const get = async (req, res) => {
    try {
        const { date } = req.query;
        if (!date || !DATE_RE.test(date)) {
            return res.status(400).json({ message: 'Falta la fecha (YYYY-MM-DD)' });
        }
        const items = await DailyAnswer.find({ date });
        const result = {};
        items.forEach((d) => {
            result[d.profileId] = d.text;
        });
        return res.json(result);
    } catch (error) {
        console.error('get dailyAnswer error:', error);
        return res.status(500).json({ message: 'Error al obtener las respuestas' });
    }
};

const submit = async (req, res) => {
    try {
        const { date, text } = req.body;
        if (!date || !DATE_RE.test(date)) {
            return res.status(400).json({ message: 'Falta la fecha (YYYY-MM-DD)' });
        }
        if (!text || !text.trim()) {
            return res.status(400).json({ message: 'Falta el texto de la respuesta' });
        }

        const doc = await DailyAnswer.findOneAndUpdate(
            { date, profileId: req.profileId },
            { text: text.trim() },
            { upsert: true, new: true }
        );

        return res.json({ date: doc.date, profileId: doc.profileId, text: doc.text });
    } catch (error) {
        console.error('submit dailyAnswer error:', error);
        return res.status(500).json({ message: 'Error al guardar la respuesta' });
    }
};

module.exports = { get, submit };
