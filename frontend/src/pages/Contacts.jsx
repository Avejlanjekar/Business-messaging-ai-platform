import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { PlusIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import ContactCard from '../components/ContactCard';
import Modal from '../components/Modal';
import { getContacts, createContact, updateContact, deleteContact, createConversation, getConversations } from '../services/api';

const Contacts = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    phoneNumber: '',
    email: '',
    tags: '',
    notes: ''
  });
  const navigate = useNavigate();

  const search = searchParams.get('search') || '';

  const fetchContacts = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await getContacts({ search });
      console.log('📋 Contacts response:', response);

      const contactsData = Array.isArray(response?.data) ? response.data : [];
      console.log('📋 Contacts found:', contactsData.length);

      setContacts(contactsData);
    } catch (error) {
      console.error('Error fetching contacts:', error);
      setError('Failed to load contacts. Please try again.');
      toast.error('Failed to load contacts');
      setContacts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, [search]);

  const handleMessage = async (contact) => {
    console.log('💬 handleMessage called with contact:', contact);
    
    if (!contact) {
      toast.error('Contact not found');
      return;
    }

    try {
      console.log('💬 Checking for existing conversation with contactId:', contact._id);
      
      // ✅ Get ALL conversations
      const convResponse = await getConversations();
      console.log('💬 getConversations response:', convResponse);
      
      let conversationId;

      // ✅ Filter conversations client-side by contactId
      const conversations = Array.isArray(convResponse?.data) ? convResponse.data : [];
      
      // Check both conv.contactId._id (populated) and conv.contactId (string)
      const existingConversation = conversations.find(conv => 
        conv.contactId?._id === contact._id || conv.contactId === contact._id
      );
      
      console.log('💬 Existing conversation found:', existingConversation);

      if (existingConversation) {
        // Use existing conversation
        conversationId = existingConversation._id;
        console.log('💬 Using existing conversation:', conversationId);
      } else {
        // Create new conversation
        console.log('💬 Creating new conversation for contact:', contact._id);
        
        const createResponse = await createConversation({
          contactId: contact._id,
          whatsappId: `manual_${Date.now()}`
        });
        console.log('💬 createConversation response:', createResponse);
        
        if (createResponse?.data?._id) {
          conversationId = createResponse.data._id;
        } else if (createResponse?._id) {
          conversationId = createResponse._id;
        } else {
          throw new Error('Could not get conversation ID from response');
        }
        console.log('💬 Created new conversation:', conversationId);
      }

      // Navigate to the conversation
      console.log('💬 Navigating to /inbox/' + conversationId);
      navigate(`/inbox/${conversationId}`);
      toast.success(`Opening chat with ${contact.name}`);
      
    } catch (error) {
      console.error('💬 Error opening conversation:', error);
      toast.error('Failed to open chat: ' + (error.message || 'Unknown error'));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const contactData = {
        ...formData,
        tags: formData.tags.split(',').map(tag => tag.trim()).filter(Boolean)
      };

      if (editingContact) {
        await updateContact(editingContact._id, contactData);
        toast.success('Contact updated successfully');
      } else {
        await createContact(contactData);
        toast.success('Contact created successfully');
      }

      setModalOpen(false);
      resetForm();
      fetchContacts();
    } catch (error) {
      console.error('Error saving contact:', error);
      toast.error(error.response?.data?.error || 'Failed to save contact');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this contact?')) {
      try {
        await deleteContact(id);
        toast.success('Contact deleted successfully');
        fetchContacts();
      } catch (error) {
        console.error('Error deleting contact:', error);
        toast.error('Failed to delete contact');
      }
    }
  };

  const handleEdit = (contact) => {
    setEditingContact(contact);
    setFormData({
      name: contact.name || '',
      phoneNumber: contact.phoneNumber || '',
      email: contact.email || '',
      tags: Array.isArray(contact.tags) ? contact.tags.join(', ') : '',
      notes: contact.notes || ''
    });
    setModalOpen(true);
  };

  const handleAddNew = () => {
    setEditingContact(null);
    resetForm();
    setModalOpen(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      phoneNumber: '',
      email: '',
      tags: '',
      notes: ''
    });
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
        <p className="mt-4 text-gray-500">Loading contacts...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-red-500 text-4xl mb-4">⚠️</div>
        <p className="text-gray-700">{error}</p>
        <button onClick={fetchContacts} className="btn-primary mt-4">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Contacts</h1>
        <button onClick={handleAddNew} className="btn-primary flex items-center">
          <PlusIcon className="w-5 h-5 mr-2" />
          Add Contact
        </button>
      </div>

      <div className="mb-6">
        <div className="relative max-w-md">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearchParams(e.target.value ? { search: e.target.value } : {})}
            placeholder="Search contacts..."
            className="input-field pl-10"
          />
          <MagnifyingGlassIcon className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
        </div>
      </div>

      {contacts.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500">No contacts found</p>
          <button onClick={handleAddNew} className="btn-primary mt-4">
            Add your first contact
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {contacts.map((contact) => (
            <ContactCard
              key={contact._id}
              contact={contact}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onMessage={handleMessage}
            />
          ))}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingContact ? 'Edit Contact' : 'Add New Contact'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="input-label">Name *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="input-field"
              placeholder="John Doe"
            />
          </div>

          <div>
            <label className="input-label">Phone Number *</label>
            <input
              type="text"
              required
              value={formData.phoneNumber}
              onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
              className="input-field"
              placeholder="+1234567890"
            />
          </div>

          <div>
            <label className="input-label">Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="input-field"
              placeholder="john@example.com"
            />
          </div>

          <div>
            <label className="input-label">Tags (comma separated)</label>
            <input
              type="text"
              value={formData.tags}
              onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              className="input-field"
              placeholder="customer, vip, support"
            />
          </div>

          <div>
            <label className="input-label">Notes</label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="input-field"
              rows="3"
              placeholder="Additional notes about this contact..."
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {editingContact ? 'Update' : 'Create'} Contact
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Contacts;