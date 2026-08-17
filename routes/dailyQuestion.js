const { Router } = require('express');
const { get } = require('../controller/dailyQuestion');
const { requireAuth } = require('../middleware/auth');

const router = Router();

router.use(requireAuth);
router.get('/', get);

module.exports = router;
