import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeftIcon, SparklesIcon, ChatBubbleLeftRightIcon } from '@heroicons/react/24/outline';
import io from 'socket.io-client';
import MessageBubble from '../components/MessageBubble';
import MessageInput from '../components/MessageInput';
import { getConversations, getMessages, sendMessage, generateAIResponse } from '../services/api';
import { formatTimeAgo } from '../utils/formatters';

const Inbox = () => {
  const { conversationId } = useParams();
  const navigate = useNavigate();
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);
  const socketRef = useRef(null);

  const fetchConversations = useCallback(async () => {
    try {
      const response = await getConversations();
      const conversationsData = Array.isArray(response?.data) ? response.data : [];
      setConversations(conversationsData);
      
      if (!conversationId && conversationsData.length > 0) {
        navigate(`/inbox/${conversationsData[0]._id}`);
      }
    } catch (error) {
      console.error('Error fetching conversations:', error);
      if (error.response?.status !== 429) {
        toast.error('Failed to load conversations');
      }
      setConversations([]);
    } finally {
      setLoading(false);
    }
  }, [conversationId, navigate]);

  const fetchMessages = useCallback(async (id) => {
    if (!id) return;
    
    try {
      setLoading(true);
      const response = await getMessages(id);
      const messagesData = Array.isArray(response?.data) ? response.data : [];
      setMessages(messagesData);
      
      const conv = conversations.find(c => c._id === id);
      if (conv) setSelectedConversation(conv);
    } catch (error) {
      console.error('Error fetching messages:', error);
      toast.error('Failed to load messages');
      setMessages([]);
    } finally {
      setLoading(false);
    }
  }, [conversations]);

  // Setup Socket.IO connection
  useEffect(() => {
    const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';
    
    socketRef.current = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 3,
      reconnectionDelay: 1000,
    });

    socketRef.current.on('connect', () => {
      console.log('✅ Socket.IO connected');
    });

    socketRef.current.on('connect_error', (error) => {
      console.error('❌ Socket.IO connection error:', error);
    });

    socketRef.current.on('disconnect', (reason) => {
      console.log('❌ Socket.IO disconnected:', reason);
    });

    socketRef.current.on('newMessage', (data) => {
      if (data.conversationId === selectedConversation?._id) {
        setMessages(prev => [...prev, data]);
      }
      fetchConversations();
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [selectedConversation, fetchConversations]);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  useEffect(() => {
    if (conversationId) {
      fetchMessages(conversationId);
    }
  }, [conversationId, fetchMessages]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (content) => {
    if (!selectedConversation) {
      toast.error('No conversation selected');
      return;
    }

    try {
      setSending(true);
      const response = await sendMessage({
        conversationId: selectedConversation._id,
        content,
        useAI: false
      });
      if (response && response.data) {
        setMessages(prev => [...prev, response.data]);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const handleAISend = async (prompt) => {
    if (!selectedConversation) {
      toast.error('No conversation selected');
      return;
    }

    try {
      setSending(true);
      const response = await generateAIResponse({
        message: prompt,
        conversationId: selectedConversation._id
      });
      if (response && response.data && response.data.response) {
        await handleSendMessage(response.data.response);
      }
    } catch (error) {
      console.error('Error generating AI response:', error);
      toast.error('Failed to generate AI response');
    } finally {
      setSending(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSelectConversation = (id) => {
    navigate(`/inbox/${id}`);
  };

  return (
    <div className="h-[calc(100vh-120px)] flex gap-6">
      <div className="w-80 bg-white rounded-xl shadow-md overflow-hidden flex-shrink-0">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Conversations</h2>
        </div>
        <div className="overflow-y-auto h-[calc(100%-60px)]">
          {loading && !conversations.length ? (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-primary-500 border-t-transparent"></div>
            </div>
          ) : !conversations || conversations.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No conversations yet
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {conversations.map((conv) => (
                <div
                  key={conv._id || conv.id}
                  onClick={() => handleSelectConversation(conv._id)}
                  className={`p-4 hover:bg-gray-50 cursor-pointer transition-colors ${
                    selectedConversation?._id === conv._id ? 'bg-primary-50' : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {conv.contactId?.name || 'Unknown'}
                      </p>
                      <p className="text-sm text-gray-600 truncate">
                        {conv.lastMessage || 'No messages yet'}
                      </p>
                    </div>
                    <div className="flex flex-col items-end ml-2 flex-shrink-0">
                      <span className="text-xs text-gray-500">
                        {formatTimeAgo(conv.lastMessageTime)}
                      </span>
                      {conv.unreadCount > 0 && (
                        <span className="mt-1 bg-primary-600 text-white text-xs px-2 py-0.5 rounded-full">
                          {conv.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 bg-white rounded-xl shadow-md flex flex-col overflow-hidden">
        {selectedConversation ? (
          <>
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
              <div className="flex items-center">
                <button
                  onClick={() => navigate('/inbox')}
                  className="md:hidden mr-2 p-1 hover:bg-gray-100 rounded"
                >
                  <ArrowLeftIcon className="w-5 h-5" />
                </button>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {selectedConversation.contactId?.name || 'Unknown'}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {selectedConversation.contactId?.phoneNumber}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`badge ${
                  selectedConversation.aiAutoReplyEnabled 
                    ? 'badge-success' 
                    : 'badge-secondary'
                }`}>
                  {selectedConversation.aiAutoReplyEnabled ? (
                    <><SparklesIcon className="w-3 h-3 mr-1" /> AI Auto</>
                  ) : (
                    'Manual'
                  )}
                </span>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No messages yet
                </div>
              ) : (
                messages.map((message, index) => (
                  <MessageBubble
                    key={index}
                    message={message}
                    isOwn={message.type !== 'incoming'}
                  />
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="p-4 border-t border-gray-200">
              <MessageInput
                onSend={handleSendMessage}
                onAISend={handleAISend}
                disabled={sending}
                placeholder={sending ? 'Sending...' : 'Type a message...'}
              />
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500">
            <div className="text-center">
              <ChatBubbleLeftRightIcon className="w-16 h-16 mx-auto text-gray-300 mb-4" />
              <p>Select a conversation to start messaging</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Inbox;