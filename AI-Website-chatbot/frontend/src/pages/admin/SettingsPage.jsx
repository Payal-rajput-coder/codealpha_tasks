import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { IoSave, IoCode, IoCopy, IoCheckmark, IoKey } from 'react-icons/io5';
import api from '../../services/api';

const API_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

function CodeBlock({ code }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="relative">
      <pre className="bg-gray-900 dark:bg-black text-green-400 text-xs p-4 rounded-xl overflow-x-auto leading-relaxed whitespace-pre-wrap">{code}</pre>
      <button onClick={copy} className="absolute top-3 right-3 p-1.5 rounded-lg bg-gray-700 hover:bg-gray-600 text-gray-300 transition-colors flex items-center gap-1 text-xs">
        {copied ? <><IoCheckmark className="text-green-400" /> Copied!</> : <><IoCopy /> Copy</>}
      </button>
    </div>
  );
}

export default function SettingsPage() {
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState('');
  const [pwLoading, setPwLoading] = useState(false);

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    setPwError(''); setPwSuccess('');
    if (pwForm.newPassword !== pwForm.confirm) { setPwError('New passwords do not match.'); return; }
    if (pwForm.newPassword.length < 6) { setPwError('New password must be at least 6 characters.'); return; }
    setPwLoading(true);
    try {
      await api.put('/auth/update-password', { currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      setPwSuccess('Password updated successfully.');
      setPwForm({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      setPwError(err.response?.data?.message || 'Failed to update password.');
    } finally {
      setPwLoading(false);
    }
  };

  const embedCode = `<!-- AI Chatbot Widget -->
<script>
  window.ChatbotConfig = {
    botName: 'AI Assistant',
    primaryColor: '#6366f1',
    welcomeMessage: 'Hi! 👋 How can I help you today?',
    quickReplies: ['Features', 'Pricing', 'Support'],
    emoji: '🤖',
  };
</script>
<script src="${API_URL}/widget.js" async></script>`;

  const reactCode = `import ChatWidget from './ChatWidget';

// In your React app:
<ChatWidget
  botName="AI Assistant"
  primaryColor="#6366f1"
  welcomeMessage="Hi! 👋 How can I help you today?"
  quickReplies={['Features', 'Pricing', 'Support']}
/>`;

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Manage your chatbot configuration and account</p>
      </div>

      {/* Embed code */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="card p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
            <IoCode className="text-blue-600 dark:text-blue-400 text-lg" />
          </div>
          <div>
            <h2 className="font-bold text-gray-900 dark:text-white">Website Integration</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">Embed the chatbot widget on any website</p>
          </div>
        </div>

        <div>
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">HTML/JavaScript Embed</p>
          <CodeBlock code={embedCode} />
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">Add this snippet before the closing <code className="bg-gray-100 dark:bg-gray-700 px-1 rounded">&lt;/body&gt;</code> tag of any HTML page.</p>
        </div>

        <div>
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">React Component</p>
          <CodeBlock code={reactCode} />
        </div>
      </motion.div>

      {/* API Info */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="card p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-violet-100 dark:bg-violet-900/30 rounded-xl flex items-center justify-center">
            <IoKey className="text-violet-600 dark:text-violet-400 text-lg" />
          </div>
          <div>
            <h2 className="font-bold text-gray-900 dark:text-white">API Endpoints</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">REST API reference for developers</p>
          </div>
        </div>

        <div className="space-y-2">
          {[
            { method: 'POST', path: '/api/chat/message', desc: 'Send a chat message' },
            { method: 'GET', path: '/api/intents', desc: 'List all intents (admin)' },
            { method: 'POST', path: '/api/intents', desc: 'Create an intent (admin)' },
            { method: 'PUT', path: '/api/intents/:id', desc: 'Update an intent (admin)' },
            { method: 'DELETE', path: '/api/intents/:id', desc: 'Delete an intent (admin)' },
            { method: 'GET', path: '/api/analytics/dashboard', desc: 'Dashboard stats (admin)' },
            { method: 'GET', path: '/widget.js', desc: 'Embeddable widget script (public)' },
          ].map((ep, i) => (
            <div key={i} className="flex items-center gap-3 p-2.5 rounded-lg bg-gray-50 dark:bg-gray-700/30">
              <span className={`text-xs font-bold px-2 py-0.5 rounded font-mono flex-shrink-0 ${
                ep.method === 'GET' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                ep.method === 'POST' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                ep.method === 'PUT' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
              }`}>{ep.method}</span>
              <code className="text-xs text-gray-700 dark:text-gray-300 font-mono flex-1">{ep.path}</code>
              <span className="text-xs text-gray-400 hidden sm:block">{ep.desc}</span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Change Password */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card p-6">
        <h2 className="font-bold text-gray-900 dark:text-white mb-4">Change Password</h2>

        {pwError && <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm">{pwError}</div>}
        {pwSuccess && <div className="mb-4 p-3 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-600 dark:text-green-400 text-sm">{pwSuccess}</div>}

        <form onSubmit={handlePasswordUpdate} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Current Password</label>
            <input type="password" value={pwForm.currentPassword} onChange={e => setPwForm(f => ({ ...f, currentPassword: e.target.value }))}
              className="input" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">New Password</label>
            <input type="password" value={pwForm.newPassword} onChange={e => setPwForm(f => ({ ...f, newPassword: e.target.value }))}
              className="input" required minLength={6} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Confirm New Password</label>
            <input type="password" value={pwForm.confirm} onChange={e => setPwForm(f => ({ ...f, confirm: e.target.value }))}
              className="input" required />
          </div>
          <button type="submit" disabled={pwLoading} className="btn-primary flex items-center gap-2">
            <IoSave /> {pwLoading ? 'Saving...' : 'Update Password'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
