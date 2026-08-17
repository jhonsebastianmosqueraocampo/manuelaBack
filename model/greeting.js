const { Schema, model } = require('mongoose');

const greetingSchema = new Schema(
    {
        _id: { type: String, default: 'greeting' },
        text: { type: String, default: null },
        setAt: { type: Date, default: null },
    },
    { _id: false, timestamps: true }
);

module.exports = model('Greeting', greetingSchema);
