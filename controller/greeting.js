const Greeting = require('../model/greeting');

const get = async (req, res) => {
    try {
        const doc = await Greeting.findById('greeting');
        if (!doc || !doc.text) {
            return res.json(null);
        }
        return res.json({ text: doc.text, setAt: doc.setAt });
    } catch (error) {
        console.error('get greeting error:', error);
        return res.status(500).json({ message: 'Error al obtener el saludo' });
    }
};

const set = async (req, res) => {
    try {
        const { text } = req.body;
        if (!text || !text.trim()) {
            return res.status(400).json({ message: 'Falta el texto del saludo' });
        }
        const setAt = new Date();
        const doc = await Greeting.findByIdAndUpdate(
            'greeting',
            { text: text.trim(), setAt },
            { upsert: true, new: true }
        );
        return res.json({ text: doc.text, setAt: doc.setAt });
    } catch (error) {
        console.error('set greeting error:', error);
        return res.status(500).json({ message: 'Error al guardar el saludo' });
    }
};

const clear = async (req, res) => {
    try {
        await Greeting.findByIdAndUpdate(
            'greeting',
            { text: null, setAt: null },
            { upsert: true }
        );
        return res.json({ ok: true });
    } catch (error) {
        console.error('clear greeting error:', error);
        return res.status(500).json({ message: 'Error al borrar el saludo' });
    }
};

module.exports = { get, set, clear };
