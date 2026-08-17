const { Schema, model } = require('mongoose');

const contentSchema = new Schema(
    {
        type: { type: String, enum: ['carta', 'mensaje', 'video', 'foto'], required: true },
        fromId: { type: String, enum: ['sebastian', 'manuela'], required: true },
        toId: { type: String, enum: ['sebastian', 'manuela'], required: true },
        text: { type: String },
        caption: { type: String },
        imageUri: { type: String },
        videoUri: { type: String },
        unlockAt: { type: Date, default: null },
        favoritedBy: [{ type: String, enum: ['sebastian', 'manuela'] }],
        reactions: {
            sebastian: { type: String, default: null },
            manuela: { type: String, default: null },
        },
    },
    { timestamps: { createdAt: true, updatedAt: false } }
);

module.exports = model('Content', contentSchema);
