const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const chatRoutes = require('./routes/chat');
const intentRoutes = require('./routes/intents');
const analyticsRoutes = require('./routes/analytics');
const widgetRoutes = require('./routes/widget');

const app = express();

// Security middleware
app.use(helmet({ crossOriginEmbedderPolicy: false }));

// CORS configuration
const corsOptions = {
  origin: function (origin, callback) {
    const allowedOrigins = [
      process.env.FRONTEND_URL,
      'http://localhost:3000',
      'http://localhost:5173',
    ];
    // Allow requests with no origin (mobile apps, curl, widget embeds)
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      // Allow all origins for widget endpoint
      callback(null, true);
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Session-ID'],
};
app.use(cors(corsOptions));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: { success: false, message: 'Too many requests, please try again later.' },
});
const chatLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 30,
  message: { success: false, message: 'Too many messages, please slow down.' },
});

app.use('/api/', limiter);
app.use('/api/chat', chatLimiter);

// Body parsing
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));

// Logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), env: process.env.NODE_ENV });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/intents', intentRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/widget', widgetRoutes);

// Serve embeddable widget JS
app.get('/widget.js', (req, res) => {
  res.setHeader('Content-Type', 'application/javascript');
  res.setHeader('Access-Control-Allow-Origin', '*');
  const apiUrl = process.env.API_URL || `http://localhost:${process.env.PORT || 5000}`;
  const widgetScript = `
(function() {
  var config = window.ChatbotConfig || {};
  var apiUrl = '${apiUrl}';
  
  // Load styles
  var style = document.createElement('style');
  style.textContent = \`
    #ai-chatbot-widget { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
    #ai-chatbot-toggle { position: fixed; bottom: 24px; right: 24px; width: 60px; height: 60px; border-radius: 50%; background: \${config.primaryColor || '#6366f1'}; border: none; cursor: pointer; box-shadow: 0 4px 20px rgba(0,0,0,0.3); z-index: 999999; display: flex; align-items: center; justify-content: center; transition: transform 0.2s; }
    #ai-chatbot-toggle:hover { transform: scale(1.1); }
    #ai-chatbot-toggle svg { width: 28px; height: 28px; fill: white; }
    #ai-chatbot-window { position: fixed; bottom: 100px; right: 24px; width: 380px; height: 580px; background: white; border-radius: 16px; box-shadow: 0 20px 60px rgba(0,0,0,0.2); z-index: 999998; display: none; flex-direction: column; overflow: hidden; transition: all 0.3s cubic-bezier(0.34,1.56,0.64,1); transform: scale(0.8); opacity: 0; }
    #ai-chatbot-window.open { display: flex; transform: scale(1); opacity: 1; }
    #chatbot-header { background: \${config.primaryColor || '#6366f1'}; padding: 16px 20px; color: white; display: flex; align-items: center; gap: 12px; }
    #chatbot-header .avatar { width: 40px; height: 40px; border-radius: 50%; background: rgba(255,255,255,0.2); display: flex; align-items: center; justify-content: center; font-size: 20px; }
    #chatbot-header .info h3 { margin: 0; font-size: 15px; font-weight: 600; }
    #chatbot-header .info span { font-size: 12px; opacity: 0.85; }
    #chatbot-header .close-btn { margin-left: auto; background: none; border: none; color: white; cursor: pointer; font-size: 20px; opacity: 0.8; }
    #chatbot-messages { flex: 1; overflow-y: auto; padding: 16px; display: flex; flex-direction: column; gap: 12px; background: #f8f9fc; }
    .chat-msg { display: flex; gap: 8px; max-width: 85%; }
    .chat-msg.user { align-self: flex-end; flex-direction: row-reverse; }
    .chat-msg .bubble { padding: 10px 14px; border-radius: 16px; font-size: 14px; line-height: 1.5; word-break: break-word; }
    .chat-msg.bot .bubble { background: white; color: #1a1a2e; border-bottom-left-radius: 4px; box-shadow: 0 1px 4px rgba(0,0,0,0.08); }
    .chat-msg.user .bubble { background: \${config.primaryColor || '#6366f1'}; color: white; border-bottom-right-radius: 4px; }
    .chat-msg .time { font-size: 10px; color: #9ca3af; margin-top: 4px; text-align: right; }
    .chat-msg.bot .time { text-align: left; }
    .typing-indicator { display: flex; align-items: center; gap: 4px; padding: 10px 14px; background: white; border-radius: 16px; border-bottom-left-radius: 4px; box-shadow: 0 1px 4px rgba(0,0,0,0.08); }
    .typing-indicator span { width: 8px; height: 8px; border-radius: 50%; background: #9ca3af; animation: typing 1.4s infinite; }
    .typing-indicator span:nth-child(2) { animation-delay: 0.2s; }
    .typing-indicator span:nth-child(3) { animation-delay: 0.4s; }
    @keyframes typing { 0%,60%,100% { transform: translateY(0); } 30% { transform: translateY(-6px); } }
    .quick-replies { display: flex; flex-wrap: wrap; gap: 8px; padding: 4px 0; }
    .quick-reply-btn { padding: 6px 14px; border: 1.5px solid \${config.primaryColor || '#6366f1'}; color: \${config.primaryColor || '#6366f1'}; background: white; border-radius: 20px; font-size: 13px; cursor: pointer; transition: all 0.2s; }
    .quick-reply-btn:hover { background: \${config.primaryColor || '#6366f1'}; color: white; }
    #chatbot-input-area { padding: 12px 16px; border-top: 1px solid #e5e7eb; background: white; display: flex; gap: 8px; align-items: flex-end; }
    #chatbot-input { flex: 1; border: 1.5px solid #e5e7eb; border-radius: 24px; padding: 10px 16px; font-size: 14px; resize: none; outline: none; max-height: 100px; font-family: inherit; transition: border-color 0.2s; }
    #chatbot-input:focus { border-color: \${config.primaryColor || '#6366f1'}; }
    #chatbot-send { width: 40px; height: 40px; border-radius: 50%; background: \${config.primaryColor || '#6366f1'}; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: transform 0.2s; flex-shrink: 0; }
    #chatbot-send:hover { transform: scale(1.1); }
    #chatbot-send svg { width: 18px; height: 18px; fill: white; }
    @media (max-width: 480px) { #ai-chatbot-window { width: calc(100vw - 16px); right: 8px; bottom: 90px; height: 70vh; } }
  \`;
  document.head.appendChild(style);

  // Build HTML
  var widget = document.createElement('div');
  widget.id = 'ai-chatbot-widget';
  widget.innerHTML = \`
    <button id="ai-chatbot-toggle" aria-label="Open chat">
      <svg viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>
    </button>
    <div id="ai-chatbot-window" role="dialog" aria-label="Chat window">
      <div id="chatbot-header">
        <div class="avatar">\${config.emoji || '🤖'}</div>
        <div class="info">
          <h3>\${config.botName || 'AI Assistant'}</h3>
          <span>🟢 Online · Typically replies instantly</span>
        </div>
        <button class="close-btn" id="chatbot-close" aria-label="Close chat">✕</button>
      </div>
      <div id="chatbot-messages"></div>
      <div id="chatbot-input-area">
        <textarea id="chatbot-input" placeholder="Type a message..." rows="1" aria-label="Message input"></textarea>
        <button id="chatbot-send" aria-label="Send message">
          <svg viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
        </button>
      </div>
    </div>
  \`;
  document.body.appendChild(widget);

  var sessionId = localStorage.getItem('chatbot_session') || 'sess_' + Math.random().toString(36).slice(2);
  localStorage.setItem('chatbot_session', sessionId);
  var isOpen = false;
  var messages = [];

  function toggleChat() {
    isOpen = !isOpen;
    var win = document.getElementById('ai-chatbot-window');
    if (isOpen) {
      win.classList.add('open');
      if (messages.length === 0) sendWelcome();
      document.getElementById('chatbot-input').focus();
    } else {
      win.classList.remove('open');
    }
  }

  function formatTime(d) {
    return (d || new Date()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function addMessage(text, sender, quickReplies) {
    var msgs = document.getElementById('chatbot-messages');
    var div = document.createElement('div');
    div.className = 'chat-msg ' + sender;
    var repliesHtml = '';
    if (quickReplies && quickReplies.length) {
      repliesHtml = '<div class="quick-replies">' + quickReplies.map(function(r) {
        return '<button class="quick-reply-btn" onclick="window._chatbotSend(\\'' + r.replace(/'/g,'') + '\\')">' + r + '</button>';
      }).join('') + '</div>';
    }
    div.innerHTML = '<div><div class="bubble">' + text + '</div><div class="time">' + formatTime() + '</div>' + repliesHtml + '</div>';
    msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
    messages.push({ role: sender === 'user' ? 'user' : 'assistant', content: text });
  }

  function showTyping() {
    var msgs = document.getElementById('chatbot-messages');
    var div = document.createElement('div');
    div.className = 'chat-msg bot';
    div.id = 'typing-indicator';
    div.innerHTML = '<div class="typing-indicator"><span></span><span></span><span></span></div>';
    msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
  }

  function hideTyping() {
    var t = document.getElementById('typing-indicator');
    if (t) t.remove();
  }

  async function sendMessage(text) {
    if (!text.trim()) return;
    addMessage(text, 'user');
    showTyping();
    try {
      var res = await fetch(apiUrl + '/api/chat/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Session-ID': sessionId },
        body: JSON.stringify({ message: text, sessionId: sessionId, history: messages.slice(-10) })
      });
      var data = await res.json();
      hideTyping();
      if (data.success) {
        addMessage(data.response, 'bot', data.quickReplies);
      } else {
        addMessage('Sorry, I encountered an error. Please try again.', 'bot');
      }
    } catch(e) {
      hideTyping();
      addMessage('I seem to be offline right now. Please try again later.', 'bot');
    }
  }

  function sendWelcome() {
    var msg = config.welcomeMessage || 'Hi there! 👋 How can I help you today?';
    var replies = config.quickReplies || ['Getting Started', 'Features', 'Pricing', 'Support'];
    setTimeout(function() { addMessage(msg, 'bot', replies); }, 500);
  }

  window._chatbotSend = function(text) { sendMessage(text); };

  document.getElementById('ai-chatbot-toggle').addEventListener('click', toggleChat);
  document.getElementById('chatbot-close').addEventListener('click', toggleChat);
  document.getElementById('chatbot-send').addEventListener('click', function() {
    var input = document.getElementById('chatbot-input');
    sendMessage(input.value);
    input.value = '';
    input.style.height = 'auto';
  });
  document.getElementById('chatbot-input').addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      var input = document.getElementById('chatbot-input');
      sendMessage(input.value);
      input.value = '';
      input.style.height = 'auto';
    }
    this.style.height = 'auto';
    this.style.height = Math.min(this.scrollHeight, 100) + 'px';
  });
})();
`;
  res.send(widgetScript);
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message,
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Database connection & server start
const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-chatbot')
  .then(() => {
    console.log('✅ MongoDB connected');
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });

module.exports = app;
