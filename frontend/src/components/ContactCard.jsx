import React from 'react';
import { PencilIcon, TrashIcon, ChatBubbleLeftIcon } from '@heroicons/react/24/outline';

const ContactCard = ({ contact, onEdit, onDelete, onMessage }) => {
  const getInitials = (name) => {
    if (!name) return '?';
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getColor = (name) => {
    if (!name) return 'bg-gray-100 text-gray-700';
    const colors = [
      'bg-red-100 text-red-700',
      'bg-blue-100 text-blue-700',
      'bg-green-100 text-green-700',
      'bg-yellow-100 text-yellow-700',
      'bg-purple-100 text-purple-700',
      'bg-pink-100 text-pink-700',
      'bg-indigo-100 text-indigo-700',
    ];
    const index = name.length % colors.length;
    return colors[index];
  };

  return (
    <div className="card hover:shadow-xl transition-all duration-300">
      <div className="flex items-center">
        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${getColor(contact?.name)}`}>
          <span className="font-semibold text-lg">{getInitials(contact?.name)}</span>
        </div>
        <div className="ml-4 flex-1">
          <h3 className="text-lg font-semibold text-gray-900">{contact?.name || 'Unknown'}</h3>
          <p className="text-sm text-gray-600">{contact?.phoneNumber || 'No phone'}</p>
          {contact?.email && (
            <p className="text-sm text-gray-500">{contact.email}</p>
          )}
        </div>
      </div>
      
      {contact?.tags && contact.tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1">
          {contact.tags.map((tag, index) => (
            <span key={index} className="badge badge-primary">
              {tag}
            </span>
          ))}
        </div>
      )}
      
      <div className="mt-4 flex justify-end space-x-2">
        <button
          onClick={() => onMessage && onMessage(contact)}
          className="text-primary-600 hover:text-primary-700 p-2 rounded-lg hover:bg-primary-50 transition-colors"
          title="Send message"
        >
          <ChatBubbleLeftIcon className="w-5 h-5" />
        </button>
        <button
          onClick={() => onEdit(contact)}
          className="text-gray-600 hover:text-gray-700 p-2 rounded-lg hover:bg-gray-50 transition-colors"
          title="Edit contact"
        >
          <PencilIcon className="w-5 h-5" />
        </button>
        <button
          onClick={() => onDelete(contact?._id)}
          className="text-red-600 hover:text-red-700 p-2 rounded-lg hover:bg-red-50 transition-colors"
          title="Delete contact"
        >
          <TrashIcon className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default ContactCard;