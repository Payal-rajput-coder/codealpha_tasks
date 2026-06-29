import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { RiRobot2Fill } from 'react-icons/ri';
import { IoFlash, IoShield, IoAnalytics, IoCode } from 'react-icons/io5';
import { useTheme } from '../contexts/ThemeContext';
import { HiMoon, HiSun } from 'react-icons/hi';
import ChatWidget from '../components/widget/ChatWidget';

const features = [
  { icon: <IoFlash className="text-2xl text-yellow-500" />, title: 'Instant AI Responses', desc: 'Powered by Google Gemini & OpenAI with retrieval-based fallback for predefined FAQs.' },
  { icon: <IoShield className="text-2xl text-green-500" />, title: 'Secure & Scalable', desc: 'JWT auth, bcrypt, rate limiting, Helmet — production-ready security out of the box.' },
  { icon: <IoAnalytics className="text-2xl text-blue-500" />, title: 'Rich Analytics', desc: 'Track conversations, satisfaction scores, top intents, and AI vs retrieval breakdown.' },
  { icon: <IoCode className="text-2xl text-purple-500" />, title: 'One-Line Embed', desc: 'Add the chatbot to any website with a single <script> tag. Fully customizable.' },
];

export default function HomePage() {
  const { dark, toggle } = useTheme();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-gray-900 dark:via-gray-900 dark:to-indigo-950">
      {/* Nav */}
      <nav className="px-6 py-4 flex items-center justify-between max-w-6xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
            <RiRobot2Fill className="text-white" />
          </div>
          <span className="font-bold text-gray-900 dark:text-white text-lg">ChatBot AI</span>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={toggle} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 transition-colors">
            {dark ? <HiSun className="text-xl" /> : <HiMoon className="text-xl" />}
          </button>
          <Link to="/admin/login" className="btn-primary text-sm">Admin Panel →</Link>
        </div>
      </nav>

      {/* Hero */}
      <div className="max-w-5xl mx-auto px-6 py-20 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <div className="inline-flex items-center gap-2 bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 px-4 py-2 rounded-full text-sm font-medium mb-6 border border-primary-100 dark:border-primary-800">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            Live Demo — Try the chat widget below →
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
            AI Chatbot for<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-500 to-violet-600">Any Website</span>
          </h1>
          <p className="text-xl text-gray-500 dark:text-gray-400 max-w-2xl mx-auto mb-10">
            A production-ready chatbot platform combining retrieval-based FAQ matching with generative AI.
            Deploy in minutes with a single embed script.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link to="/admin/login" className="btn-primary px-6 py-3 text-base">
              Open Admin Dashboard
            </Link>
            <Link to="/embed" className="btn-secondary px-6 py-3 text-base">
              View Embed Docs
            </Link>
          </div>
        </motion.div>

        {/* Feature grid */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-20 text-left"
        >
          {features.map((f, i) => (
            <div key={i} className="card p-6 flex gap-4">
              <div className="w-12 h-12 rounded-xl bg-gray-50 dark:bg-gray-700 flex items-center justify-center flex-shrink-0">
                {f.icon}
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-1">{f.title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{f.desc}</p>
              </div>
            </div>
          ))}
        </motion.div>

        {/* Stack badges */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-16 flex flex-wrap gap-3 justify-center"
        >
          {['React', 'Node.js', 'Express', 'MongoDB', 'Google Gemini', 'OpenAI', 'JWT', 'Tailwind CSS'].map(t => (
            <span key={t} className="px-3 py-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full text-xs font-medium text-gray-600 dark:text-gray-400 shadow-sm">
              {t}
            </span>
          ))}
        </motion.div>
      </div>

      {/* Live chat widget demo */}
      <ChatWidget
        botName="ChatBot AI Demo"
        welcomeMessage="Hi! 👋 I'm a live demo. Ask me anything about pricing, features, or support!"
        quickReplies={['What are your features?', 'Pricing info', 'How to integrate?', 'Support']}
      />
    </div>
  );
}
