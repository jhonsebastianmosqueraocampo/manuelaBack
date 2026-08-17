const { Schema, model } = require('mongoose');

const notificationSchema = new Schema(
    {
        toId: { type: String, enum: ['sebastian', 'manuela'], required: true },
        fromId: { type: String, enum: ['sebastian', 'manuela'], required: true },
        type: {
            type: String,
            enum: ['carta', 'mensaje', 'video', 'foto', 'ping'],
            required: true,
        },
        itemId: { type: Schema.Types.ObjectId, ref: 'Content', default: null },
        read: { type: Boolean, default: false },
        note: { type: String },
    },
    { timestamps: { createdAt: true, updatedAt: false } }
);

module.exports = model('Notification', notificationSchema);
