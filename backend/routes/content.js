const express = require('express');
const router = express.Router();
const { generateContent, getNiches } = require('../controllers/contentController');
const protect = require('../middleware/auth');

router.post('/generate', protect, generateContent);
router.get('/niches', getNiches);

module.exports = router;
