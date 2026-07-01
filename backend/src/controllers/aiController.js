const AISetting = require('../models/AISetting');
const Message = require('../models/Message');
const Conversation = require('../models/Conversation');
const aiService = require('../services/aiService');
const { validationResult } = require('express-validator');

// @desc    Get AI settings
// @route   GET /api/ai/settings
// @access  Public
exports.getAISettings = async (req, res) => {
  try {
    let settings = await AISetting.findOne({ isActive: true });
    
    if (!settings) {
      // Create default settings
      settings = new AISetting({
        name: 'Default AI Setting',
        isActive: true,
        isDefault: true
      });
      await settings.save();
    }
    
    res.json({
      success: true,
      data: settings
    });
  } catch (error) {
    console.error('Error fetching AI settings:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch AI settings',
      message: error.message
    });
  }
};

// @desc    Update AI settings
// @route   PUT /api/ai/settings
// @access  Public
exports.updateAISettings = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }
    
    const {
      name,
      provider,
      model,
      systemPrompt,
      temperature,
      maxTokens,
      topP,
      frequencyPenalty,
      presencePenalty,
      isActive,
      isDefault
    } = req.body;
    
    let settings = await AISetting.findOne({ isActive: true });
    
    if (!settings) {
      settings = new AISetting();
    }
    
    // Update fields
    if (name !== undefined) settings.name = name;
    if (provider !== undefined) settings.provider = provider;
    if (model !== undefined) settings.model = model;
    if (systemPrompt !== undefined) settings.systemPrompt = systemPrompt;
    if (temperature !== undefined) settings.temperature = temperature;
    if (maxTokens !== undefined) settings.maxTokens = maxTokens;
    if (topP !== undefined) settings.topP = topP;
    if (frequencyPenalty !== undefined) settings.frequencyPenalty = frequencyPenalty;
    if (presencePenalty !== undefined) settings.presencePenalty = presencePenalty;
    if (isActive !== undefined) settings.isActive = isActive;
    if (isDefault !== undefined) settings.isDefault = isDefault;
    
    await settings.save();
    
    res.json({
      success: true,
      data: settings,
      message: 'AI settings updated successfully'
    });
  } catch (error) {
    console.error('Error updating AI settings:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update AI settings',
      message: error.message
    });
  }
};

// @desc    Generate AI response
// @route   POST /api/ai/generate
// @access  Public
exports.generateAIResponse = async (req, res) => {
  try {
    const { message, conversationId, context } = req.body;
    
    if (!message) {
      return res.status(400).json({
        success: false,
        error: 'Message is required'
      });
    }
    
    // Get conversation context if provided
    let conversationContext = null;
    let conversation = null;
    let contact = null;
    
    if (conversationId) {
      conversation = await Conversation.findById(conversationId)
        .populate('contactId');
      
      if (conversation) {
        contact = conversation.contactId;
        
        const recentMessages = await Message.find({
          conversationId
        })
        .sort({ timestamp: -1 })
        .limit(5)
        .sort({ timestamp: 1 });
        
        conversationContext = {
          contact: contact,
          recentMessages
        };
      }
    }
    
    // Generate AI response
    const response = await aiService.generateResponse(message, conversationContext);
    
    // Save AI message if conversationId and contact exist
    if (conversationId && response && conversation && contact) {
      // ✅ FIX: Ensure all required fields are present
      const aiMessage = new Message({
        conversationId: conversationId,
        sender: process.env.WHATSAPP_PHONE_NUMBER_ID || 'system',
        receiver: contact.phoneNumber, // ✅ Make sure receiver is set
        content: response,
        type: 'ai-generated',
        isAIGenerated: true,
        aiPrompt: message,
        aiProvider: 'openai',
        status: 'sent', // ✅ Add status
        timestamp: new Date() // ✅ Add timestamp
      });
      
      await aiMessage.save();
      
      // Update conversation with last message
      conversation.lastMessage = response;
      conversation.lastMessageTime = new Date();
      await conversation.save();
    }
    
    res.json({
      success: true,
      data: {
        response,
        originalMessage: message,
        conversationId
      }
    });
  } catch (error) {
    console.error('Error generating AI response:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate AI response',
      message: error.message
    });
  }
};

// @desc    Test AI connection
// @route   GET /api/ai/test
// @access  Public
exports.testAIConnection = async (req, res) => {
  try {
    const settings = await AISetting.findOne({ isActive: true });
    if (!settings) {
      return res.status(400).json({
        success: false,
        error: 'No active AI settings found'
      });
    }
    
    const testResponse = await aiService.generateResponse('Hello, this is a test message.');
    
    res.json({
      success: true,
      data: {
        connected: true,
        provider: settings.provider,
        model: settings.model,
        testResponse
      }
    });
  } catch (error) {
    console.error('Error testing AI connection:', error);
    res.status(500).json({
      success: false,
      error: 'AI connection test failed',
      message: error.message
    });
  }
};