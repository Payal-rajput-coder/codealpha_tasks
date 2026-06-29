import React from 'react';
import { Link } from 'react-router-dom';
import { IoArrowBack } from 'react-icons/io5';
import ChatWidget from '../components/widget/ChatWidget';

export default function EmbedPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      <div className="max-w-4xl mx-auto px-6 py-12">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 mb-8">
          <IoArrowBack /> Back to Home
        </Link>

        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Widget Embed Demo</h1>
        <p className="text-gray-500 dark:text-gray-400 mb-10">
          This page demonstrates the chatbot widget embedded on a sample website. The floating button is live in the bottom-right corner.
        </p>

        <div className="prose dark:prose-invert max-w-none">
          <h2>Sample Website Content</h2>
          <p>
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
            Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
          </p>
          <h3>About Our Product</h3>
          <p>
            Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.
            Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.
          </p>
        </div>
      </div>

      <ChatWidget
        botName="Support Bot"
        welcomeMessage="Welcome to the embed demo! 🎉 I'm a live chatbot embedded on this page."
        quickReplies={['How does this work?', 'Pricing', 'Get Started']}
      />
    </div>
  );
}
