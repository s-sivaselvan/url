const express = require('express');
const { getPublicStats } = require('../controllers/publicStatsController');

const router = express.Router();

router.get('/:shortCode', getPublicStats);

module.exports = router;
