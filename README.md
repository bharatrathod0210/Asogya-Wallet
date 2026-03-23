# 🏥 Asogya Wallet — Full Stack Health Records Manager

A professional MERN application to manage personal health records, family profiles, hospital visits, documents with OCR, expenses, insurance, and more.

---

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- MongoDB (running locally or Atlas)

### 1. Clone / Setup

```bash
# From the root: e:\Asogya Wallet
```

### 2. Backend Setup

```bash
cd server
npm install
# Edit .env with your MONGO_URI if needed
npm run dev
```

Server runs at: **http://localhost:5000**
Health check: **http://localhost:5000/api/health**

### 3. Frontend Setup

```bash
cd client
npm install
npm run dev
```

Frontend runs at: **http://localhost:5173**

---

## 🔷 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + Tailwind CSS |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (jsonwebtoken + bcryptjs) |
| File Upload | Multer |
| OCR | Tesseract.js (background processing) |
| IDs | UUID v4 (prefixed) |

---

## 📋 API Endpoints

| Resource | Base URL |
|----------|----------|
| Auth | `/api/auth` |
| Family | `/api/family` |
| Hospitals | `/api/hospitals` |
| Documents | `/api/documents` |
| Expenses | `/api/expenses` |
| Insurance | `/api/insurance` |
| Disease Folders | `/api/diseases` |
| Medicine Reminders | `/api/reminders` |
| Govt Schemes | `/api/govt-schemes` |
| Emergency Contacts | `/api/emergency-contacts` |
| Admin | `/api/admin` |

Each module supports:
- `GET /` — Active records
- `GET /deleted` — Soft-deleted records
- `POST /` — Create
- `PUT /:id` — Update
- `DELETE /:id` — Soft delete (sets `is_deleted=true`)
- `PATCH /restore/:id` — Restore soft-deleted record

---

## 🗂️ Project Structure

```
Asogya Wallet/
├── server/
│   ├── config/db.js
│   ├── controllers/         # Auth, CRUD factory, document (OCR), admin
│   ├── middleware/          # Auth JWT, error handler, multer upload
│   ├── models/              # 10 Mongoose models with soft delete plugin
│   ├── routes/              # 11 route files
│   ├── utils/               # ApiResponse, ApiError, generateId, softDeletePlugin
│   └── server.js
└── client/
    ├── src/
    │   ├── context/AuthContext.jsx
    │   ├── services/api.js         # All API calls centralized
    │   ├── layouts/               # DashboardLayout, AuthLayout
    │   ├── components/            # Sidebar, CRUDPage (reusable table)
    │   └── pages/                 # 13 pages (auth + all modules + admin)
    └── index.html
```

---

## 🔐 Admin Access

To make a user an admin, update MongoDB directly:
```javascript
db.users.updateOne({ email: "your@email.com" }, { $set: { role: "admin" } })
```

Then login with that account to see the **Admin Panel** in the sidebar.
