const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const conversationController = require('../controllers/conversationController');

// Validation rules
const conversationValidation = [
  body('contactId').isMongoId()
    .withMessage('Invalid contact ID'),
  body('whatsappId').optional().isString()
    .withMessage('WhatsApp ID must be a string')
];

// Routes
router.get('/', conversationController.getAllConversations);
router.get('/:id', conversationController.getConversationById);
router.get('/:id/messages', conversationController.getConversationMessages);
router.post('/', conversationValidation, conversationController.createConversation);
router.put('/:id', conversationController.updateConversation);
router.put('/:id/archive', conversationController.archiveConversation);
router.put('/:id/ai-toggle', conversationController.toggleAIAutoReply);

module.exports = router;