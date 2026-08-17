const { Schema, model } = require('mongoose');

const dailyAnswerSchema = new Schema(
    {
        date: { type: String, required: true }, // "YYYY-MM-DD"
        profileId: { type: String, enum: ['sebastian', 'manuela'], required: true },
        text: { type: String, required: true },
    },
    { timestamps: true }
);

dailyAnswerSchema.index({ date: 1, profileId: 1 }, { unique: true });

module.exports = model('DailyAnswer', dailyAnswerSchema);
