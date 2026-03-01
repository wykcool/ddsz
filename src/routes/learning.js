const express = require('express');
const router = express.Router();
const learningController = require('../controllers/learningController');
const { protect } = require('../middleware/auth');
const { learningRecordValidation } = require('../middleware/validator');

// Protected routes
router.post('/record', protect, learningRecordValidation, learningController.recordResult);
router.post('/learn/:charId', protect, learningController.markAsLearned);
router.post('/unlock-level', protect, learningController.unlockLevel);
router.post('/unlock-level-only', protect, learningController.unlockLevelOnly);
router.get('/level-status/:level?', protect, learningController.checkLevelStatus);
router.get('/learned', protect, learningController.getLearnedCharacters);
router.get('/history', protect, learningController.getHistory);

// Learning progress routes
router.get('/continue/:level?', protect, learningController.continueLearning);
router.post('/mark-progress/:charId', protect, learningController.markProgress);
router.post('/record-time', protect, learningController.recordLearningTime);
router.get('/unknown-chars/:level?', protect, learningController.getUnknownChars);
router.post('/review-unknown', protect, learningController.reviewUnknownChars);
router.delete('/reset-unknown/:level?', protect, learningController.resetUnknownChars);

// Test eligibility and generation routes
router.get('/test-eligible/:level?', protect, learningController.checkTestEligibility);
router.get('/test-questions/:level?', protect, learningController.generateTestQuestions);
router.post('/submit-test', protect, learningController.submitTest);

module.exports = router;
