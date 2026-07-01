const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const messageController = require('../controllers/messageController');

// Validation rules
const messageValidation = [
  body('conversationId').isMongoId()
    .withMessage('Invalid conversation ID'),
  body('content').trim().isLength({ min: 1, max: 4096 })
    .withMessage('Message content must be between 1 and 4096 characters'),
  body('useAI').optional().isBoolean()
    .withMessage('useAI must be a boolean')
];

// Routes
router.post('/', messageValidation, messageController.sendMessage);
router.get('/:id', messageController.getMessageById);
router.put('/:id/read', messageController.markMessageAsRead);
router.delete('/:id', messageController.deleteMessage);

module.exports = router;