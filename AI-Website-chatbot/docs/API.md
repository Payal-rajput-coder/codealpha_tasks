# AI Chatbot REST API Documentation

Base URL: `http://localhost:5000/api`

---

## Authentication

All admin endpoints require a `Bearer` token in the `Authorization` header.

```
Authorization: Bearer <your_jwt_token>
```

---

## Auth Endpoints

### POST /auth/login
Login and receive JWT token.

**Body:**
```json
{ "email": "admin@chatbot.com", "password": "Admin@123456" }
```

**Response:**
```json
{ "success": true, "token": "eyJ...", "user": { "_id": "...", "name": "Admin", "email": "...", "role": "admin" } }
```

---

### POST /auth/register
Register a new user.

**Body:**
```json
{ "name": "John Doe", "email": "john@example.com", "password": "Password123" }
```

---

### GET /auth/me *(protected)*
Get current authenticated user.

---

### PUT /auth/update-password *(protected)*
Update user password.

**Body:**
```json
{ "currentPassword": "old_pass", "newPassword": "new_pass" }
```

---

## Chat Endpoints

### POST /chat/message *(public)*
Send a message to the chatbot.

**Headers:**
```
X-Session-ID: <optional-session-id>
```

**Body:**
```json
{
  "message": "What are your pricing plans?",
  "sessionId": "sess_abc123",
  "history": [
    { "role": "user", "content": "Hello" },
    { "role": "assistant", "content": "Hi! How can I help?" }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "response": "We offer flexible pricing plans...",
  "responseType": "retrieval",
  "quickReplies": ["Start Free Trial", "Compare Plans"],
  "confidence": 0.82,
  "sessionId": "sess_abc123",
  "responseTime": 123
}
```

`responseType` is one of: `retrieval` | `ai` | `fallback`

---

### GET /chat/session/:sessionId *(admin)*
Get a specific chat session with full message history.

---

### GET /chat/sessions *(admin)*
List all chat sessions (paginated).

**Query params:** `?page=1&limit=20`

---

### POST /chat/feedback *(public)*
Submit user satisfaction feedback.

**Body:**
```json
{ "sessionId": "sess_abc123", "satisfaction": 5 }
```

---

## Intents Endpoints *(all admin)*

### GET /intents
List intents with optional filtering.

**Query params:** `?search=pricing&category=faq&page=1&limit=20`

---

### POST /intents
Create a new intent.

**Body:**
```json
{
  "tag": "pricing_info",
  "displayName": "Pricing Information",
  "category": "sales",
  "priority": 8,
  "patterns": ["how much", "pricing", "cost", "price"],
  "responses": ["Our plans start at $29/month!", "We have flexible pricing options."],
  "quickReplies": ["See Plans", "Free Trial"],
  "isActive": true
}
```

---

### PUT /intents/:id
Update an existing intent.

---

### DELETE /intents/:id
Delete an intent.

---

### POST /intents/bulk-import
Import multiple intents at once.

**Body:**
```json
{ "intents": [ {...}, {...} ] }
```

---

## Analytics Endpoints *(all admin)*

### GET /analytics/dashboard
Get dashboard statistics.

**Response:**
```json
{
  "success": true,
  "stats": {
    "totalConversations": 1234,
    "recentConversations": 45,
    "totalMessages": 8900,
    "avgSatisfaction": 4.2,
    "satisfactionCount": 123,
    "topIntents": [
      { "displayName": "Pricing", "tag": "pricing", "usageCount": 234 }
    ],
    "responseDistribution": { "ai": 60, "retrieval": 40, "aiCount": 5400, "retrievalCount": 3600 },
    "dailyStats": [
      { "_id": "2024-06-01", "conversations": 12, "messages": 89 }
    ]
  }
}
```

---

### GET /analytics/conversations
List conversations with pagination.

**Query params:** `?page=1&limit=10`

---

## Widget

### GET /widget.js *(public)*
Returns the embeddable JavaScript widget. No auth required.

```html
<script>
  window.ChatbotConfig = {
    botName: 'My Assistant',
    primaryColor: '#6366f1',
    welcomeMessage: 'Hello! How can I help?',
    quickReplies: ['Features', 'Pricing'],
  };
</script>
<script src="https://your-backend.com/widget.js" async></script>
```

---

## Error Responses

All errors follow this format:

```json
{ "success": false, "message": "Error description" }
```

Common HTTP status codes:
- `400` Bad Request — invalid input
- `401` Unauthorized — missing/invalid token
- `403` Forbidden — insufficient permissions
- `404` Not Found
- `429` Too Many Requests — rate limited
- `500` Internal Server Error
