const express = require('express');
const router = express.Router();
const { register, login, getProfile, updateProfile, toggleSavedChannel } = require('../controllers/authController');
const protect = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.post('/channels/toggle', protect, toggleSavedChannel);

module.exports = router;
