const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const Contact = require('../models/Contact');

// @desc    Get all conversations
// @route   GET /api/conversations
// @access  Public
exports.getAllConversations = async (req, res) => {
  try {
    const { status, contactId, page = 1, limit = 20 } = req.query;
    
    let query = {};
    
    // ✅ Add support for filtering by contactId
    if (contactId) {
      query.contactId = contactId;
    }
    
    if (status) {
      query.status = status;
    }
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [conversations, total] = await Promise.all([
      Conversation.find(query)
        .populate('contactId', 'name phoneNumber email profilePicture')
        .skip(skip)
        .limit(parseInt(limit))
        .sort({ lastMessageTime: -1 }),
      Conversation.countDocuments(query)
    ]);
    
    console.log('📊 Conversations found:', conversations.length);
    console.log('📊 Query filter:', query);
    
    res.json({
      success: true,
      data: conversations || [],
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: total || 0,
        pages: Math.ceil((total || 0) / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error fetching conversations:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch conversations',
      message: error.message,
      data: []
    });
  }
};


// @desc    Get single conversation
// @route   GET /api/conversations/:id
// @access  Public
exports.getConversationById = async (req, res) => {
  try {
    const conversation = await Conversation.findById(req.params.id)
      .populate('contactId', 'name phoneNumber email profilePicture tags');
      // Remove the assignedTo population
      // .populate('assignedTo', 'name email');
    
    if (!conversation) {
      return res.status(404).json({
        success: false,
        error: 'Conversation not found'
      });
    }
    
    res.json({
      success: true,
      data: conversation
    });
  } catch (error) {
    console.error('Error fetching conversation:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch conversation',
      message: error.message
    });
  }
};

// @desc    Get messages for a conversation
// @route   GET /api/conversations/:id/messages
// @access  Public
exports.getConversationMessages = async (req, res) => {
  try {
    const { limit = 50, before } = req.query;
    
    let query = { conversationId: req.params.id };
    
    if (before) {
      query.timestamp = { $lt: new Date(before) };
    }
    
    const messages = await Message.find(query)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .sort({ timestamp: 1 });
    
    // Reset unread count
    await Conversation.findByIdAndUpdate(req.params.id, { unreadCount: 0 });
    
    res.json({
      success: true,
      data: messages
    });
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch messages',
      message: error.message
    });
  }
};

// @desc    Create new conversation
// @route   POST /api/conversations
// @access  Public
exports.createConversation = async (req, res) => {
  try {
    const { contactId, whatsappId } = req.body;
    
    // Check if contact exists
    const contact = await Contact.findById(contactId);
    if (!contact) {
      return res.status(404).json({
        success: false,
        error: 'Contact not found'
      });
    }
    
    // Check if conversation already exists
    const existingConversation = await Conversation.findOne({
      contactId,
      status: { $ne: 'archived' }
    });
    
    if (existingConversation) {
      return res.status(400).json({
        success: false,
        error: 'Active conversation already exists for this contact'
      });
    }
    
    const conversation = new Conversation({
      contactId,
      whatsappId,
      status: 'active'
    });
    
    await conversation.save();
    
    res.status(201).json({
      success: true,
      data: conversation,
      message: 'Conversation created successfully'
    });
  } catch (error) {
    console.error('Error creating conversation:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create conversation',
      message: error.message
    });
  }
};

// @desc    Update conversation
// @route   PUT /api/conversations/:id
// @access  Public
exports.updateConversation = async (req, res) => {
  try {
    const { status, priority, tags, aiAutoReplyEnabled } = req.body;
    
    const conversation = await Conversation.findById(req.params.id);
    if (!conversation) {
      return res.status(404).json({
        success: false,
        error: 'Conversation not found'
      });
    }
    
    // Update fields
    if (status) conversation.status = status;
    if (priority) conversation.priority = priority;
    if (tags) conversation.tags = tags;
    if (aiAutoReplyEnabled !== undefined) {
      conversation.aiAutoReplyEnabled = aiAutoReplyEnabled;
    }
    
    await conversation.save();
    
    res.json({
      success: true,
      data: conversation,
      message: 'Conversation updated successfully'
    });
  } catch (error) {
    console.error('Error updating conversation:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update conversation',
      message: error.message
    });
  }
};

// @desc    Archive conversation
// @route   PUT /api/conversations/:id/archive
// @access  Public
exports.archiveConversation = async (req, res) => {
  try {
    const conversation = await Conversation.findById(req.params.id);
    if (!conversation) {
      return res.status(404).json({
        success: false,
        error: 'Conversation not found'
      });
    }
    
    conversation.status = 'archived';
    await conversation.save();
    
    res.json({
      success: true,
      message: 'Conversation archived successfully'
    });
  } catch (error) {
    console.error('Error archiving conversation:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to archive conversation',
      message: error.message
    });
  }
};

// @desc    Toggle AI auto-reply
// @route   PUT /api/conversations/:id/ai-toggle
// @access  Public
exports.toggleAIAutoReply = async (req, res) => {
  try {
    const { enabled } = req.body;
    
    const conversation = await Conversation.findById(req.params.id);
    if (!conversation) {
      return res.status(404).json({
        success: false,
        error: 'Conversation not found'
      });
    }
    
    conversation.aiAutoReplyEnabled = enabled;
    await conversation.save();
    
    res.json({
      success: true,
      data: { enabled },
      message: `AI auto-reply ${enabled ? 'enabled' : 'disabled'} successfully`
    });
  } catch (error) {
    console.error('Error toggling AI:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to toggle AI auto-reply',
      message: error.message
    });
  }
};