const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  conversationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Conversation',
    required: [true, 'Conversation ID is required']
  },
  sender: {
    type: String,
    required: [true, 'Sender is required'],
    trim: true
  },
  receiver: {
    type: String,
    required: [true, 'Receiver is required'], // ✅ This is required
    trim: true
  },
  content: {
    type: String,
    required: [true, 'Message content is required'],
    trim: true,
    maxlength: [4096, 'Message cannot exceed 4096 characters']
  },
  type: {
    type: String,
    enum: ['incoming', 'outgoing', 'ai-generated', 'system'],
    default: 'outgoing'
  },
  whatsappMessageId: {
    type: String,
    sparse: true,
    unique: true
  },
  status: {
    type: String,
    enum: ['sent', 'delivered', 'read', 'failed', 'pending'],
    default: 'pending'
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  isAIGenerated: {
    type: Boolean,
    default: false
  },
  aiPrompt: {
    type: String,
    trim: true,
    maxlength: [2000, 'AI prompt cannot exceed 2000 characters']
  },
  aiProvider: {
    type: String,
    enum: ['openai', 'claude', 'gemini', null],
    default: null
  },
  mediaUrl: {
    type: String,
    default: null
  },
  mediaType: {
    type: String,
    enum: ['image', 'video', 'document', 'audio', null],
    default: null
  },
  isRead: {
    type: Boolean,
    default: false
  },
  readAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Indexes
messageSchema.index({ conversationId: 1, timestamp: -1 });
messageSchema.index({ whatsappMessageId: 1 });
messageSchema.index({ type: 1 });
messageSchema.index({ isAIGenerated: 1 });

// Methods
messageSchema.methods.markAsRead = function() {
  this.isRead = true;
  this.readAt = new Date();
  return this.save();
};

messageSchema.methods.updateStatus = function(status) {
  this.status = status;
  return this.save();
};

// Static methods
messageSchema.statics.getConversationMessages = function(conversationId, limit = 50) {
  return this.find({ conversationId })
    .sort({ timestamp: -1 })
    .limit(limit)
    .sort({ timestamp: 1 });
};

messageSchema.statics.getAIGeneratedMessages = function(conversationId) {
  return this.find({ 
    conversationId, 
    isAIGenerated: true 
  }).sort({ timestamp: -1 });
};

module.exports = mongoose.model('Message', messageSchema);