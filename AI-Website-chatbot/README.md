# 🤖 AI Chatbot Platform

A production-ready, full-stack AI-powered chatbot platform for websites. Combines **retrieval-based FAQ matching** with **generative AI** (Google Gemini / OpenAI) fallback.

![Tech Stack](https://img.shields.io/badge/Stack-React%20%7C%20Node.js%20%7C%20MongoDB%20%7C%20Gemini-blueviolet)
![License](https://img.shields.io/badge/License-MIT-green)

---

## ✨ Features

| Feature | Details |
|---|---|
| 🧠 Dual-mode AI | Retrieval-based FAQ + Generative AI fallback |
| 💬 Chat Widget | Embeddable floating widget for any website |
| 🔐 Admin Panel | JWT-secured dashboard to manage intents & analytics |
| 📊 Analytics | Conversations, satisfaction scores, response distribution |
| 🌗 Dark Mode | System-aware with manual toggle |
| 📱 Responsive | Mobile-first on both widget and admin |
| ⚡ NLP Matching | Porter stemmer + Jaccard similarity for intent matching |
| 🔒 Security | Helmet, CORS, rate limiting, bcrypt, input validation |

---

## 📁 Project Structure

```
ai-chatbot/
├── backend/                  # Node.js + Express API
│   ├── config/
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── chatController.js
│   │   ├── intentController.js
│   │   └── analyticsController.js
│   ├── middleware/
│   │   └── auth.js           # JWT middleware
│   ├── models/
│   │   ├── User.js
│   │   ├── Intent.js
│   │   ├── ChatSession.js
│   │   └── Analytics.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── chat.js
│   │   ├── intents.js
│   │   ├── analytics.js
│   │   └── widget.js
│   ├── utils/
│   │   ├── intentMatcher.js  # NLP intent matching
│   │   ├── aiService.js      # Gemini / OpenAI integration
│   │   └── seeder.js         # DB seed script
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── frontend/                 # React + Vite + Tailwind
│   ├── src/
│   │   ├── components/
│   │   │   └── widget/
│   │   │       └── ChatWidget.jsx
│   │   ├── contexts/
│   │   │   ├── AuthContext.jsx
│   │   │   └── ThemeContext.jsx
│   │   ├── pages/
│   │   │   ├── HomePage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── EmbedPage.jsx
│   │   │   └── admin/
│   │   │       ├── AdminLayout.jsx
│   │   │       ├── Dashboard.jsx
│   │   │       ├── IntentsPage.jsx
│   │   │       ├── ConversationsPage.jsx
│   │   │       └── SettingsPage.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── .env.example
│
├── docs/
│   ├── API.md                # Full API reference
│   └── sample-intents.json  # Training dataset
│
├── render.yaml               # Render deployment config
├── .gitignore
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)
- Google Gemini API key (free at [aistudio.google.com](https://aistudio.google.com))

---

### 1. Clone & Install

```bash
git clone https://github.com/yourusername/ai-chatbot.git
cd ai-chatbot

# Install backend dependencies
cd backend && npm install

# Install frontend dependencies
cd ../frontend && npm install
```

---

### 2. Configure Environment

**Backend** — copy and edit `backend/.env.example` to `backend/.env`:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster0.xxxxx.mongodb.net/ai-chatbot
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRES_IN=7d

# AI — at least one is required
GEMINI_API_KEY=your_gemini_api_key
OPENAI_API_KEY=your_openai_api_key   # optional
AI_PROVIDER=gemini                    # or openai

FRONTEND_URL=http://localhost:3000
ADMIN_EMAIL=admin@chatbot.com
ADMIN_PASSWORD=Admin@123456
```

**Frontend** — copy `frontend/.env.example` to `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

---

### 3. Seed Database

```bash
cd backend
npm run seed
```

This creates:
- An admin user (email/password from `.env`)
- 12 pre-built intents (greeting, pricing, support, etc.)

---

### 4. Run Development Servers

In two terminals:

```bash
# Terminal 1 — Backend
cd backend && npm run dev

# Terminal 2 — Frontend
cd frontend && npm run dev
```

Open: [http://localhost:3000](http://localhost:3000)

Admin panel: [http://localhost:3000/admin/login](http://localhost:3000/admin/login)

---

## 🌐 Website Embedding

### HTML/Vanilla JS
```html
<script>
  window.ChatbotConfig = {
    botName: 'Support Bot',
    primaryColor: '#6366f1',
    welcomeMessage: 'Hi! How can I help you today? 👋',
    quickReplies: ['Features', 'Pricing', 'Support'],
    emoji: '🤖',
  };
</script>
<script src="https://your-backend.render.com/widget.js" async></script>
```

### React
```jsx
import ChatWidget from './components/widget/ChatWidget';

<ChatWidget
  botName="Support Bot"
  primaryColor="#6366f1"
  welcomeMessage="Hi! How can I help? 👋"
  quickReplies={['Features', 'Pricing']}
/>
```

---

## 🔑 Admin Panel

URL: `/admin/login`

Default credentials (set via `.env`):
- Email: `admin@chatbot.com`
- Password: `Admin@123456`

**Dashboard sections:**
- **Dashboard** — stats, charts, top intents
- **Intents & FAQs** — CRUD for chatbot training data
- **Conversations** — browse session transcripts
- **Settings** — embed code, API docs, change password

---

## 🧠 How Intent Matching Works

1. User message is tokenized and stemmed (Porter Stemmer)
2. Jaccard similarity is computed against all active intent patterns
3. If confidence ≥ threshold → return retrieval response
4. Otherwise → call Gemini/OpenAI for generative response
5. If AI fails → return fallback response

Thresholds by category:
- `greeting` / `farewell` / `thanks`: 0.25
- `faq` / `support` / `sales` / `general`: 0.35
- `fallback`: 0.1

---

## 🚢 Deployment

### Backend → Render

1. Push to GitHub
2. Create a **Web Service** on [render.com](https://render.com)
3. Root directory: `backend`
4. Build: `npm install`, Start: `npm start`
5. Add environment variables in Render dashboard
6. Copy the deploy URL (e.g., `https://ai-chatbot-api.onrender.com`)

### Frontend → Vercel

1. Import repo on [vercel.com](https://vercel.com)
2. Root directory: `frontend`
3. Set environment variable: `VITE_API_URL=https://ai-chatbot-api.onrender.com/api`
4. Deploy!

### Database → MongoDB Atlas

1. Create cluster at [cloud.mongodb.com](https://cloud.mongodb.com)
2. Whitelist `0.0.0.0/0` for Render IPs
3. Copy connection string to `MONGODB_URI`

---

## 🛡️ Security Features

- JWT authentication with configurable expiry
- Password hashing with bcrypt (cost factor 12)
- Rate limiting: 100 req/15min global, 30 msg/min on chat
- Helmet.js security headers
- CORS with configurable allowed origins
- Input validation via express-validator
- Environment variable secrets

---

## 📦 Tech Stack

**Backend:** Node.js · Express · MongoDB · Mongoose · JWT · bcrypt · natural (NLP) · Google Gemini SDK · OpenAI SDK

**Frontend:** React 18 · Vite · Tailwind CSS · Framer Motion · React Router · Axios · Recharts · React Icons

**Infrastructure:** Vercel (frontend) · Render (backend) · MongoDB Atlas (database)

---

## 📄 License

MIT © 2024
