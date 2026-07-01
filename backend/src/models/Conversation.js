const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema({
  contactId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Contact',
    required: [true, 'Contact ID is required']
  },
  whatsappId: {
    type: String,
    sparse: true,
    unique: true
  },
  status: {
    type: String,
    enum: ['active', 'archived', 'resolved', 'pending'],
    default: 'active'
  },
  unreadCount: {
    type: Number,
    default: 0,
    min: [0, 'Unread count cannot be negative']
  },
  lastMessage: {
    type: String,
    trim: true,
    maxlength: [1000, 'Message cannot exceed 1000 characters']
  },
  lastMessageTime: {
    type: Date,
    default: Date.now
  },
  aiAutoReplyEnabled: {
    type: Boolean,
    default: false
  },
  // Remove the User reference - comment out or remove
  // assignedTo: {
  //   type: mongoose.Schema.Types.ObjectId,
  //   ref: 'User',
  //   default: null
  // },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  tags: [{
    type: String,
    trim: true
  }],
  metadata: {
    type: Map,
    of: String,
    default: {}
  }
}, {
  timestamps: true
});

// Indexes
conversationSchema.index({ contactId: 1 });
conversationSchema.index({ status: 1 });
conversationSchema.index({ lastMessageTime: -1 });
// Remove the assignedTo index
// conversationSchema.index({ assignedTo: 1 });

// Methods
conversationSchema.methods.incrementUnread = function() {
  this.unreadCount += 1;
  return this.save();
};

conversationSchema.methods.resetUnread = function() {
  this.unreadCount = 0;
  return this.save();
};

conversationSchema.methods.updateLastMessage = function(message) {
  this.lastMessage = message;
  this.lastMessageTime = new Date();
  return this.save();
};

// Static methods
conversationSchema.statics.findActiveByContact = function(contactId) {
  return this.findOne({ contactId, status: 'active' });
};

module.exports = mongoose.model('Conversation', conversationSchema);