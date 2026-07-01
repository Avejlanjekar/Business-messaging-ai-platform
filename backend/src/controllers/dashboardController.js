const Contact = require('../models/Contact');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const AISetting = require('../models/AISetting');

// @desc    Get dashboard statistics
// @route   GET /api/dashboard/stats
// @access  Public
exports.getDashboardStats = async (req, res) => {
  try {
    // Get all counts - remove isActive filter to count all contacts
    const [
      totalContacts,
      totalConversations,
      totalMessages,
      aiResponses,
      unreadMessages,
      activeConversations,
      resolvedConversations
    ] = await Promise.all([
      Contact.countDocuments(), // Count ALL contacts (removed isActive filter)
      Conversation.countDocuments(),
      Message.countDocuments(),
      Message.countDocuments({ isAIGenerated: true }),
      Message.countDocuments({ isRead: false, type: 'incoming' }),
      Conversation.countDocuments({ status: 'active' }),
      Conversation.countDocuments({ status: 'resolved' })
    ]);
    
    // Get recent messages
    const recentMessages = await Message.find()
      .sort({ timestamp: -1 })
      .limit(10)
      .populate({
        path: 'conversationId',
        populate: {
          path: 'contactId',
          select: 'name phoneNumber email'
        }
      });
    
    // Get AI settings
    const aiSettings = await AISetting.findOne({ isActive: true });
    
    res.json({
      success: true,
      data: {
        overview: {
          totalContacts: totalContacts || 0,
          totalConversations: totalConversations || 0,
          totalMessages: totalMessages || 0,
          aiResponses: aiResponses || 0,
          unreadMessages: unreadMessages || 0,
          activeConversations: activeConversations || 0,
          resolvedConversations: resolvedConversations || 0
        },
        recentMessages: recentMessages || [],
        messageTrends: [],
        aiSettings: aiSettings ? {
          provider: aiSettings.provider,
          model: aiSettings.model,
          isActive: aiSettings.isActive
        } : null
      }
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch dashboard statistics',
      message: error.message
    });
  }
};

// @desc    Get real-time activity
// @route   GET /api/dashboard/activity
// @access  Public
exports.getRealTimeActivity = async (req, res) => {
  try {
    const recentMessages = await Message.find()
      .sort({ timestamp: -1 })
      .limit(20)
      .populate({
        path: 'conversationId',
        populate: {
          path: 'contactId',
          select: 'name phoneNumber email'
        }
      });
    
    res.json({
      success: true,
      data: recentMessages || []
    });
  } catch (error) {
    console.error('Error fetching real-time activity:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch real-time activity',
      message: error.message
    });
  }
};