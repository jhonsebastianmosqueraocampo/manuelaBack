const { Schema, model } = require('mongoose');

const loveReasonSchema = new Schema(
    {
        text: { type: String, required: true },
        authorId: { type: String, enum: ['sebastian', 'manuela'], required: true },
    },
    { timestamps: { createdAt: true, updatedAt: false } }
);

module.exports = model('LoveReason', loveReasonSchema);
