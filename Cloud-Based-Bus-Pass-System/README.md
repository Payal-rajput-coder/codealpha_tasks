# 🚌 BusPass Cloud

A full-stack, cloud-hosted Bus Pass & Ticket Booking System built with React, Node.js, MongoDB, and AWS.

![License](https://img.shields.io/badge/license-MIT-green)
![Node](https://img.shields.io/badge/node-20.x-brightgreen)
![React](https://img.shields.io/badge/react-18.x-blue)
![MongoDB](https://img.shields.io/badge/database-MongoDB-green)

---

## ✨ Features

| Feature | Details |
|---|---|
| 🔐 Auth | JWT + bcrypt, email verification, locked accounts |
| 🎫 Bookings | Seat selection, real-time availability via Socket.IO |
| 🎟️ Passes | Daily / Weekly / Monthly / Quarterly / Annual |
| 📱 QR Codes | AES-256 encrypted, downloadable, email-delivered |
| 💳 Payments | Razorpay + Stripe, refunds, webhook verification |
| 📧 Notifications | Booking confirmation, renewal reminders via email |
| 👑 Admin Panel | Dashboard, analytics, approve/reject concession passes |
| ☁️ Cloud-Ready | Docker, AWS ECS, GitHub Actions CI/CD |

---

## 🗂️ Project Structure

```
bus-pass-system/
├── backend/
│   ├── src/
│   │   ├── config/          # DB connection
│   │   ├── controllers/     # Business logic
│   │   ├── middleware/      # Auth, validation, error handler
│   │   ├── models/          # Mongoose schemas
│   │   ├── routes/          # Express routers
│   │   ├── services/        # Email, notifications
│   │   └── utils/           # JWT, QR, logger, seeder
│   ├── tests/               # Jest + Supertest API tests
│   ├── Dockerfile
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/shared/   # Navbar, layouts
│   │   ├── context/             # AuthContext
│   │   ├── pages/
│   │   │   ├── auth/            # Login, Register, ForgotPassword...
│   │   │   ├── user/            # Dashboard, Search, Booking, Passes...
│   │   │   └── admin/           # Dashboard, Analytics, CRUD panels
│   │   ├── styles/              # global.css design system
│   │   └── utils/               # Axios instance
│   ├── public/
│   ├── Dockerfile
│   └── package.json
│
├── .github/workflows/ci-cd.yml  # GitHub Actions pipeline
├── docker-compose.yml
└── README.md
```

---

## 🚀 Quick Start (Local Dev)

### Prerequisites
- Node.js 20+
- MongoDB (local or Atlas)
- Git

### 1 — Clone & install

```bash
git clone https://github.com/YOUR_USERNAME/bus-pass-system.git
cd bus-pass-system

# Install all dependencies
cd backend && npm install
cd ../frontend && npm install
```

### 2 — Configure environment

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
# Edit both files with your keys
```

### 3 — Seed demo data

```bash
cd backend
npm run seed
```

### 4 — Run dev servers

```bash
# Terminal 1 — backend (port 5000)
cd backend && npm run dev

# Terminal 2 — frontend (port 3000)
cd frontend && npm start
```

Open [http://localhost:3000](http://localhost:3000)

**Demo accounts:**
- Admin: `admin@demo.com` / `Admin@1234`
- User: `user@demo.com` / `Demo@1234`

---

## 🐳 Docker (Full Stack)

```bash
cp backend/.env.example backend/.env
# Fill in your secrets

docker-compose up --build
```

Services start on:
- Frontend → http://localhost:3000
- Backend API → http://localhost:5000
- MongoDB → localhost:27017
- Redis → localhost:6379

---

## 🧪 Testing

```bash
# Backend tests (Jest + Supertest + MongoDB in-memory)
cd backend && npm test

# With coverage report
cd backend && npm test -- --coverage
```

---

## ☁️ AWS Deployment

### Architecture
```
Internet → CloudFront CDN → ALB (Load Balancer)
                                ├── ECS Frontend (React/Nginx)
                                └── ECS Backend  (Node.js)
                                        ├── DocumentDB / MongoDB Atlas
                                        ├── ElastiCache (Redis)
                                        └── S3 (QR codes, reports)
```

### Deploy steps
1. Push ECR images via GitHub Actions (auto on `main` push)
2. ECS services auto-pull latest images
3. ALB health checks ensure zero-downtime deploys

### Required GitHub Secrets
```
AWS_ROLE_ARN
REACT_APP_API_URL
REACT_APP_SOCKET_URL
RAZORPAY_KEY_ID
```

---

## 🔑 API Reference (Key Endpoints)

### Auth
| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Private |
| PUT | `/api/auth/change-password` | Private |
| POST | `/api/auth/forgot-password` | Public |

### Bookings
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/api/bookings` | Private |
| POST | `/api/bookings` | Private |
| PUT | `/api/bookings/:id/confirm` | Private |
| PUT | `/api/bookings/:id/cancel` | Private |
| GET | `/api/bookings/:id/ticket` | Private |

### Passes
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/api/passes` | Private |
| POST | `/api/passes` | Private |
| PUT | `/api/passes/:id/activate` | Private |
| POST | `/api/passes/:id/renew` | Private |
| POST | `/api/passes/verify` | Conductor/Admin |

### Payments
| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/api/payments/razorpay/create-order` | Private |
| POST | `/api/payments/razorpay/verify` | Private |
| POST | `/api/payments/stripe/create-intent` | Private |
| GET | `/api/payments/history` | Private |

### Admin
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/api/admin/dashboard` | Admin |
| GET | `/api/admin/users` | Admin |
| PUT | `/api/admin/passes/:id/approve` | Admin |
| GET | `/api/analytics` | Admin |

---

## 🛡️ Security

- All passwords hashed with **bcrypt** (12 rounds)
- JWT tokens with 7-day expiry + refresh tokens
- QR codes encrypted with **AES-256-CBC**
- Rate limiting: 100 req/15 min globally, 10 login attempts/hour
- Account lockout after 5 failed login attempts (2 hours)
- Input sanitized against NoSQL injection (mongo-sanitize) and XSS
- Helmet security headers on all responses
- Razorpay payment signature verified server-side

---

## 📄 License

MIT © 2025 BusPass Cloud
