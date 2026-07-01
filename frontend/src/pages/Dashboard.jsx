import React, { useState, useEffect } from 'react';
import {
  UsersIcon,
  ChatBubbleLeftRightIcon,
  EnvelopeIcon,
  SparklesIcon,
  ArrowTrendingUpIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline';
import StatsCard from '../components/StatsCard';
import { getDashboardStats } from '../services/api';
import { formatNumber, formatTimeAgo } from '../utils/formatters';

const Dashboard = () => {
  const [totalContacts, setTotalContacts] = useState(0);
  const [totalConversations, setTotalConversations] = useState(0);
  const [totalMessages, setTotalMessages] = useState(0);
  const [aiResponses, setAiResponses] = useState(0);
  const [activeConversations, setActiveConversations] = useState(0);
  const [recentMessages, setRecentMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDashboardStats = async () => {
  try {
    setLoading(true);
    setError(null);
    
    const response = await getDashboardStats();
    console.log('📊 API Response:', response);
    
    // ✅ Now response is { success: true, data: { overview: {...}, recentMessages: [...] } }
    // So response.data is the actual data object
    if (response && response.data) {
      const data = response.data;
      console.log('📊 Data:', data);
      
      const overview = data.overview || {};
      console.log('📊 Overview:', overview);
      
      setTotalContacts(overview.totalContacts || 0);
      setTotalConversations(overview.totalConversations || 0);
      setTotalMessages(overview.totalMessages || 0);
      setAiResponses(overview.aiResponses || 0);
      setActiveConversations(overview.activeConversations || 0);
      setRecentMessages(data.recentMessages || []);
    }
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    setError('Failed to load dashboard statistics');
  } finally {
    setLoading(false);
    setRefreshing(false);
  }
};

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchDashboardStats();
  };

  const statItems = [
    {
      title: 'Total Contacts',
      value: formatNumber(totalContacts),
      icon: UsersIcon,
      color: 'blue',
      subtitle: `${totalContacts} contacts in system`
    },
    {
      title: 'Active Conversations',
      value: formatNumber(activeConversations),
      icon: ChatBubbleLeftRightIcon,
      color: 'green',
      subtitle: `${activeConversations} active chats`
    },
    {
      title: 'Total Messages',
      value: formatNumber(totalMessages),
      icon: EnvelopeIcon,
      color: 'purple',
      subtitle: `${totalMessages} messages sent/received`
    },
    {
      title: 'AI Responses',
      value: formatNumber(aiResponses),
      icon: SparklesIcon,
      color: 'indigo',
      subtitle: `${aiResponses} AI-generated messages`
    }
  ];

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
        <p className="mt-4 text-gray-500">Loading dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-red-500 text-xl mb-4">⚠️</div>
        <p className="text-gray-700">{error}</p>
        <button onClick={fetchDashboardStats} className="btn-primary mt-4">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <div className="flex items-center gap-4">
          <div className="flex items-center text-sm text-gray-500">
            <ArrowTrendingUpIcon className="w-4 h-4 mr-1" />
            <span>Click refresh to update</span>
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="p-2 text-gray-500 hover:text-gray-700 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50"
          >
            <ArrowPathIcon className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statItems.map((stat, index) => (
          <StatsCard key={index} {...stat} />
        ))}
      </div>

      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h2>
        {recentMessages.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">No recent activity</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {recentMessages.map((message, index) => (
              <div key={index} className="py-3 flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center">
                    <span className="text-primary-600 font-medium text-sm">
                      {message.conversationId?.contactId?.name?.[0] || 'U'}
                    </span>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-900">
                      {message.conversationId?.contactId?.name || 'Unknown'}
                    </p>
                    <p className="text-sm text-gray-600 truncate max-w-xs">
                      {message.content}
                    </p>
                  </div>
                </div>
                <div className="flex items-center">
                  {message.isAIGenerated && (
                    <span className="badge badge-primary mr-2">
                      <SparklesIcon className="w-3 h-3 mr-1" />
                      AI
                    </span>
                  )}
                  <span className="text-xs text-gray-500">
                    {formatTimeAgo(message.timestamp)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;