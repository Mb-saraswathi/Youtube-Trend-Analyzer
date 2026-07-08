const express = require('express');
const { saveReport, getHistory } = require('../controllers/reportController');
const protect = require('../middleware/auth');

const router = express.Router();

// Protect all report routes
router.use(protect);

router.post('/', saveReport);
router.get('/', getHistory);

module.exports = router;
