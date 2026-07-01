const whatsappService = require('../services/whatsappService');
const { validationResult } = require('express-validator');

exports.sendWhatsAppMessage = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }
    
    const { to, message, templateName, templateParams } = req.body;
    
    if (!to) {
      return res.status(400).json({
        success: false,
        error: 'Phone number (to) is required'
      });
    }
    
    let response;
    
    if (templateName) {
      response = await whatsappService.sendTemplateMessage(
        to,
        templateName,
        templateParams
      );
    } else {
      if (!message) {
        return res.status(400).json({
          success: false,
          error: 'Message content is required'
        });
      }
      response = await whatsappService.sendMessage(to, message);
    }
    
    res.json({
      success: true,
      data: response,
      message: 'Message sent successfully'
    });
  } catch (error) {
    console.error('Error sending WhatsApp message:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to send WhatsApp message',
      message: error.message
    });
  }
};

exports.getWhatsAppStatus = async (req, res) => {
  try {
    const status = await whatsappService.getStatus();
    
    res.json({
      success: true,
      data: status,
      message: status.connected ? 'WhatsApp is connected' : 'WhatsApp is not connected'
    });
  } catch (error) {
    console.error('Error getting WhatsApp status:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get WhatsApp status',
      message: error.message
    });
  }
};

exports.verifyWebhook = async (req, res) => {
  try {
    const { 'hub.mode': mode, 'hub.verify_token': token, 'hub.challenge': challenge } = req.query;
    
    if (mode === 'subscribe' && token === process.env.WHATSAPP_VERIFY_TOKEN) {
      res.status(200).send(challenge);
    } else {
      res.sendStatus(403);
    }
  } catch (error) {
    console.error('Webhook verification error:', error);
    res.sendStatus(500);
  }
};

exports.handleWebhook = async (req, res) => {
  try {
    const { entry } = req.body;
    
    if (!entry || !Array.isArray(entry)) {
      return res.status(200).send('OK');
    }
    
    for (const entryItem of entry) {
      await whatsappService.processWebhookEntry(entryItem);
    }
    
    res.status(200).send('OK');
  } catch (error) {
    console.error('Webhook processing error:', error);
    res.status(500).send('Error');
  }
};

exports.getPhoneNumbers = async (req, res) => {
  try {
    const response = await whatsappService.getPhoneNumbers();
    
    res.json({
      success: true,
      data: response
    });
  } catch (error) {
    console.error('Error fetching phone numbers:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch phone numbers',
      message: error.message
    });
  }
};