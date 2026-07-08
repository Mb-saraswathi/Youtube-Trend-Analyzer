const express = require('express');
const router = express.Router();
const { analyzeVideo, getTrending } = require('../controllers/youtubeController');
const protect = require('../middleware/auth');

router.post('/analyze', protect, analyzeVideo);
router.get('/trending', getTrending);

module.exports = router;
