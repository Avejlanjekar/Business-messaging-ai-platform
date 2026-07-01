const Message = require('../models/Message');
const Conversation = require('../models/Conversation');
const Contact = require('../models/Contact');
const whatsappService = require('../services/whatsappService');
const aiService = require('../services/aiService');
const { validationResult } = require('express-validator');

// @desc    Send message
// @route   POST /api/messages
// @access  Public
exports.sendMessage = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }
    
    const { conversationId, content, useAI = false } = req.body;
    
    // Get conversation
    const conversation = await Conversation.findById(conversationId)
      .populate('contactId');
    
    if (!conversation) {
      return res.status(404).json({
        success: false,
        error: 'Conversation not found'
      });
    }
    
    let finalContent = content;
    let isAIGenerated = false;
    let aiPrompt = null;
    
    // Generate AI response if requested
    if (useAI) {
      const aiResponse = await aiService.generateResponse(content);
      if (aiResponse) {
        finalContent = aiResponse;
        isAIGenerated = true;
        aiPrompt = content;
      }
    }
    
    // Send via WhatsApp
    const whatsappResponse = await whatsappService.sendMessage(
      conversation.contactId.phoneNumber,
      finalContent
    );
    
    // Save message to database
    const message = new Message({
      conversationId,
      sender: process.env.WHATSAPP_PHONE_NUMBER_ID,
      receiver: conversation.contactId.phoneNumber,
      content: finalContent,
      type: isAIGenerated ? 'ai-generated' : 'outgoing',
      whatsappMessageId: whatsappResponse?.messages?.[0]?.id,
      status: 'sent',
      isAIGenerated,
      aiPrompt,
      aiProvider: isAIGenerated ? 'openai' : null
    });
    
    await message.save();
    
    // Update conversation
    await conversation.updateLastMessage(finalContent);
    
    res.status(201).json({
      success: true,
      data: message,
      message: 'Message sent successfully'
    });
  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to send message',
      message: error.message
    });
  }
};

// @desc    Get message by ID
// @route   GET /api/messages/:id
// @access  Public
exports.getMessageById = async (req, res) => {
  try {
    const message = await Message.findById(req.params.id)
      .populate('conversationId', 'contactId status');
    
    if (!message) {
      return res.status(404).json({
        success: false,
        error: 'Message not found'
      });
    }
    
    res.json({
      success: true,
      data: message
    });
  } catch (error) {
    console.error('Error fetching message:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch message',
      message: error.message
    });
  }
};

// @desc    Mark message as read
// @route   PUT /api/messages/:id/read
// @access  Public
exports.markMessageAsRead = async (req, res) => {
  try {
    const message = await Message.findById(req.params.id);
    if (!message) {
      return res.status(404).json({
        success: false,
        error: 'Message not found'
      });
    }
    
    await message.markAsRead();
    
    res.json({
      success: true,
      data: message,
      message: 'Message marked as read'
    });
  } catch (error) {
    console.error('Error marking message as read:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to mark message as read',
      message: error.message
    });
  }
};

// @desc    Delete message
// @route   DELETE /api/messages/:id
// @access  Public
exports.deleteMessage = async (req, res) => {
  try {
    const message = await Message.findById(req.params.id);
    if (!message) {
      return res.status(404).json({
        success: false,
        error: 'Message not found'
      });
    }
    
    await message.deleteOne();
    
    res.json({
      success: true,
      message: 'Message deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting message:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete message',
      message: error.message
    });
  }
};