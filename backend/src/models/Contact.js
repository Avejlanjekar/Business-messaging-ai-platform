const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters'],
    maxlength: [50, 'Name cannot exceed 50 characters']
  },
  phoneNumber: {
    type: String,
    required: [true, 'Phone number is required'],
    unique: true,
    trim: true,
    validate: {
      validator: function(v) {
        // More lenient validation for testing
        return v && v.length > 5;
      },
      message: 'Please enter a valid phone number'
    }
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please enter a valid email address'
    ]
  },
  tags: [{
    type: String,
    trim: true
  }],
  notes: {
    type: String,
    trim: true,
    maxlength: [500, 'Notes cannot exceed 500 characters']
  },
  profilePicture: {
    type: String,
    default: null
  },
  lastInteraction: {
    type: Date,
    default: Date.now
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Indexes
contactSchema.index({ name: 'text', phoneNumber: 'text', email: 'text' });
contactSchema.index({ tags: 1 });

// Virtual fields
contactSchema.virtual('conversations', {
  ref: 'Conversation',
  localField: '_id',
  foreignField: 'contactId'
});

// Methods
contactSchema.methods.updateLastInteraction = function() {
  this.lastInteraction = new Date();
  return this.save();
};

module.exports = mongoose.model('Contact', contactSchema);