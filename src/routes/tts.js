const express = require('express');
const router = express.Router();
const ttsController = require('../controllers/ttsController');
const { protect, adminOnly } = require('../middleware/auth');
const { ttsConfigValidation } = require('../middleware/validator');

// Protected routes
router.post('/speak', protect, ttsController.speak);

// Admin routes
router.get('/config', protect, adminOnly, ttsController.getConfig);
router.post('/config', protect, adminOnly, ttsConfigValidation, ttsController.updateConfig);
router.post('/test', protect, ttsController.testConnection);

module.exports = router;
