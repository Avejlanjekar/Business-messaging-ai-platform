import React, { useState } from 'react';
import { PaperAirplaneIcon, SparklesIcon } from '@heroicons/react/24/solid';

const MessageInput = ({ onSend, onAISend, disabled, placeholder = 'Type a message...' }) => {
  const [message, setMessage] = useState('');
  const [isAI, setIsAI] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (message.trim()) {
      if (isAI) {
        onAISend(message);
      } else {
        onSend(message);
      }
      setMessage('');
      setIsAI(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-end gap-2">
      <div className="flex-1">
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={placeholder}
          rows="1"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
          style={{ minHeight: '44px', maxHeight: '120px' }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSubmit(e);
            }
          }}
        />
      </div>
      
      <button
        type="button"
        onClick={() => setIsAI(!isAI)}
        className={`p-2 rounded-lg transition-colors ${
          isAI 
            ? 'bg-purple-600 text-white hover:bg-purple-700' 
            : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
        }`}
        title={isAI ? 'Disable AI' : 'Enable AI'}
      >
        <SparklesIcon className="w-5 h-5" />
      </button>
      
      <button
        type="submit"
        disabled={!message.trim() || disabled}
        className="btn-primary p-2 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <PaperAirplaneIcon className="w-5 h-5" />
      </button>
    </form>
  );
};

export default MessageInput;