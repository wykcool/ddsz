const express = require('express');
const router = express.Router();
const characterController = require('../controllers/characterController');
const { protect, adminOnly } = require('../middleware/auth');
const { characterValidation } = require('../middleware/validator');

// Protected routes
router.get('/random', protect, characterController.getRandomCharacter);
router.get('/search', protect, characterController.searchCharacters);
router.get('/level/:level', protect, characterController.getCharactersByLevel);
router.get('/sequence/:level', protect, characterController.getCharactersBySequence);
router.get('/total-count', protect, characterController.getTotalCharactersCount);
router.get('/:id', protect, characterController.getCharacterById);

// Admin routes
router.get('/admin/all', protect, adminOnly, characterController.getAllCharacters);
router.post('/', protect, adminOnly, characterValidation, characterController.createCharacter);
router.post('/batch', protect, adminOnly, characterController.batchCreateCharacters);
router.put('/:id', protect, adminOnly, characterController.updateCharacter);
router.post('/:id/generate-image', protect, adminOnly, characterController.generateCharacterImage);
router.delete('/:id', protect, adminOnly, characterController.deleteCharacter);

module.exports = router;
