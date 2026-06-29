import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { IoChatbubbles, IoClose, IoTime, IoStar, IoCheckmarkCircle } from 'react-icons/io5';
import { RiRobot2Fill } from 'react-icons/ri';
import api from '../../services/api';

function formatDate(d) {
  return new Date(d).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function SessionDetail({ sessionId, onClose }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/chat/session/${sessionId}`)
      .then(r => setSession(r.data.session))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [sessionId]);

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-end p-0 sm:p-4">
      <motion.div
        initial={{ x: 400, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 400, opacity: 0 }}
        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
        className="bg-white dark:bg-gray-800 w-full sm:w-[480px] h-full sm:h-auto sm:max-h-[90vh] sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between flex-shrink-0">
          <div>
            <h3 className="font-bold text-gray-900 dark:text-white text-base">Conversation</h3>
            <p className="text-xs text-gray-400 font-mono mt-0.5 truncate">{sessionId}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500">
            <IoClose className="text-xl" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50 dark:bg-gray-900/50">
          {loading ? (
            <div className="flex items-center justify-center h-40">
              <div className="w-6 h-6 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : !session ? (
            <p className="text-center text-gray-400 py-10">Session not found.</p>
          ) : session.messages.map((msg, i) => {
            const isUser = msg.role === 'user';
            return (
              <div key={i} className={`flex gap-2 ${isUser ? 'flex-row-reverse' : ''} items-end max-w-[88%] ${isUser ? 'ml-auto' : ''}`}>
                {!isUser && (
                  <div className="w-7 h-7 rounded-full bg-primary-500 flex items-center justify-center flex-shrink-0">
                    <RiRobot2Fill className="text-white text-xs" />
                  </div>
                )}
                <div>
                  <div className={`px-3.5 py-2.5 rounded-2xl text-sm whitespace-pre-wrap leading-relaxed ${
                    isUser
                      ? 'bg-primary-500 text-white rounded-br-sm'
                      : 'bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 shadow-sm rounded-bl-sm'
                  }`}>
                    {msg.content}
                  </div>
                  <div className={`flex gap-2 mt-1 items-center ${isUser ? 'flex-row-reverse' : ''}`}>
                    <span className="text-[10px] text-gray-400">{formatDate(msg.timestamp)}</span>
                    {!isUser && msg.responseType && (
                      <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-medium ${
                        msg.responseType === 'ai'
                          ? 'bg-violet-100 text-violet-600 dark:bg-violet-900/30 dark:text-violet-400'
                          : 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400'
                      }`}>
                        {msg.responseType === 'ai' ? 'AI' : 'FAQ'}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {session && (
          <div className="px-5 py-3 border-t border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 flex gap-4 text-xs text-gray-500 dark:text-gray-400">
            <span className="flex items-center gap-1"><IoChatbubbles /> {session.totalMessages} msgs</span>
            {session.satisfaction && <span className="flex items-center gap-1"><IoStar className="text-yellow-500" /> {session.satisfaction}/5</span>}
            {session.isResolved && <span className="flex items-center gap-1 text-green-500"><IoCheckmarkCircle /> Resolved</span>}
          </div>
        )}
      </motion.div>
    </div>
  );
}

export default function ConversationsPage() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [selected, setSelected] = useState(null);

  const fetchSessions = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/analytics/conversations?page=${page}&limit=15`);
      setSessions(data.sessions);
      setTotal(data.total);
      setPages(data.pages);
    } catch { /* ignore */ }
    finally { setLoading(false); }
  }, [page]);

  useEffect(() => { fetchSessions(); }, [fetchSessions]);

  const getSatisfactionColor = (s) => {
    if (!s) return 'text-gray-300 dark:text-gray-600';
    if (s >= 4) return 'text-green-500';
    if (s >= 3) return 'text-yellow-500';
    return 'text-red-500';
  };

  return (
    <div className="space-y-5 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Conversations</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{total} total sessions — click a row to view transcript</p>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-40">
            <div className="w-6 h-6 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : sessions.length === 0 ? (
          <div className="text-center py-16 text-gray-400 dark:text-gray-500">
            <p className="text-4xl mb-3">💬</p>
            <p className="font-medium">No conversations yet</p>
            <p className="text-sm mt-1">Conversations will appear here once users start chatting.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/30">
                  <th className="text-left px-5 py-3 font-semibold text-gray-600 dark:text-gray-400">Session</th>
                  <th className="text-center px-5 py-3 font-semibold text-gray-600 dark:text-gray-400 hidden sm:table-cell">Messages</th>
                  <th className="text-center px-5 py-3 font-semibold text-gray-600 dark:text-gray-400 hidden md:table-cell">AI / FAQ</th>
                  <th className="text-center px-5 py-3 font-semibold text-gray-600 dark:text-gray-400 hidden lg:table-cell">Rating</th>
                  <th className="text-left px-5 py-3 font-semibold text-gray-600 dark:text-gray-400 hidden xl:table-cell">Last Activity</th>
                  <th className="text-center px-5 py-3 font-semibold text-gray-600 dark:text-gray-400">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
                {sessions.map(s => (
                  <tr
                    key={s._id}
                    onClick={() => setSelected(s.sessionId)}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700/20 cursor-pointer transition-colors"
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-mono text-xs text-gray-700 dark:text-gray-300 truncate max-w-[160px]">{s.sessionId}</p>
                      <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
                        <IoTime className="text-xs" /> {formatDate(s.createdAt)}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-center hidden sm:table-cell">
                      <span className="font-medium text-gray-700 dark:text-gray-300">{s.totalMessages}</span>
                    </td>
                    <td className="px-5 py-3.5 text-center hidden md:table-cell">
                      <div className="flex items-center justify-center gap-1.5 text-xs">
                        <span className="bg-violet-100 text-violet-600 dark:bg-violet-900/30 dark:text-violet-400 px-2 py-0.5 rounded-full font-medium">{s.aiResponseCount || 0} AI</span>
                        <span className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 px-2 py-0.5 rounded-full font-medium">{s.retrievalResponseCount || 0} FAQ</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-center hidden lg:table-cell">
                      <span className={`font-bold ${getSatisfactionColor(s.satisfaction)}`}>
                        {s.satisfaction ? `${s.satisfaction}★` : '—'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 hidden xl:table-cell">
                      <span className="text-xs text-gray-400 dark:text-gray-500">{formatDate(s.lastActivity)}</span>
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                        s.isResolved
                          ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                          : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                      }`}>
                        {s.isResolved ? 'Resolved' : 'Active'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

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

      <AnimatePresence>
        {selected && <SessionDetail sessionId={selected} onClose={() => setSelected(null)} />}
      </AnimatePresence>
    </div>
  );
}
