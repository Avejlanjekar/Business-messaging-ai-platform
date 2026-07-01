const axios = require('axios');
const Contact = require('../models/Contact');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');

class WhatsAppService {
  constructor() {
    this.apiUrl = process.env.WHATSAPP_API_URL;
    this.phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    this.accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
    
    // ✅ REAL MODE - No mock mode
    console.log('✅ WhatsApp configured with REAL credentials');
    console.log(`📱 Phone Number ID: ${this.phoneNumberId}`);
    console.log(`🔑 Access Token: ${this.accessToken ? 'Present ✅' : 'Missing ❌'}`);
  }

  // Send text message - REAL MODE
  async sendMessage(to, message) {
    try {
      console.log(`📤 Sending WhatsApp message to ${to}`);
      
      const response = await axios.post(
        `${this.apiUrl}/${this.phoneNumberId}/messages`,
        {
          messaging_product: 'whatsapp',
          to: to,
          text: { body: message }
        },
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      console.log(`✅ WhatsApp message sent successfully to ${to}`);
      console.log(`📨 Message ID: ${response.data.messages[0]?.id}`);
      return response.data;
    } catch (error) {
      console.error('❌ Error sending WhatsApp message:', error.response?.data || error.message);
      throw error;
    }
  }

  // Send template message - REAL MODE
  async sendTemplateMessage(to, templateName, templateParams = []) {
    try {
      const response = await axios.post(
        `${this.apiUrl}/${this.phoneNumberId}/messages`,
        {
          messaging_product: 'whatsapp',
          to: to,
          type: 'template',
          template: {
            name: templateName,
            language: { code: 'en' },
            components: templateParams.length > 0 ? [
              {
                type: 'body',
                parameters: templateParams.map(param => ({
                  type: 'text',
                  text: param
                }))
              }
            ] : undefined
          }
        },
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error sending template message:', error.response?.data || error.message);
      throw error;
    }
  }

  // Process webhook entry
  async processWebhookEntry(entry) {
    try {
      const { changes } = entry;
      
      for (const change of changes) {
        const { value } = change;
        
        if (value.messages && value.messages.length > 0) {
          for (const message of value.messages) {
            await this.processIncomingMessage(message);
          }
        }
      }
    } catch (error) {
      console.error('Error processing webhook entry:', error);
    }
  }

  // Process incoming message
  async processIncomingMessage(messageData) {
    try {
      const { from, id, timestamp, text } = messageData;
      
      // Find or create contact
      let contact = await Contact.findOne({ phoneNumber: from });
      if (!contact) {
        contact = await this.createContactFromWhatsApp(from);
      }
      
      // Find or create conversation
      let conversation = await Conversation.findOne({
        contactId: contact._id,
        status: { $ne: 'archived' }
      });
      
      if (!conversation) {
        conversation = await this.createConversation(contact._id, id);
      }
      
      // Save incoming message
      const message = new Message({
        conversationId: conversation._id,
        sender: from,
        receiver: process.env.WHATSAPP_PHONE_NUMBER_ID,
        content: text?.body || 'Media message',
        type: 'incoming',
        whatsappMessageId: id,
        timestamp: new Date(timestamp * 1000)
      });
      
      await message.save();
      
      // Update conversation
      conversation.unreadCount += 1;
      conversation.lastMessage = message.content;
      conversation.lastMessageTime = message.timestamp;
      await conversation.save();
      
      // Update contact last interaction
      await contact.updateLastInteraction();
      
      // Check for AI auto-reply
      if (conversation.aiAutoReplyEnabled) {
        await this.triggerAIAutoReply(conversation._id, message);
      }
      
      return { contact, conversation, message };
    } catch (error) {
      console.error('Error processing incoming message:', error);
      throw error;
    }
  }

  // Create contact from WhatsApp
  async createContactFromWhatsApp(phoneNumber) {
    const contact = new Contact({
      name: phoneNumber,
      phoneNumber: phoneNumber,
      tags: ['auto-created']
    });
    await contact.save();
    return contact;
  }

  // Create conversation
  async createConversation(contactId, whatsappId) {
    const conversation = new Conversation({
      contactId,
      whatsappId,
      status: 'active'
    });
    await conversation.save();
    return conversation;
  }

  // Trigger AI auto-reply
  async triggerAIAutoReply(conversationId, incomingMessage) {
    try {
      const aiService = require('./aiService');
      const AISetting = require('../models/AISetting');
      const aiSetting = await AISetting.findOne({ isActive: true });
      
      if (!aiSetting) return;
      
      const aiResponse = await aiService.generateResponse(
        incomingMessage.content,
        { conversationId }
      );
      
      if (aiResponse) {
        const conversation = await Conversation.findById(conversationId)
          .populate('contactId');
        
        if (conversation && conversation.contactId) {
          await this.sendMessage(conversation.contactId.phoneNumber, aiResponse);
          
          const aiMessage = new Message({
            conversationId,
            sender: process.env.WHATSAPP_PHONE_NUMBER_ID || 'system',
            receiver: conversation.contactId.phoneNumber,
            content: aiResponse,
            type: 'ai-generated',
            isAIGenerated: true,
            aiPrompt: incomingMessage.content,
            aiProvider: 'openai'
          });
          await aiMessage.save();
          
          conversation.lastMessage = aiResponse;
          conversation.lastMessageTime = new Date();
          await conversation.save();
        }
      }
    } catch (error) {
      console.error('Error triggering AI auto-reply:', error);
    }
  }

  // Get WhatsApp status
  async getStatus() {
    try {
      const response = await axios.get(
        `${this.apiUrl}/${this.phoneNumberId}`,
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`
          }
        }
      );
      
      return {
        connected: true,
        phoneNumberId: this.phoneNumberId,
        businessAccountId: process.env.WHATSAPP_BUSINESS_ACCOUNT_ID,
        data: response.data
      };
    } catch (error) {
      console.error('Error getting WhatsApp status:', error);
      return {
        connected: false,
        error: error.message
      };
    }
  }

  // Get phone numbers
  async getPhoneNumbers() {
    try {
      const response = await axios.get(
        `${this.apiUrl}/${process.env.WHATSAPP_BUSINESS_ACCOUNT_ID}/phone_numbers`,
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`
          }
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching phone numbers:', error);
      throw error;
    }
  }
}

module.exports = new WhatsAppService();