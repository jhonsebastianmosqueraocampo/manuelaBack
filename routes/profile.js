const { Router } = require('express');
const { listPublic, updateAvatar } = require('../controller/profile');
const { requireAuth } = require('../middleware/auth');
const { upload, attachCloudinaryUrl } = require('../middleware/upload');

const router = Router();

router.get('/', listPublic);
router.put('/me/avatar', requireAuth, upload.single('avatar'), attachCloudinaryUrl, updateAvatar);

module.exports = router;
