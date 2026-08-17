const { Router } = require('express');
const { list, create } = require('../controller/loveReason');
const { requireAuth } = require('../middleware/auth');

const router = Router();

router.use(requireAuth);
router.get('/', list);
router.post('/', create);

module.exports = router;
