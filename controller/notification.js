const Notification = require('../model/notification');

const list = async (req, res) => {
    try {
        const items = await Notification.find({ toId: req.profileId }).sort({ createdAt: -1 });
        return res.json(items);
    } catch (error) {
        console.error('list notifications error:', error);
        return res.status(500).json({ message: 'Error al obtener notificaciones' });
    }
};

const unreadCount = async (req, res) => {
    try {
        const count = await Notification.countDocuments({ toId: req.profileId, read: false });
        return res.json({ count });
    } catch (error) {
        console.error('unreadCount error:', error);
        return res.status(500).json({ message: 'Error al contar notificaciones' });
    }
};

const markRead = async (req, res) => {
    try {
        const notif = await Notification.findOneAndUpdate(
            { _id: req.params.id, toId: req.profileId },
            { read: true },
            { new: true }
        );
        if (!notif) {
            return res.status(404).json({ message: 'Notificación no encontrada' });
        }
        return res.json(notif);
    } catch (error) {
        console.error('markRead error:', error);
        return res.status(500).json({ message: 'Error al marcar como leída' });
    }
};

const markAllRead = async (req, res) => {
    try {
        await Notification.updateMany({ toId: req.profileId, read: false }, { read: true });
        return res.json({ ok: true });
    } catch (error) {
        console.error('markAllRead error:', error);
        return res.status(500).json({ message: 'Error al marcar todas como leídas' });
    }
};

const ping = async (req, res) => {
    try {
        const fromId = req.profileId;
        const toId = fromId === 'sebastian' ? 'manuela' : 'sebastian';
        const notif = await Notification.create({ toId, fromId, type: 'ping' });
        return res.status(201).json(notif);
    } catch (error) {
        console.error('ping error:', error);
        return res.status(500).json({ message: 'Error al enviar el ping' });
    }
};

module.exports = { list, unreadCount, markRead, markAllRead, ping };
