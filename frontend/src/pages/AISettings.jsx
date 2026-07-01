import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { SparklesIcon, CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline';
import { getAISettings, updateAISettings, testAIConnection } from '../services/api';

const AISettings = () => {
  const [settings, setSettings] = useState({
    name: '',
    provider: 'openai',
    model: 'meta-llama/llama-3.3-70b-instruct',
    systemPrompt: '',
    temperature: 0.7,
    maxTokens: 500,
    topP: 0.9,
    frequencyPenalty: 0,
    presencePenalty: 0,
    isActive: true
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
  try {
    const response = await getAISettings();
    // ✅ Now response is { success: true, data: { ...settings } }
    if (response && response.data) {
      setSettings(response.data);
    }
  } catch (error) {
    console.error('Error fetching AI settings:', error);
    toast.error('Failed to load AI settings');
  } finally {
    setLoading(false);
  }
};

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await updateAISettings(settings);
      toast.success('AI settings updated successfully');
    } catch (error) {
      console.error('Error updating AI settings:', error);
      toast.error(error.response?.data?.error || 'Failed to update AI settings');
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    try {
      setTesting(true);
      setTestResult(null);
      const response = await testAIConnection();
      setTestResult({
        success: true,
        message: 'AI connection successful!',
        data: response.data
      });
      toast.success('AI connection test successful');
    } catch (error) {
      console.error('Error testing AI connection:', error);
      setTestResult({
        success: false,
        message: 'AI connection failed: ' + (error.response?.data?.error || error.message)
      });
      toast.error('AI connection test failed');
    } finally {
      setTesting(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
        <p className="mt-4 text-gray-500">Loading AI settings...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">AI Settings</h1>
        <button
          onClick={handleTest}
          disabled={testing}
          className="btn-secondary flex items-center"
        >
          <SparklesIcon className="w-5 h-5 mr-2" />
          {testing ? 'Testing...' : 'Test Connection'}
        </button>
      </div>

      {testResult && (
        <div className={`mb-6 p-4 rounded-lg ${
          testResult.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
        }`}>
          <div className="flex items-center">
            {testResult.success ? (
              <CheckCircleIcon className="w-5 h-5 text-green-500 mr-2" />
            ) : (
              <XCircleIcon className="w-5 h-5 text-red-500 mr-2" />
            )}
            <p className={testResult.success ? 'text-green-700' : 'text-red-700'}>
              {testResult.message}
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">General Settings</h2>
          
          <div className="space-y-4">
            <div>
              <label className="input-label">Setting Name</label>
              <input
                type="text"
                value={settings.name}
                onChange={(e) => setSettings({ ...settings, name: e.target.value })}
                className="input-field"
                placeholder="Default AI Setting"
              />
            </div>

            <div>
              <label className="input-label">Provider</label>
              <select
                value={settings.provider}
                onChange={(e) => setSettings({ ...settings, provider: e.target.value })}
                className="input-field"
              >
                <option value="openai">OpenAI</option>
                <option value="claude">Claude</option>
                <option value="gemini">Gemini</option>
              </select>
            </div>

            <div>
              <label className="input-label">Model</label>
              <select
                value={settings.model}
                onChange={(e) => setSettings({ ...settings, model: e.target.value })}
                className="input-field"
              >
                <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
                <option value="gpt-4">GPT-4</option>
                <option value="gpt-4-turbo">GPT-4 Turbo</option>
              </select>
            </div>
          </div>
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">System Prompt</h2>
          
          <div>
            <label className="input-label">System Prompt</label>
            <textarea
              value={settings.systemPrompt}
              onChange={(e) => setSettings({ ...settings, systemPrompt: e.target.value })}
              className="input-field"
              rows="6"
              placeholder="Enter the system prompt for AI responses..."
            />
            <p className="mt-1 text-sm text-gray-500">
              This prompt defines the AI's behavior and role in conversations.
            </p>
          </div>
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Advanced Settings</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="input-label">Temperature (0-2)</label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="2"
                value={settings.temperature}
                onChange={(e) => setSettings({ ...settings, temperature: parseFloat(e.target.value) })}
                className="input-field"
              />
              <p className="mt-1 text-xs text-gray-500">Higher = more creative</p>
            </div>

            <div>
              <label className="input-label">Max Tokens</label>
              <input
                type="number"
                min="50"
                max="2000"
                value={settings.maxTokens}
                onChange={(e) => setSettings({ ...settings, maxTokens: parseInt(e.target.value) })}
                className="input-field"
              />
              <p className="mt-1 text-xs text-gray-500">Maximum response length</p>
            </div>

            <div>
              <label className="input-label">Top P (0-1)</label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="1"
                value={settings.topP}
                onChange={(e) => setSettings({ ...settings, topP: parseFloat(e.target.value) })}
                className="input-field"
              />
            </div>

            <div>
              <label className="input-label">Frequency Penalty (-2 to 2)</label>
              <input
                type="number"
                step="0.1"
                min="-2"
                max="2"
                value={settings.frequencyPenalty}
                onChange={(e) => setSettings({ ...settings, frequencyPenalty: parseFloat(e.target.value) })}
                className="input-field"
              />
            </div>

            <div>
              <label className="input-label">Presence Penalty (-2 to 2)</label>
              <input
                type="number"
                step="0.1"
                min="-2"
                max="2"
                value={settings.presencePenalty}
                onChange={(e) => setSettings({ ...settings, presencePenalty: parseFloat(e.target.value) })}
                className="input-field"
              />
            </div>

            <div className="flex items-center pt-4">
              <input
                type="checkbox"
                checked={settings.isActive}
                onChange={(e) => setSettings({ ...settings, isActive: e.target.checked })}
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
              <label className="ml-2 text-sm text-gray-700">Active</label>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="btn-primary px-8"
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AISettings;