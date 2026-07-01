const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const contactController = require('../controllers/contactController');

// Validation rules
const contactValidation = [
  body('name').trim().isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters')
    .optional({ nullable: true }),
  body('phoneNumber').trim().isLength({ min: 5 })
    .withMessage('Phone number must be at least 5 characters')
    .optional({ nullable: true }),
  body('email').optional().isEmail()
    .withMessage('Please enter a valid email address')
    .optional({ nullable: true }),
  body('tags').optional().isArray()
    .withMessage('Tags must be an array'),
  body('notes').optional().isLength({ max: 500 })
    .withMessage('Notes cannot exceed 500 characters')
];

// Routes
router.get('/', contactController.getAllContacts);
router.get('/:id', contactController.getContactById);
router.post('/', contactValidation, contactController.createContact);
router.put('/:id', contactValidation, contactController.updateContact);
router.delete('/:id', contactController.deleteContact);
router.post('/bulk-import', contactController.bulkImportContacts);

module.exports = router;