const express = require('express');
const router = express.Router();
const { runTrendAgent } = require('../controllers/agentController');
const protect = require('../middleware/auth');

router.post('/run', protect, runTrendAgent);

module.exports = router;
