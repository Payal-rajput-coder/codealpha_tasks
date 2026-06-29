require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Intent = require('../models/Intent');

const sampleIntents = [
  {
    tag: 'greeting',
    displayName: 'Greeting',
    category: 'greeting',
    priority: 10,
    patterns: ['hello', 'hi', 'hey', 'good morning', 'good evening', 'good afternoon', 'howdy', 'whats up', 'greetings', 'hiya'],
    responses: [
      "Hello! 👋 Welcome! How can I assist you today?",
      "Hi there! Great to see you. What can I help you with?",
      "Hey! I'm your AI assistant. What would you like to know?",
    ],
    quickReplies: ['Tell me more', 'Features', 'Pricing', 'Support'],
  },
  {
    tag: 'farewell',
    displayName: 'Farewell',
    category: 'farewell',
    priority: 10,
    patterns: ['bye', 'goodbye', 'see you', 'later', 'take care', 'good night', 'cya', 'ttyl', 'farewell', 'have a good day'],
    responses: [
      "Goodbye! Have a wonderful day! 👋",
      "See you later! Don't hesitate to come back if you need help.",
      "Take care! It was great chatting with you. 😊",
    ],
    quickReplies: [],
  },
  {
    tag: 'thanks',
    displayName: 'Thank You',
    category: 'thanks',
    priority: 9,
    patterns: ['thank you', 'thanks', 'thank u', 'thx', 'ty', 'appreciate it', 'many thanks', 'grateful', 'cheers'],
    responses: [
      "You're very welcome! Is there anything else I can help you with?",
      "Happy to help! 😊 Let me know if you have more questions.",
      "Anytime! That's what I'm here for.",
    ],
    quickReplies: ['Ask another question', 'No, thanks'],
  },
  {
    tag: 'features',
    displayName: 'Product Features',
    category: 'faq',
    priority: 8,
    patterns: ['features', 'what can you do', 'capabilities', 'what do you offer', 'tell me about features', 'what is included', 'product features', 'functionality'],
    responses: [
      "Our platform offers: ✨\n• AI-powered conversations\n• 24/7 availability\n• Multi-language support\n• Analytics dashboard\n• Easy website integration\n\nWould you like to know more about any specific feature?",
      "We offer a comprehensive suite of features including smart AI responses, real-time chat, analytics, and seamless website integration. What interests you most?",
    ],
    quickReplies: ['Pricing', 'Integration', 'Get Started'],
  },
  {
    tag: 'pricing',
    displayName: 'Pricing',
    category: 'sales',
    priority: 8,
    patterns: ['pricing', 'cost', 'how much', 'price', 'subscription', 'plans', 'free trial', 'paid plan', 'charge', 'fee'],
    responses: [
      "We offer flexible pricing plans:\n\n💚 **Free** - Up to 100 chats/month\n💙 **Pro** - $29/mo - Unlimited chats + AI\n💜 **Enterprise** - Custom pricing\n\nAll plans include a 14-day free trial! Want to get started?",
      "Our pricing starts at $29/month for the Pro plan which includes unlimited conversations and AI responses. We also have a free tier to get you started!",
    ],
    quickReplies: ['Start Free Trial', 'Compare Plans', 'Contact Sales'],
  },
  {
    tag: 'support',
    displayName: 'Support',
    category: 'support',
    priority: 7,
    patterns: ['support', 'help', 'problem', 'issue', 'bug', 'not working', 'error', 'trouble', 'contact support', 'need help'],
    responses: [
      "I'm here to help! 🛠️ You can:\n• Browse our documentation at docs.example.com\n• Email us at support@example.com\n• Call us: +1 (555) 123-4567\n\nOr describe your issue here and I'll do my best to assist!",
      "For support, please reach out to our team at support@example.com or describe your issue here. Our average response time is under 2 hours.",
    ],
    quickReplies: ['Email Support', 'Live Chat', 'Documentation'],
  },
  {
    tag: 'contact',
    displayName: 'Contact Us',
    category: 'faq',
    priority: 7,
    patterns: ['contact', 'reach you', 'get in touch', 'phone number', 'email address', 'office', 'location', 'address', 'call you'],
    responses: [
      "You can reach us through:\n\n📧 Email: hello@example.com\n📞 Phone: +1 (555) 123-4567\n💬 Live Chat: Available 9am-6pm EST\n📍 Office: 123 Tech Street, San Francisco, CA\n\nWe'd love to hear from you!",
    ],
    quickReplies: ['Send Email', 'Schedule Call'],
  },
  {
    tag: 'integration',
    displayName: 'Website Integration',
    category: 'faq',
    priority: 6,
    patterns: ['integrate', 'embed', 'install', 'add to website', 'implementation', 'setup', 'widget', 'code snippet', 'javascript'],
    responses: [
      "Integrating is super easy! Just add this snippet before </body>:\n\n```html\n<script src=\"https://yourapp.com/widget.js\"></script>\n```\n\nThat's it! The chatbot will appear on your site. Want detailed docs?",
    ],
    quickReplies: ['View Documentation', 'Watch Tutorial', 'Need Help?'],
  },
  {
    tag: 'about',
    displayName: 'About Us',
    category: 'faq',
    priority: 5,
    patterns: ['about', 'who are you', 'what is this', 'tell me about', 'your company', 'company info', 'what do you do'],
    responses: [
      "We're an AI-powered chatbot platform helping businesses provide instant, intelligent customer support. Founded in 2023, we serve over 1,000 businesses worldwide. 🌍",
      "We build smart chatbot solutions that combine the power of AI with pre-trained responses to give your customers the best experience possible!",
    ],
    quickReplies: ['Our Features', 'Pricing', 'Contact Us'],
  },
  {
    tag: 'fallback',
    displayName: 'Fallback',
    category: 'fallback',
    priority: 0,
    patterns: ['unknown', 'i dont know', 'not sure', 'confused'],
    responses: [
      "I'm not sure I understood that. Could you rephrase your question?",
      "Hmm, I didn't quite catch that. Could you try asking in a different way?",
    ],
    quickReplies: ['Common Questions', 'Talk to Human', 'Start Over'],
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-chatbot');
    console.log('Connected to MongoDB');

    // Create admin user
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@chatbot.com';
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (!existingAdmin) {
      await User.create({
        name: 'Admin',
        email: adminEmail,
        password: process.env.ADMIN_PASSWORD || 'Admin@123456',
        role: 'admin',
      });
      console.log(`✅ Admin user created: ${adminEmail}`);
    } else {
      console.log('⏭️  Admin already exists');
    }

    // Seed intents
    await Intent.deleteMany({});
    await Intent.insertMany(sampleIntents);
    console.log(`✅ ${sampleIntents.length} intents seeded`);

    console.log('\n🎉 Database seeded successfully!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err);
    process.exit(1);
  }
}

seed();
