const { Schema, model } = require('mongoose');

const dailyQuestionSchema = new Schema(
    {
        _id: { type: String }, // "YYYY-MM-DD"
        text: { type: String, required: true },
        source: { type: String, enum: ['ai', 'fallback'], default: 'fallback' },
    },
    { _id: false, timestamps: true }
);

module.exports = model('DailyQuestion', dailyQuestionSchema);
