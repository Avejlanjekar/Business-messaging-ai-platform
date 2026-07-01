import React from 'react';
import { CheckIcon, CheckBadgeIcon, SparklesIcon } from '@heroicons/react/24/solid';

const MessageBubble = ({ message, isOwn }) => {
  const isAI = message.type === 'ai-generated';
  
  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };
  
  return (
    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-4`}>
      <div className={`max-w-[70%] ${isOwn ? 'order-2' : 'order-1'}`}>
        <div
          className={`rounded-2xl px-4 py-2 ${
            isOwn
              ? 'bg-primary-600 text-white'
              : isAI
              ? 'bg-purple-100 text-gray-900'
              : 'bg-white text-gray-900 shadow-sm'
          }`}
        >
          {isAI && (
            <div className="flex items-center gap-1 text-xs text-purple-600 font-medium mb-1">
              <SparklesIcon className="w-3 h-3" />
              <span>AI Generated</span>
            </div>
          )}
          <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
        </div>
        <div className={`flex items-center gap-1 mt-1 text-xs text-gray-500 ${isOwn ? 'justify-end' : 'justify-start'}`}>
          <span>{formatTime(message.timestamp)}</span>
          {isOwn && (
            <span className="text-green-500">
              {message.status === 'read' ? (
                <CheckBadgeIcon className="w-3 h-3" />
              ) : message.status === 'delivered' ? (
                <CheckIcon className="w-3 h-3" />
              ) : null}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;