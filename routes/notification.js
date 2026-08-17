const { Router } = require('express');
const {
    list,
    unreadCount,
    markRead,
    markAllRead,
    ping,
} = require('../controller/notification');
const { requireAuth } = require('../middleware/auth');

const router = Router();

router.use(requireAuth);
router.get('/', list);
router.get('/unread-count', unreadCount);
router.patch('/read-all', markAllRead);
router.patch('/:id/read', markRead);
router.post('/ping', ping);

module.exports = router;
