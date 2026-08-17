const { Router } = require('express');
const {
    create,
    list,
    stats,
    memory,
    toggleFavorite,
    setReaction,
} = require('../controller/content');
const { requireAuth } = require('../middleware/auth');
const { upload, attachCloudinaryUrl } = require('../middleware/upload');

const router = Router();

router.use(requireAuth);
router.get('/stats', stats);
router.get('/memory', memory);
router.get('/', list);
router.post('/', upload.single('media'), attachCloudinaryUrl, create);
router.patch('/:id/favorite', toggleFavorite);
router.patch('/:id/reaction', setReaction);

module.exports = router;
