const { Router } = require('express');
const { get, set } = require('../controller/nextVisit');
const { requireAuth } = require('../middleware/auth');

const router = Router();

router.use(requireAuth);
router.get('/', get);
router.put('/', set);

module.exports = router;
