import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ChatBubbleLeftRightIcon, SparklesIcon, ArchiveBoxIcon } from '@heroicons/react/24/outline';
import { getConversations, toggleAIAutoReply, archiveConversation } from '../services/api';
import { formatTimeAgo } from '../utils/formatters';

const Conversations = () => {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchConversations = async () => {
    try {
      setLoading(true);

      const response = await getConversations();
      console.log('💬 Conversations response:', response);

      // ✅ Now response is { success: true, data: [...conversations], pagination: {...} }
      // So response.data is the actual conversations array
      const data = Array.isArray(response?.data) ? response.data : [];
      console.log('💬 Conversations found:', data.length);

      setConversations(data);
    } catch (error) {
      console.error('Error fetching conversations:', error);
      if (error.response?.status !== 429) {
        toast.error('Failed to load conversations');
      }
      setConversations([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  const handleToggleAI = async (id, enabled) => {
    try {
      await toggleAIAutoReply(id, !enabled);
      toast.success(`AI auto-reply ${!enabled ? 'enabled' : 'disabled'}`);
      fetchConversations();
    } catch (error) {
      console.error('Error toggling AI:', error);
      toast.error('Failed to toggle AI auto-reply');
    }
  };

  const handleArchive = async (id) => {
    if (window.confirm('Archive this conversation?')) {
      try {
        await archiveConversation(id);
        toast.success('Conversation archived');
        fetchConversations();
      } catch (error) {
        console.error('Error archiving:', error);
        toast.error('Failed to archive conversation');
      }
    }
  };

  const handleOpenChat = (id) => {
    navigate(`/inbox/${id}`);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Conversations</h1>
        <span className="text-sm text-gray-500">
          {conversations.length} conversations
        </span>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
          <p className="mt-4 text-gray-500">Loading conversations...</p>
        </div>
      ) : conversations.length === 0 ? (
        <div className="text-center py-12">
          <ChatBubbleLeftRightIcon className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500">No conversations yet</p>
          <p className="text-sm text-gray-400 mt-2">Conversations will appear when you receive messages</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Contact
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Last Message
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    AI Auto-Reply
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {conversations.map((conv) => (
                  <tr key={conv._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
                          <span className="text-primary-600 font-medium">
                            {conv.contactId?.name?.[0] || 'U'}
                          </span>
                        </div>
                        <div className="ml-3">
                          <p className="text-sm font-medium text-gray-900">
                            {conv.contactId?.name || 'Unknown'}
                          </p>
                          <p className="text-xs text-gray-500">
                            {conv.contactId?.phoneNumber || 'No phone'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-gray-900 max-w-xs truncate">
                        {conv.lastMessage || 'No messages yet'}
                      </p>
                      <p className="text-xs text-gray-500">
                        {formatTimeAgo(conv.lastMessageTime)}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`badge ${conv.status === 'active' ? 'badge-success' :
                          conv.status === 'resolved' ? 'badge-primary' :
                            'badge-secondary'
                        }`}>
                        {conv.status || 'active'}
                      </span>
                      {conv.unreadCount > 0 && (
                        <span className="ml-2 bg-primary-600 text-white text-xs px-2 py-0.5 rounded-full">
                          {conv.unreadCount} unread
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleToggleAI(conv._id, conv.aiAutoReplyEnabled)}
                        className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium transition-colors ${conv.aiAutoReplyEnabled
                            ? 'bg-green-100 text-green-700 hover:bg-green-200'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                      >
                        <SparklesIcon className={`w-3 h-3 ${conv.aiAutoReplyEnabled ? 'text-green-500' : 'text-gray-400'}`} />
                        {conv.aiAutoReplyEnabled ? 'Enabled' : 'Disabled'}
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleOpenChat(conv._id)}
                          className="text-primary-600 hover:text-primary-700 p-1 rounded hover:bg-primary-50"
                          title="Open chat"
                        >
                          <ChatBubbleLeftRightIcon className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleArchive(conv._id)}
                          className="text-gray-500 hover:text-gray-700 p-1 rounded hover:bg-gray-100"
                          title="Archive"
                        >
                          <ArchiveBoxIcon className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Conversations;