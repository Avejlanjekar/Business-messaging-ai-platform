const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const whatsappController = require('../controllers/whatsappController');

// Validation rules
const sendMessageValidation = [
  body('to').trim().matches(/^\+?[1-9]\d{1,14}$/)
    .withMessage('Please enter a valid phone number with country code'),
  body('message').optional().trim().isLength({ min: 1 })
    .withMessage('Message is required if not using template'),
  body('templateName').optional().isString()
    .withMessage('Template name must be a string')
];

// Routes
router.post('/send', sendMessageValidation, whatsappController.sendWhatsAppMessage);
router.get('/status', whatsappController.getWhatsAppStatus);
router.get('/webhook/verify', whatsappController.verifyWebhook);
router.post('/webhook', whatsappController.handleWebhook);
router.get('/phone-numbers', whatsappController.getPhoneNumbers);

module.exports = router;