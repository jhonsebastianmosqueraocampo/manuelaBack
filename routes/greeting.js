const { Router } = require('express');
const { get, set, clear } = require('../controller/greeting');
const { requireAuth } = require('../middleware/auth');

const router = Router();

router.use(requireAuth);
router.get('/', get);
router.put('/', set);
router.delete('/', clear);

module.exports = router;
