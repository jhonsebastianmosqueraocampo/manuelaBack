const { Schema, model } = require('mongoose');

const profileSchema = new Schema(
    {
        _id: { type: String, enum: ['sebastian', 'manuela'] },
        name: { type: String, required: true },
        pinHash: { type: String, required: true },
        avatarUrl: { type: String, default: null },
    },
    { _id: false, timestamps: true }
);

module.exports = model('Profile', profileSchema);
