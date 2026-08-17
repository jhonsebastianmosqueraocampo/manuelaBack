const DailyQuestion = require('../model/dailyQuestion');
const openai = require('../config/openai');

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const FALLBACK_QUESTIONS = [
    '¿Cuál fue tu momento favorito de esta semana?',
    'Si pudiéramos teletransportarnos a cualquier lugar ahora mismo, ¿a cuál irías?',
    '¿Qué canción te ha hecho pensar en mí últimamente?',
    'Del 1 al 10, ¿qué tan bien dormiste anoche?',
    '¿Qué comida se te antoja ahora mismo?',
    '¿Cuál ha sido tu mejor recuerdo juntos hasta ahora?',
    'Si tuviéramos el día libre mañana, ¿qué harías conmigo?',
    '¿Qué es algo pequeño que hice que te alegró el día?',
    '¿Qué palabra describe cómo te sientes hoy?',
    '¿Cuál es un sueño que no me has contado todavía?',
    '¿Qué extrañas más cuando no estamos juntos?',
    'Si fueras un personaje de película hoy, ¿cuál serías?',
    '¿Qué te gustaría que hiciéramos la próxima vez que nos veamos?',
    '¿Cuál fue la última vez que te reíste hasta llorar?',
    '¿Qué es algo que admiras de mí?',
];

function fallbackFor(date) {
    const seed = parseInt(date.replace(/-/g, ''), 10) || 0;
    const index = ((seed % FALLBACK_QUESTIONS.length) + FALLBACK_QUESTIONS.length) % FALLBACK_QUESTIONS.length;
    return FALLBACK_QUESTIONS[index];
}

async function generateWithAI() {
    if (!openai) return null;
    try {
        const categories = [
            'un recuerdo compartido',
            'comida o algo que les gusta comer',
            'un sueño o meta a futuro',
            'música o una canción',
            'un gusto o manía personal',
            'un viaje o lugar que quieren conocer',
            'una película o serie',
            'la niñez de cada uno',
            'algo cotidiano de su día a día',
            'una fantasía o plan para una cita',
            'algo que admiran del otro',
            'una anécdota graciosa',
        ];
        const category = categories[Math.floor(Math.random() * categories.length)];
        const completion = await openai.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [
                {
                    role: 'system',
                    content:
                        'Escribes una única pregunta corta, cálida y personal en español para que una pareja la responda cada uno por separado y luego compare respuestas. Debe ser ligera, tierna o divertida, nunca dramática ni incómoda, sin doble sentido. Evita repetir siempre la misma idea de "recuerdo favorito juntos"; varía el enfoque según el tema sugerido. Máximo 15 palabras. Responde SOLO con la pregunta, sin comillas, sin numeración, sin explicaciones.',
                },
                {
                    role: 'user',
                    content: `Dame la pregunta de hoy. Enfócala en este tema: ${category}.`,
                },
            ],
            max_tokens: 60,
            temperature: 1.1,
        });
        const text = completion.choices?.[0]?.message?.content?.trim();
        return text || null;
    } catch (error) {
        console.error('openai dailyQuestion error:', error.message);
        return null;
    }
}

const get = async (req, res) => {
    try {
        const { date } = req.query;
        if (!date || !DATE_RE.test(date)) {
            return res.status(400).json({ message: 'Falta la fecha (YYYY-MM-DD)' });
        }

        const existing = await DailyQuestion.findById(date);
        if (existing) {
            return res.json({ text: existing.text, source: existing.source });
        }

        const aiText = await generateWithAI();
        const text = aiText || fallbackFor(date);
        const source = aiText ? 'ai' : 'fallback';

        const doc = await DailyQuestion.findByIdAndUpdate(
            date,
            { text, source },
            { upsert: true, new: true }
        );

        return res.json({ text: doc.text, source: doc.source });
    } catch (error) {
        console.error('get dailyQuestion error:', error);
        return res.status(500).json({ message: 'Error al obtener la pregunta del día' });
    }
};

module.exports = { get };
