const mongoose = require('mongoose');

const aiSettingSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    default: 'Default AI Setting'
  },
  provider: {
    type: String,
    enum: ['openai', 'claude', 'gemini'],
    default: 'openai'
  },
  model: {
    type: String,
    default: 'gpt-3.5-turbo'
  },
  systemPrompt: {
    type: String,
    required: true,
    default: `You are a professional customer support assistant for a business messaging platform.

Your role:
- Provide helpful, accurate, and friendly responses
- Maintain a professional and courteous tone
- Be concise but thorough in your answers
- Offer solutions and next steps when appropriate
- Ask clarifying questions when needed

Guidelines:
- Keep responses under 3-4 sentences when possible
- Use emojis sparingly and appropriately
- Always be polite and empathetic
- Never share sensitive or personal information
- If you don't know something, offer to connect with a human agent`
  },
  temperature: {
    type: Number,
    min: 0,
    max: 2,
    default: 0.7
  },
  maxTokens: {
    type: Number,
    min: 50,
    max: 2000,
    default: 500
  },
  topP: {
    type: Number,
    min: 0,
    max: 1,
    default: 0.9
  },
  frequencyPenalty: {
    type: Number,
    min: -2,
    max: 2,
    default: 0
  },
  presencePenalty: {
    type: Number,
    min: -2,
    max: 2,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isDefault: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Remove the pre-save middleware that's causing issues
// We'll handle default logic in the controller instead

module.exports = mongoose.model('AISetting', aiSettingSchema);