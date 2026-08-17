const { Schema, model } = require('mongoose');

const nextVisitSchema = new Schema(
    {
        _id: { type: String, default: 'next-visit' },
        date: { type: Date, default: null },
    },
    { _id: false, timestamps: true }
);

module.exports = model('NextVisit', nextVisitSchema);
