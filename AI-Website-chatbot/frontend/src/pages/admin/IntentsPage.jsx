import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { IoAdd, IoSearch, IoPencil, IoTrash, IoClose, IoCheckmark, IoFilter } from 'react-icons/io5';
import api from '../../services/api';

const CATEGORIES = ['greeting', 'farewell', 'thanks', 'faq', 'support', 'sales', 'general', 'fallback'];
const CATEGORY_COLORS = {
  greeting: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  farewell: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  thanks: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  faq: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  support: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  sales: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
  general: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
  fallback: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
};

const emptyForm = {
  tag: '', displayName: '', category: 'general', priority: 0,
  patterns: '', responses: '', quickReplies: '', isActive: true,
};

function IntentModal({ intent, onClose, onSave }) {
  const [form, setForm] = useState(intent ? {
    ...intent,
    patterns: intent.patterns.join('\n'),
    responses: intent.responses.join('\n'),
    quickReplies: (intent.quickReplies || []).join('\n'),
  } : emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const set = (field, val) => setForm(f => ({ ...f, [field]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = {
        ...form,
        patterns: form.patterns.split('\n').map(s => s.trim()).filter(Boolean),
        responses: form.responses.split('\n').map(s => s.trim()).filter(Boolean),
        quickReplies: form.quickReplies.split('\n').map(s => s.trim()).filter(Boolean),
        priority: Number(form.priority) || 0,
      };
      if (payload.patterns.length === 0) { setError('At least one pattern is required.'); return; }
      if (payload.responses.length === 0) { setError('At least one response is required.'); return; }
      await onSave(payload, intent?._id);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save intent.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
      >
        <div className="sticky top-0 bg-white dark:bg-gray-800 px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between z-10">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">{intent ? 'Edit Intent' : 'New Intent'}</h2>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500">
            <IoClose className="text-xl" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm">{error}</div>}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Tag <span className="text-red-500">*</span></label>
              <input value={form.tag} onChange={e => set('tag', e.target.value.toLowerCase().replace(/\s+/g, '_'))}
                className="input" placeholder="e.g. pricing_info" required disabled={!!intent} />
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Unique identifier (lowercase, underscores)</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Display Name <span className="text-red-500">*</span></label>
              <input value={form.displayName} onChange={e => set('displayName', e.target.value)}
                className="input" placeholder="e.g. Pricing Info" required />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Category</label>
              <select value={form.category} onChange={e => set('category', e.target.value)} className="input">
                {CATEGORIES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Priority (higher = matched first)</label>
              <input type="number" value={form.priority} onChange={e => set('priority', e.target.value)}
                className="input" min={0} max={100} />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Patterns <span className="text-red-500">*</span>
              <span className="ml-2 text-xs text-gray-400 font-normal">(one per line)</span>
            </label>
            <textarea value={form.patterns} onChange={e => set('patterns', e.target.value)}
              className="input h-28 resize-none font-mono text-xs"
              placeholder={"hello\nhi there\ngood morning\nhey"} required />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Responses <span className="text-red-500">*</span>
              <span className="ml-2 text-xs text-gray-400 font-normal">(one per line — randomly selected)</span>
            </label>
            <textarea value={form.responses} onChange={e => set('responses', e.target.value)}
              className="input h-32 resize-none text-sm"
              placeholder={"Hello! How can I help you today?\nHi there! What can I do for you?"} required />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Quick Reply Buttons
              <span className="ml-2 text-xs text-gray-400 font-normal">(one per line, optional)</span>
            </label>
            <textarea value={form.quickReplies} onChange={e => set('quickReplies', e.target.value)}
              className="input h-20 resize-none text-sm"
              placeholder={"Learn More\nSee Pricing\nContact Us"} />
          </div>

          <div className="flex items-center gap-3">
            <button type="button" onClick={() => set('isActive', !form.isActive)}
              className={`relative w-10 h-6 rounded-full transition-colors ${form.isActive ? 'bg-primary-500' : 'bg-gray-300 dark:bg-gray-600'}`}>
              <span className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.isActive ? 'translate-x-4' : ''}`} />
            </button>
            <span className="text-sm text-gray-700 dark:text-gray-300">Intent active</span>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">
              {saving ? 'Saving...' : (intent ? 'Update Intent' : 'Create Intent')}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export default function IntentsPage() {
  const [intents, setIntents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [modal, setModal] = useState(null); // null | 'new' | intent object
  const [deleteId, setDeleteId] = useState(null);
  const [toastMsg, setToastMsg] = useState('');

  const showToast = (msg) => { setToastMsg(msg); setTimeout(() => setToastMsg(''), 3000); };

  const fetchIntents = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 15 });
      if (search) params.set('search', search);
      if (categoryFilter) params.set('category', categoryFilter);
      const { data } = await api.get(`/intents?${params}`);
      setIntents(data.intents);
      setTotal(data.total);
      setPages(data.pages);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter, page]);

  useEffect(() => { fetchIntents(); }, [fetchIntents]);

  useEffect(() => { setPage(1); }, [search, categoryFilter]);

  const handleSave = async (payload, id) => {
    if (id) {
      await api.put(`/intents/${id}`, payload);
      showToast('Intent updated successfully.');
    } else {
      await api.post('/intents', payload);
      showToast('Intent created successfully.');
    }
    fetchIntents();
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/intents/${deleteId}`);
      showToast('Intent deleted.');
      setDeleteId(null);
      fetchIntents();
    } catch { /* ignore */ }
  };

  return (
    <div className="space-y-5 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Intents & FAQs</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{total} total intents</p>
        </div>
        <button onClick={() => setModal('new')} className="btn-primary flex items-center gap-2 self-start sm:self-auto">
          <IoAdd className="text-lg" /> New Intent
        </button>
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <IoSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            className="input pl-9" placeholder="Search intents, patterns..." />
        </div>
        <div className="relative sm:w-44">
          <IoFilter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} className="input pl-9 appearance-none">
            <option value="">All Categories</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-40">
            <div className="w-6 h-6 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : intents.length === 0 ? (
          <div className="text-center py-16 text-gray-400 dark:text-gray-500">
            <p className="text-4xl mb-3">📂</p>
            <p className="font-medium">No intents found</p>
            <p className="text-sm mt-1">Create your first intent to get started.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/30">
                  <th className="text-left px-5 py-3 font-semibold text-gray-600 dark:text-gray-400">Intent</th>
                  <th className="text-left px-5 py-3 font-semibold text-gray-600 dark:text-gray-400 hidden md:table-cell">Category</th>
                  <th className="text-left px-5 py-3 font-semibold text-gray-600 dark:text-gray-400 hidden lg:table-cell">Patterns</th>
                  <th className="text-center px-5 py-3 font-semibold text-gray-600 dark:text-gray-400 hidden sm:table-cell">Usage</th>
                  <th className="text-center px-5 py-3 font-semibold text-gray-600 dark:text-gray-400">Status</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
                {intents.map(intent => (
                  <tr key={intent._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/20 transition-colors">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-gray-900 dark:text-white">{intent.displayName}</p>
                      <p className="text-xs text-gray-400 dark:text-gray-500 font-mono mt-0.5">{intent.tag}</p>
                    </td>
                    <td className="px-5 py-3.5 hidden md:table-cell">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${CATEGORY_COLORS[intent.category] || CATEGORY_COLORS.general}`}>
                        {intent.category}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 hidden lg:table-cell">
                      <p className="text-gray-600 dark:text-gray-400 text-xs line-clamp-1">
                        {intent.patterns.slice(0, 3).join(', ')}{intent.patterns.length > 3 ? ` +${intent.patterns.length - 3} more` : ''}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-center hidden sm:table-cell">
                      <span className="text-gray-600 dark:text-gray-400 font-medium">{intent.usageCount}</span>
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <span className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full font-medium ${
                        intent.isActive
                          ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                          : 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400'
                      }`}>
                        {intent.isActive ? <><span className="w-1.5 h-1.5 bg-green-500 rounded-full" />Active</> : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => setModal(intent)} className="p-2 rounded-lg hover:bg-primary-50 dark:hover:bg-primary-900/20 text-gray-400 hover:text-primary-500 transition-colors">
                          <IoPencil className="text-sm" />
                        </button>
                        <button onClick={() => setDeleteId(intent._id)} className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-gray-400 hover:text-red-500 transition-colors">
                          <IoTrash className="text-sm" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pages > 1 && (
          <div className="px-5 py-3 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between">
            <span className="text-xs text-gray-400 dark:text-gray-500">Page {page} of {pages}</span>
            <div className="flex gap-2">
              <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="btn-secondary text-xs px-3 py-1.5 disabled:opacity-40">Prev</button>
              <button disabled={page >= pages} onClick={() => setPage(p => p + 1)} className="btn-secondary text-xs px-3 py-1.5 disabled:opacity-40">Next</button>
            </div>
          </div>
        )}
      </div>

      {/* Modal */}
      <AnimatePresence>
        {modal && (
          <IntentModal
            intent={modal === 'new' ? null : modal}
            onClose={() => setModal(null)}
            onSave={handleSave}
          />
        )}
      </AnimatePresence>

      {/* Delete confirm */}
      <AnimatePresence>
        {deleteId && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
              className="card p-6 max-w-sm w-full">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Delete Intent?</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-5">This action cannot be undone. All associated data will be removed.</p>
              <div className="flex gap-3">
                <button onClick={() => setDeleteId(null)} className="btn-secondary flex-1">Cancel</button>
                <button onClick={handleDelete} className="flex-1 bg-red-500 hover:bg-red-600 text-white font-medium px-4 py-2 rounded-lg transition-colors">Delete</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Toast */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 right-6 bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-4 py-3 rounded-xl shadow-lg text-sm flex items-center gap-2 z-50">
            <IoCheckmark className="text-green-400 dark:text-green-600 text-base" /> {toastMsg}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
