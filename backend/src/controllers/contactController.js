const Contact = require('../models/Contact');
const Conversation = require('../models/Conversation');
const { validationResult } = require('express-validator');

// @desc    Get all contacts
// @route   GET /api/contacts
// @access  Public
exports.getAllContacts = async (req, res) => {
  try {
    const { search, tags, page = 1, limit = 10 } = req.query;
    
    let query = {};
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { phoneNumber: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (tags) {
      query.tags = { $in: tags.split(',') };
    }
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [contacts, total] = await Promise.all([
      Contact.find(query)
        .skip(skip)
        .limit(parseInt(limit))
        .sort({ createdAt: -1 }),
      Contact.countDocuments(query)
    ]);
    
    res.json({
      success: true,
      data: contacts || [],
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: total || 0,
        pages: Math.ceil((total || 0) / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error fetching contacts:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch contacts',
      message: error.message,
      data: []
    });
  }
};

// @desc    Get single contact
// @route   GET /api/contacts/:id
// @access  Public
exports.getContactById = async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id)
      .populate('conversations');
    
    if (!contact) {
      return res.status(404).json({
        success: false,
        error: 'Contact not found'
      });
    }
    
    res.json({
      success: true,
      data: contact
    });
  } catch (error) {
    console.error('Error fetching contact:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch contact',
      message: error.message
    });
  }
};

// @desc    Create new contact
// @route   POST /api/contacts
// @access  Public
exports.createContact = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array().map(e => e.msg)
      });
    }
    
    const { name, phoneNumber, email, tags, notes } = req.body;
    
    // Basic validation
    if (!name || !phoneNumber) {
      return res.status(400).json({
        success: false,
        error: 'Name and phone number are required'
      });
    }
    
    // Check if contact already exists
    const existingContact = await Contact.findOne({ phoneNumber });
    if (existingContact) {
      return res.status(400).json({
        success: false,
        error: 'Contact already exists with this phone number'
      });
    }
    
    const contact = new Contact({
      name: name.trim(),
      phoneNumber: phoneNumber.trim(),
      email: email ? email.trim() : undefined,
      tags: Array.isArray(tags) ? tags : (tags ? tags.split(',').map(t => t.trim()).filter(Boolean) : []),
      notes: notes ? notes.trim() : undefined,
      createdBy: req.user ? req.user.id : null
    });
    
    await contact.save();
    
    res.status(201).json({
      success: true,
      data: contact,
      message: 'Contact created successfully'
    });
  } catch (error) {
    console.error('Error creating contact:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create contact',
      message: error.message
    });
  }
};

// @desc    Update contact
// @route   PUT /api/contacts/:id
// @access  Public
exports.updateContact = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array().map(e => e.msg)
      });
    }
    
    const { name, phoneNumber, email, tags, notes, isActive } = req.body;
    
    const contact = await Contact.findById(req.params.id);
    if (!contact) {
      return res.status(404).json({
        success: false,
        error: 'Contact not found'
      });
    }
    
    // Check if phone number is being changed and if it's already taken
    if (phoneNumber && phoneNumber !== contact.phoneNumber) {
      const existingContact = await Contact.findOne({ phoneNumber });
      if (existingContact) {
        return res.status(400).json({
          success: false,
          error: 'Phone number already in use'
        });
      }
    }
    
    // Update fields
    if (name) contact.name = name.trim();
    if (phoneNumber) contact.phoneNumber = phoneNumber.trim();
    if (email !== undefined) contact.email = email ? email.trim() : undefined;
    if (tags !== undefined) {
      contact.tags = Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim()).filter(Boolean);
    }
    if (notes !== undefined) contact.notes = notes ? notes.trim() : undefined;
    if (isActive !== undefined) contact.isActive = isActive;
    
    await contact.save();
    
    res.json({
      success: true,
      data: contact,
      message: 'Contact updated successfully'
    });
  } catch (error) {
    console.error('Error updating contact:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update contact',
      message: error.message
    });
  }
};

// @desc    Delete contact
// @route   DELETE /api/contacts/:id
// @access  Public
exports.deleteContact = async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id);
    if (!contact) {
      return res.status(404).json({
        success: false,
        error: 'Contact not found'
      });
    }
    
    // Check if contact has active conversations
    const activeConversations = await Conversation.find({
      contactId: contact._id,
      status: 'active'
    });
    
    if (activeConversations.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Cannot delete contact with active conversations. Archive conversations first.'
      });
    }
    
    await contact.deleteOne();
    
    res.json({
      success: true,
      message: 'Contact deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting contact:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete contact',
      message: error.message
    });
  }
};

// @desc    Bulk import contacts
// @route   POST /api/contacts/bulk-import
// @access  Public
exports.bulkImportContacts = async (req, res) => {
  try {
    const { contacts } = req.body;
    
    if (!Array.isArray(contacts) || contacts.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Please provide an array of contacts'
      });
    }
    
    const results = {
      success: [],
      failed: []
    };
    
    for (const contactData of contacts) {
      try {
        const existingContact = await Contact.findOne({
          phoneNumber: contactData.phoneNumber
        });
        
        if (!existingContact) {
          const contact = new Contact(contactData);
          await contact.save();
          results.success.push(contact);
        } else {
          results.failed.push({
            ...contactData,
            error: 'Contact already exists'
          });
        }
      } catch (error) {
        results.failed.push({
          ...contactData,
          error: error.message
        });
      }
    }
    
    res.json({
      success: true,
      data: results,
      message: `Imported ${results.success.length} contacts, ${results.failed.length} failed`
    });
  } catch (error) {
    console.error('Error bulk importing contacts:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to import contacts',
      message: error.message
    });
  }
};