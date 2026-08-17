const { Router } = require('express');
const { get, submit } = require('../controller/dailyAnswer');
const { requireAuth } = require('../middleware/auth');

const router = Router();

router.use(requireAuth);
router.get('/', get);
router.post('/', submit);

module.exports = router;
