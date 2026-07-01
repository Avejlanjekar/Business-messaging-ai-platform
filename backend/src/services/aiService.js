// const OpenAI = require('openai');
// const AISetting = require('../models/AISetting');

// class AIService {
//   constructor() {
//     this.openai = new OpenAI({
//       apiKey: process.env.OPENAI_API_KEY
//     });
//   }

//   // Generate AI response
//   async generateResponse(message, context = null) {
//     try {
//       const settings = await AISetting.findOne({ isActive: true });
//       if (!settings) {
//         throw new Error('No active AI settings found');
//       }

//       const messages = this.buildMessages(message, settings, context);
      
//       const completion = await this.openai.chat.completions.create({
//         model: settings.model,
//         messages: messages,
//         temperature: settings.temperature,
//         max_tokens: settings.maxTokens,
//         top_p: settings.topP,
//         frequency_penalty: settings.frequencyPenalty,
//         presence_penalty: settings.presencePenalty
//       });

//       return completion.choices[0].message.content;
//     } catch (error) {
//       console.error('Error generating AI response:', error);
//       throw error;
//     }
//   }

//   // Build messages for AI
//   buildMessages(message, settings, context) {
//     const messages = [
//       { role: 'system', content: settings.systemPrompt }
//     ];

//     // Add conversation context if available
//     if (context && context.recentMessages) {
//       for (const msg of context.recentMessages) {
//         const role = msg.sender === process.env.WHATSAPP_PHONE_NUMBER_ID ? 'assistant' : 'user';
//         messages.push({
//           role: role,
//           content: msg.content
//         });
//       }
//     }

//     // Add current message
//     messages.push({ role: 'user', content: message });

//     return messages;
//   }

//   // Generate response with fallback
//   async generateResponseWithFallback(message, context = null) {
//     try {
//       return await this.generateResponse(message, context);
//     } catch (error) {
//       console.error('Error in primary AI provider, trying fallback...', error);
      
//       // Try with different settings
//       try {
//         const fallbackSettings = await AISetting.findOne({ 
//           isActive: true,
//           provider: { $ne: 'openai' }
//         });
        
//         if (fallbackSettings) {
//           // Use fallback provider logic
//           return this.generateFallbackResponse(message, fallbackSettings);
//         }
//       } catch (fallbackError) {
//         console.error('Fallback AI also failed:', fallbackError);
//       }
      
//       return this.generateDefaultResponse(message);
//     }
//   }

//   // Generate fallback response
//   async generateFallbackResponse(message, settings) {
//     // Implement other providers (Claude, Gemini) here
//     // For now, return a default response
//     return this.generateDefaultResponse(message);
//   }

//   // Generate default response when AI is unavailable
//   generateDefaultResponse(message) {
//     const responses = [
//       "Thank you for your message. I'll get back to you shortly.",
//       "I appreciate your message. Let me review and respond promptly.",
//       "Thanks for reaching out. I'll look into this and get back to you.",
//       "Your message is important to us. I'll respond as soon as possible."
//     ];
//     return responses[Math.floor(Math.random() * responses.length)];
//   }

//   // Validate AI settings
//   validateSettings(settings) {
//     if (!settings.systemPrompt || settings.systemPrompt.length < 10) {
//       throw new Error('System prompt must be at least 10 characters');
//     }
//     if (settings.temperature < 0 || settings.temperature > 2) {
//       throw new Error('Temperature must be between 0 and 2');
//     }
//     if (settings.maxTokens < 50 || settings.maxTokens > 2000) {
//       throw new Error('Max tokens must be between 50 and 2000');
//     }
//     return true;
//   }
// }

// module.exports = new AIService();


const OpenAI = require('openai');
const AISetting = require('../models/AISetting');

class AIService {
  constructor() {
    // ✅ Use OpenRouter base URL and API key
    this.openai = new OpenAI({
      baseURL: process.env.OPENROUTER_API_URL || 'https://openrouter.ai/api/v1',
      apiKey: process.env.OPENAI_API_KEY,
      defaultHeaders: {
        'HTTP-Referer': process.env.APP_URL || 'http://localhost:5000',
        'X-Title': 'Business Messaging Platform'
      }
    });
    
    // Store available models for reference
    this.availableModels = [
      'openai/gpt-4o',
      'openai/gpt-4o-mini',
      'openai/gpt-3.5-turbo',
      'anthropic/claude-3-opus',
      'anthropic/claude-3-sonnet',
      'meta-llama/llama-3.3-70b-instruct',
      'meta-llama/llama-3.2-3b-instruct',
      'google/gemini-2.0-flash-exp:free',
      'mistralai/mistral-7b-instruct',
      'deepseek/deepseek-chat'
    ];
  }

  // Generate AI response
  async generateResponse(message, context = null) {
    try {
      const settings = await AISetting.findOne({ isActive: true });
      if (!settings) {
        throw new Error('No active AI settings found');
      }

      // Map model names to OpenRouter format if needed
      const model = this.mapModelToOpenRouter(settings.model);
      
      const messages = this.buildMessages(message, settings, context);
      
      const completion = await this.openai.chat.completions.create({
        model: model,
        messages: messages,
        temperature: settings.temperature,
        max_tokens: settings.maxTokens,
        top_p: settings.topP,
        frequency_penalty: settings.frequencyPenalty,
        presence_penalty: settings.presencePenalty
      });

      return completion.choices[0].message.content;
    } catch (error) {
      console.error('Error generating AI response:', error);
      
      // If API key is invalid or rate limited, fallback to mock
      if (error.status === 401 || error.status === 429) {
        console.log('⚠️ Using fallback response due to API error');
        return this.generateDefaultResponse(message);
      }
      
      throw error;
    }
  }

  // Map model names to OpenRouter format
  mapModelToOpenRouter(model) {
    // If it's already in OpenRouter format (contains '/'), return as is
    if (model.includes('/')) {
      return model;
    }
    
    // Map common model names to OpenRouter equivalents
    const modelMap = {
      'gpt-4o': 'openai/gpt-4o',
      'gpt-4o-mini': 'openai/gpt-4o-mini',
      'gpt-3.5-turbo': 'openai/gpt-3.5-turbo',
      'gpt-4-turbo': 'openai/gpt-4-turbo',
      'claude-3-opus': 'anthropic/claude-3-opus',
      'claude-3-sonnet': 'anthropic/claude-3-sonnet',
      'claude-3-haiku': 'anthropic/claude-3-haiku',
      'llama-3.3-70b': 'meta-llama/llama-3.3-70b-instruct',
      'llama-3.2-3b': 'meta-llama/llama-3.2-3b-instruct',
      'gemini-pro': 'google/gemini-2.0-flash-exp:free',
      'gemini-flash': 'google/gemini-2.0-flash-exp:free',
      'mistral-7b': 'mistralai/mistral-7b-instruct',
      'deepseek-chat': 'deepseek/deepseek-chat'
    };
    
    // Return mapped model or the original if not found
    return modelMap[model] || model;
  }

  // Build messages for AI
  buildMessages(message, settings, context) {
    const messages = [
      { role: 'system', content: settings.systemPrompt }
    ];

    // Add conversation context if available
    if (context && context.recentMessages) {
      for (const msg of context.recentMessages) {
        const role = msg.sender === process.env.WHATSAPP_PHONE_NUMBER_ID ? 'assistant' : 'user';
        messages.push({
          role: role,
          content: msg.content
        });
      }
    }

    // Add current message
    messages.push({ role: 'user', content: message });

    return messages;
  }

  // Generate response with fallback
  async generateResponseWithFallback(message, context = null) {
    try {
      return await this.generateResponse(message, context);
    } catch (error) {
      console.error('Error in primary AI provider, trying fallback...', error);
      
      // Try with different settings
      try {
        const fallbackSettings = await AISetting.findOne({ 
          isActive: true,
          provider: { $ne: 'openai' }
        });
        
        if (fallbackSettings) {
          // Use fallback provider logic
          return this.generateFallbackResponse(message, fallbackSettings);
        }
      } catch (fallbackError) {
        console.error('Fallback AI also failed:', fallbackError);
      }
      
      return this.generateDefaultResponse(message);
    }
  }

  // Generate fallback response
  async generateFallbackResponse(message, settings) {
    // Implement other providers (Claude, Gemini) here
    // For now, return a default response
    return this.generateDefaultResponse(message);
  }

  // Generate default response when AI is unavailable
  generateDefaultResponse(message) {
    const responses = [
      "Thank you for your message. I'll get back to you shortly.",
      "I appreciate your message. Let me review and respond promptly.",
      "Thanks for reaching out. I'll look into this and get back to you.",
      "Your message is important to us. I'll respond as soon as possible.",
      "Thank you for contacting us. How can I help you today?",
      "I've received your message. One of our team members will assist you shortly."
    ];
    return responses[Math.floor(Math.random() * responses.length)];
  }

  // Validate AI settings
  validateSettings(settings) {
    if (!settings.systemPrompt || settings.systemPrompt.length < 10) {
      throw new Error('System prompt must be at least 10 characters');
    }
    if (settings.temperature < 0 || settings.temperature > 2) {
      throw new Error('Temperature must be between 0 and 2');
    }
    if (settings.maxTokens < 50 || settings.maxTokens > 2000) {
      throw new Error('Max tokens must be between 50 and 2000');
    }
    return true;
  }

  // Get list of available models (for UI dropdown)
  getAvailableModels() {
    return this.availableModels;
  }
}

module.exports = new AIService();