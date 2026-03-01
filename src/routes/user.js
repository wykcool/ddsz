const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { protect, adminOnly } = require('../middleware/auth');

// Protected routes
router.get('/progress', protect, userController.getProgress);
router.get('/test-stats', protect, userController.getTestStats);
router.post('/reset', protect, userController.resetUserData);

// Admin routes
router.get('/all', protect, adminOnly, userController.getAllUsers);
router.get('/:id', protect, adminOnly, userController.getUserById);
router.put('/:id', protect, adminOnly, userController.updateUser);
router.delete('/:id', protect, adminOnly, userController.deleteUser);

module.exports = router;
