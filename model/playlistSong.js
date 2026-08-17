const { Schema, model } = require('mongoose');

const playlistSongSchema = new Schema(
    {
        title: { type: String, required: true },
        artist: { type: String },
        url: { type: String },
        addedBy: { type: String, enum: ['sebastian', 'manuela'], required: true },
    },
    { timestamps: { createdAt: true, updatedAt: false } }
);

module.exports = model('PlaylistSong', playlistSongSchema);
