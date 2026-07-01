const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const aiController = require('../controllers/aiController');

// Validation rules
const aiSettingsValidation = [
  body('name').optional().isString()
    .withMessage('Name must be a string'),
  body('provider').optional().isIn(['openai', 'claude', 'gemini'])
    .withMessage('Provider must be openai, claude, or gemini'),
  body('model').optional().isString()
    .withMessage('Model must be a string'),
  body('temperature').optional().isFloat({ min: 0, max: 2 })
    .withMessage('Temperature must be between 0 and 2'),
  body('maxTokens').optional().isInt({ min: 50, max: 2000 })
    .withMessage('Max tokens must be between 50 and 2000')
];

const generateValidation = [
  body('message').trim().isLength({ min: 1 })
    .withMessage('Message is required'),
  body('conversationId').optional().isMongoId()
    .withMessage('Invalid conversation ID')
];

// Routes
router.get('/settings', aiController.getAISettings);
router.put('/settings', aiSettingsValidation, aiController.updateAISettings);
router.post('/generate', generateValidation, aiController.generateAIResponse);
router.get('/test', aiController.testAIConnection);

module.exports = router;