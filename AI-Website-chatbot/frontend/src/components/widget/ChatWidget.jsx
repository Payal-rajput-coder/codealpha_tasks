import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { IoChatbubbleEllipses, IoClose, IoPaperPlane, IoThumbsUp, IoThumbsDown } from 'react-icons/io5';
import { RiRobot2Fill } from 'react-icons/ri';
import api from '../../services/api';
import { v4 as uuidv4 } from 'uuid';

const SESSION_KEY = 'chatbot_session_id';

function formatTime(date) {
  return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function TypingIndicator() {
  return (
    <div className="flex items-end gap-2 max-w-[85%]">
      <div className="w-7 h-7 rounded-full bg-primary-500 flex items-center justify-center flex-shrink-0">
        <RiRobot2Fill className="text-white text-xs" />
      </div>
      <div className="bg-white dark:bg-gray-700 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm">
        <div className="flex gap-1 items-center h-4">
          <span className="typing-dot w-2 h-2 rounded-full bg-gray-400 dark:bg-gray-300 block" />
          <span className="typing-dot w-2 h-2 rounded-full bg-gray-400 dark:bg-gray-300 block" />
          <span className="typing-dot w-2 h-2 rounded-full bg-gray-400 dark:bg-gray-300 block" />
        </div>
      </div>
    </div>
  );
}

function Message({ msg, onFeedback }) {
  const isUser = msg.role === 'user';
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex items-end gap-2 ${isUser ? 'flex-row-reverse' : ''} max-w-[88%] ${isUser ? 'self-end' : 'self-start'}`}
    >
      {!isUser && (
        <div className="w-7 h-7 rounded-full bg-primary-500 flex items-center justify-center flex-shrink-0 mb-5">
          <RiRobot2Fill className="text-white text-xs" />
        </div>
      )}
      <div>
        <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
          isUser
            ? 'bg-primary-500 text-white rounded-br-sm'
            : 'bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 shadow-sm rounded-bl-sm'
        }`}>
          {msg.content}
        </div>
        <div className={`flex items-center gap-2 mt-1 ${isUser ? 'flex-row-reverse' : ''}`}>
          <span className="text-[10px] text-gray-400 dark:text-gray-500">{formatTime(msg.timestamp)}</span>
          {!isUser && msg.responseType && (
            <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-medium ${
              msg.responseType === 'ai'
                ? 'bg-violet-100 text-violet-600 dark:bg-violet-900/30 dark:text-violet-400'
                : msg.responseType === 'retrieval'
                ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400'
                : 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400'
            }`}>
              {msg.responseType === 'ai' ? 'AI' : msg.responseType === 'retrieval' ? 'FAQ' : 'fallback'}
            </span>
          )}
          {!isUser && onFeedback && (
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={() => onFeedback('positive', msg.id)} className="text-gray-300 hover:text-green-500 transition-colors">
                <IoThumbsUp className="text-xs" />
              </button>
              <button onClick={() => onFeedback('negative', msg.id)} className="text-gray-300 hover:text-red-500 transition-colors">
                <IoThumbsDown className="text-xs" />
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export default function ChatWidget({
  primaryColor = '#6366f1',
  botName = 'AI Assistant',
  welcomeMessage = 'Hi there! 👋 How can I help you today?',
  quickReplies: defaultQuickReplies = ['Features', 'Pricing', 'Support', 'Contact'],
  position = 'bottom-right',
}) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [sessionId] = useState(() => {
    let sid = localStorage.getItem(SESSION_KEY);
    if (!sid) { sid = uuidv4(); localStorage.setItem(SESSION_KEY, sid); }
    return sid;
  });
  const [quickReplies, setQuickReplies] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const historyRef = useRef([]);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => { scrollToBottom(); }, [messages, typing]);

  useEffect(() => {
    if (open) {
      setUnreadCount(0);
      setTimeout(() => inputRef.current?.focus(), 300);
      if (messages.length === 0) {
        setTimeout(() => {
          const welcomeMsg = {
            id: uuidv4(), role: 'assistant', content: welcomeMessage,
            timestamp: new Date(), responseType: 'retrieval',
          };
          setMessages([welcomeMsg]);
          setQuickReplies(defaultQuickReplies);
        }, 500);
      }
    }
  }, [open]);

  const sendMessage = useCallback(async (text) => {
    const msgText = (text || input).trim();
    if (!msgText) return;

    setInput('');
    setQuickReplies([]);

    const userMsg = { id: uuidv4(), role: 'user', content: msgText, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    historyRef.current = [...historyRef.current, { role: 'user', content: msgText }];
    setTyping(true);

    try {
      const { data } = await api.post('/chat/message', {
        message: msgText,
        sessionId,
        history: historyRef.current.slice(-10),
      });

      const botMsg = {
        id: uuidv4(), role: 'assistant', content: data.response,
        timestamp: new Date(), responseType: data.responseType,
      };
      setMessages(prev => [...prev, botMsg]);
      historyRef.current = [...historyRef.current, { role: 'assistant', content: data.response }];
      if (data.quickReplies?.length) setQuickReplies(data.quickReplies);
      if (!open) setUnreadCount(c => c + 1);
    } catch {
      const errMsg = {
        id: uuidv4(), role: 'assistant',
        content: "I'm having trouble connecting. Please try again in a moment.",
        timestamp: new Date(), responseType: 'fallback',
      };
      setMessages(prev => [...prev, errMsg]);
    } finally {
      setTyping(false);
    }
  }, [input, sessionId, open]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const positionClass = position === 'bottom-left'
    ? 'bottom-6 left-6'
    : 'bottom-6 right-6';

  return (
    <div className={`fixed ${positionClass} z-50 flex flex-col items-end gap-3`}>
      {/* Chat window */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="w-[380px] max-w-[calc(100vw-2rem)] h-[560px] max-h-[calc(100vh-120px)] flex flex-col rounded-2xl shadow-2xl overflow-hidden bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700"
          >
            {/* Header */}
            <div className="px-4 py-3 flex items-center gap-3 flex-shrink-0" style={{ background: primaryColor }}>
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                <RiRobot2Fill className="text-white text-xl" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-white font-semibold text-sm leading-tight">{botName}</h3>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                  <span className="text-white/80 text-xs">Online · Typically instant</span>
                </div>
              </div>
              <button onClick={() => setOpen(false)} className="text-white/80 hover:text-white hover:bg-white/10 p-1.5 rounded-lg transition-colors">
                <IoClose className="text-lg" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 bg-gray-50 dark:bg-gray-900/50">
              {messages.map(msg => (
                <div key={msg.id} className="group">
                  <Message msg={msg} />
                </div>
              ))}
              {typing && <TypingIndicator />}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick replies */}
            <AnimatePresence>
              {quickReplies.length > 0 && !typing && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="px-4 py-2 flex flex-wrap gap-2 border-t border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800"
                >
                  {quickReplies.map((r, i) => (
                    <button
                      key={i}
                      onClick={() => sendMessage(r)}
                      className="text-xs px-3 py-1.5 rounded-full border transition-all duration-150 hover:text-white"
                      style={{ borderColor: primaryColor, color: primaryColor }}
                      onMouseEnter={e => { e.target.style.background = primaryColor; e.target.style.color = 'white'; }}
                      onMouseLeave={e => { e.target.style.background = 'transparent'; e.target.style.color = primaryColor; }}
                    >
                      {r}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Input */}
            <div className="p-3 flex gap-2 items-end border-t border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 flex-shrink-0">
              <textarea
                ref={inputRef}
                value={input}
                onChange={e => { setInput(e.target.value); e.target.style.height = 'auto'; e.target.style.height = Math.min(e.target.scrollHeight, 96) + 'px'; }}
                onKeyDown={handleKeyDown}
                placeholder="Type a message..."
                rows={1}
                className="flex-1 resize-none rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-800 dark:text-gray-100 px-3 py-2.5 focus:outline-none focus:ring-2 focus:border-transparent placeholder-gray-400 dark:placeholder-gray-500 transition-all max-h-24"
                style={{ '--tw-ring-color': primaryColor }}
              />
              <button
                onClick={() => sendMessage()}
                disabled={!input.trim() || typing}
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed hover:brightness-90"
                style={{ background: primaryColor }}
              >
                <IoPaperPlane className="text-white text-base" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toggle button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen(o => !o)}
        className="w-14 h-14 rounded-full shadow-lg flex items-center justify-center relative transition-all"
        style={{ background: primaryColor }}
        aria-label="Toggle chat"
      >
        <AnimatePresence mode="wait">
          {open ? (
            <motion.span key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
              <IoClose className="text-white text-2xl" />
            </motion.span>
          ) : (
            <motion.span key="chat" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }}>
              <IoChatbubbleEllipses className="text-white text-2xl" />
            </motion.span>
          )}
        </AnimatePresence>
        {unreadCount > 0 && !open && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </motion.button>
    </div>
  );
}
