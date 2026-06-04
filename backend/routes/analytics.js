const express = require('express');
const { getUrlAnalytics } = require('../controllers/analyticsController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/:urlId', protect, getUrlAnalytics);

module.exports = router;
