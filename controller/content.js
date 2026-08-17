const Content = require('../model/content');
const Notification = require('../model/notification');
const { getMediaUrl } = require('../middleware/upload');

const CONTENT_TYPES = ['carta', 'mensaje', 'video', 'foto'];
const MEDIA_TYPES = ['carta', 'foto', 'video'];
const PROFILE_IDS = ['sebastian', 'manuela'];

function isLocked(doc, viewerId) {
    return !!doc.unlockAt && doc.unlockAt.getTime() > Date.now() && doc.fromId !== viewerId;
}

function serialize(doc, viewerId) {
    const base = {
        id: doc._id,
        type: doc.type,
        fromId: doc.fromId,
        toId: doc.toId,
        createdAt: doc.createdAt,
        unlockAt: doc.unlockAt || undefined,
    };

    if (isLocked(doc, viewerId)) {
        return { ...base, locked: true };
    }

    return {
        ...base,
        text: doc.text || undefined,
        caption: doc.caption || undefined,
        imageUri: doc.imageUri || undefined,
        videoUri: doc.videoUri || undefined,
        favorited: (doc.favoritedBy || []).includes(viewerId),
        reactions: {
            sebastian: doc.reactions?.sebastian || undefined,
            manuela: doc.reactions?.manuela || undefined,
        },
    };
}

const create = async (req, res) => {
    try {
        const { type, toId, text, caption, unlockAt } = req.body;
        const fromId = req.profileId;

        if (!CONTENT_TYPES.includes(type)) {
            return res.status(400).json({ message: 'Tipo de contenido inválido' });
        }
        if (!PROFILE_IDS.includes(toId)) {
            return res.status(400).json({ message: 'Destinatario inválido' });
        }
        if (type === 'mensaje' && !text) {
            return res.status(400).json({ message: 'El mensaje necesita texto' });
        }
        if (MEDIA_TYPES.includes(type) && !req.file) {
            return res.status(400).json({ message: 'Este tipo de contenido necesita un archivo' });
        }

        const doc = { type, fromId, toId, text, caption, unlockAt: unlockAt || null };
        if (req.file) {
            const url = getMediaUrl(req.file);
            if (type === 'video') doc.videoUri = url;
            else doc.imageUri = url;
        }

        const content = await Content.create(doc);

        if (toId !== fromId) {
            const scheduled = content.unlockAt && content.unlockAt.getTime() > Date.now();
            await Notification.create({
                toId,
                fromId,
                type,
                itemId: content._id,
                note: scheduled
                    ? `te tiene preparada una sorpresa para el ${content.unlockAt.toLocaleString('es-CO')}`
                    : undefined,
            });
        }

        return res.status(201).json(serialize(content, fromId));
    } catch (error) {
        console.error('create content error:', error);
        return res.status(500).json({ message: 'Error al guardar el contenido' });
    }
};

const list = async (req, res) => {
    try {
        const viewerId = req.profileId;
        const { type } = req.query;
        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
        const sortDir = req.query.sort === 'asc' ? 1 : -1;

        if (!CONTENT_TYPES.includes(type)) {
            return res.status(400).json({ message: 'Tipo inválido' });
        }

        const filter = { type, $or: [{ toId: viewerId }, { fromId: viewerId }] };

        const [items, total] = await Promise.all([
            Content.find(filter)
                .sort({ createdAt: sortDir })
                .skip((page - 1) * limit)
                .limit(limit),
            Content.countDocuments(filter),
        ]);

        return res.json({
            items: items.map((doc) => serialize(doc, viewerId)),
            page,
            totalPages: Math.max(1, Math.ceil(total / limit)),
            total,
        });
    } catch (error) {
        console.error('list content error:', error);
        return res.status(500).json({ message: 'Error al obtener el contenido' });
    }
};

const stats = async (req, res) => {
    try {
        const viewerId = req.profileId;
        const baseFilter = { $or: [{ toId: viewerId }, { fromId: viewerId }] };

        const counts = await Content.aggregate([
            { $match: baseFilter },
            { $group: { _id: '$type', count: { $sum: 1 } } },
        ]);

        const result = { carta: 0, mensaje: 0, video: 0, foto: 0 };
        counts.forEach((c) => {
            result[c._id] = c.count;
        });

        return res.json(result);
    } catch (error) {
        console.error('stats error:', error);
        return res.status(500).json({ message: 'Error al obtener las estadísticas' });
    }
};

const memory = async (req, res) => {
    try {
        const viewerId = req.profileId;
        const twoDaysAgo = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
        const seed = parseInt(req.query.seed, 10) || 0;

        const filter = {
            $or: [{ toId: viewerId }, { fromId: viewerId }],
            createdAt: { $lte: twoDaysAgo },
            $and: [
                {
                    $or: [
                        { unlockAt: null },
                        { unlockAt: { $lte: new Date() } },
                        { fromId: viewerId },
                    ],
                },
            ],
        };

        const total = await Content.countDocuments(filter);
        if (total === 0) {
            return res.json(null);
        }

        const index = ((seed % total) + total) % total;
        const [doc] = await Content.find(filter).sort({ _id: 1 }).skip(index).limit(1);

        return res.json(serialize(doc, viewerId));
    } catch (error) {
        console.error('memory error:', error);
        return res.status(500).json({ message: 'Error al obtener el recuerdo del día' });
    }
};

const toggleFavorite = async (req, res) => {
    try {
        const viewerId = req.profileId;
        const doc = await Content.findById(req.params.id);
        if (!doc) {
            return res.status(404).json({ message: 'Contenido no encontrado' });
        }

        const idx = doc.favoritedBy.indexOf(viewerId);
        if (idx >= 0) doc.favoritedBy.splice(idx, 1);
        else doc.favoritedBy.push(viewerId);

        await doc.save();
        return res.json(serialize(doc, viewerId));
    } catch (error) {
        console.error('toggleFavorite error:', error);
        return res.status(500).json({ message: 'Error al marcar como favorito' });
    }
};

const setReaction = async (req, res) => {
    try {
        const viewerId = req.profileId;
        const { emoji } = req.body;
        const doc = await Content.findById(req.params.id);
        if (!doc) {
            return res.status(404).json({ message: 'Contenido no encontrado' });
        }

        if (!doc.reactions) doc.reactions = {};
        doc.reactions[viewerId] = emoji || null;
        doc.markModified('reactions');

        await doc.save();
        return res.json(serialize(doc, viewerId));
    } catch (error) {
        console.error('setReaction error:', error);
        return res.status(500).json({ message: 'Error al guardar la reacción' });
    }
};

module.exports = { create, list, stats, memory, toggleFavorite, setReaction };
