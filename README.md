# 💸 UdharBook - Smart Udhar Management App

A modern full-stack web application designed to help you track your loans (udhar), set reminders, and seamlessly manage repayments.

---

## 🚀 QUICK SETUP GUIDE (Step by Step)

### Step 1 — Install Prerequisites

Make sure these are installed on your computer:

- **Node.js** (v18 or above) → Download from https://nodejs.org
- **MongoDB** (Community Edition) → https://www.mongodb.com/try/download/community
- **VS Code** → https://code.visualstudio.com

After installation, verify them in your terminal:

```bash
node --version
npm --version
mongod --version
```

---

### Step 2 — Open Project in VS Code

```bash
# 1. Extract the ZIP file
# 2. Open terminal/CMD and navigate to project

cd udharbook
code .   # Opens in VS Code
```

---

### Step 3 — Backend Setup

**In Terminal 1:**

```bash
cd backend
npm install
```

Check your `.env` file and make sure it has the following:

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/udharbook
JWT_SECRET=udharbook_super_secret_key_change_this_in_production
JWT_EXPIRE=7d
NODE_ENV=development
```

Start MongoDB (in a separate terminal):

```bash
# Windows:
mongod

# Mac (Homebrew):
brew services start mongodb-community

# Linux:
sudo systemctl start mongod
```

Run the backend server:

```bash
npm run dev
# ✅ Server running at: http://localhost:5000
# ✅ MongoDB Connected message will appear
```

---

### Step 4 — Frontend Setup

**In Terminal 2 (new terminal):**

```bash
cd frontend
npm install
npm run dev
# ✅ App running at: http://localhost:5173
```

---

### Step 5 — Start Using the App

1. Open in browser: **http://localhost:5173**
2. Click **Signup** → Create a new account
3. Go to your **Dashboard**
4. Click **"New Udhar"** → Add an entry
5. Reminders will be set automatically!

---

## 📁 Project Structure

```
udharbook/
├── backend/                  ← Node.js + Express API
│   ├── controllers/          ← Business logic
│   │   ├── authController.js
│   │   ├── entryController.js
│   │   ├── contactController.js
│   │   └── statsController.js
│   ├── models/               ← MongoDB Schemas
│   │   ├── User.js
│   │   ├── Entry.js
│   │   └── Contact.js
│   ├── routes/               ← API Routes
│   │   ├── authRoutes.js
│   │   ├── entryRoutes.js
│   │   ├── contactRoutes.js
│   │   ├── reminderRoutes.js
│   │   └── statsRoutes.js
│   ├── middleware/
│   │   └── authMiddleware.js ← JWT verification
│   ├── .env                  ← Environment variables
│   ├── .env.example          ← Template
│   └── server.js             ← Main entry point
│
└── frontend/                 ← React.js App
    ├── public/
    │   ├── manifest.json     ← PWA config
    │   └── sw.js             ← Service Worker
    ├── src/
    │   ├── components/
    │   │   └── Navbar/
    │   │       ├── Sidebar.jsx
    │   │       └── Layout.jsx
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── Signup.jsx
    │   │   ├── Dashboard.jsx
    │   │   ├── Entries.jsx
    │   │   ├── AddEntry.jsx
    │   │   ├── EntryDetail.jsx
    │   │   ├── Reminders.jsx
    │   │   ├── Contacts.jsx
    │   │   └── Settings.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── services/
    │   │   ├── api.js
    │   │   └── notificationService.js
    │   ├── css/
    │   │   ├── global.css
    │   │   ├── sidebar.css
    │   │   ├── dashboard.css
    │   │   ├── auth.css
    │   │   └── entries.css
    │   ├── utils/
    │   │   └── helpers.js
    │   ├── App.jsx
    │   └── main.jsx
    ├── index.html
    ├── package.json
    └── vite.config.js
```

---

## 🌟 Features

| Feature           | Details                                       |
| ----------------- | --------------------------------------------- |
| 🔐 Authentication | JWT-based secure login/signup                 |
| 📊 Dashboard      | Total udhar, pending, paid, and overdue stats |
| ➕ Add Entry      | Person name, amount, interest, due date       |
| 💰 Interest Calc  | Supports flat amount or percentage            |
| 🔔 Reminders      | Browser notifications + custom time           |
| 💬 WhatsApp       | Direct WhatsApp reminder button               |
| 📱 Mobile         | Fully responsive mobile UI                    |
| 🌙 Dark Mode      | Premium dark glassmorphism design             |
| 📥 Export         | CSV export feature                            |
| ✅ Payments       | Partial payment tracking                      |
| 📋 History        | Complete payment history                      |
| 👥 Contacts       | Save frequent contacts                        |
| 🔊 Sound          | Reminder sound alert                          |
| 📲 PWA            | Installable app (mobile/desktop)              |
| 🔄 Offline        | Offline support via Service Worker            |

---

## 🔗 API Endpoints

### Auth

| Method | URL                | Description        |
| ------ | ------------------ | ------------------ |
| POST   | /api/auth/signup   | Create new account |
| POST   | /api/auth/login    | Login              |
| GET    | /api/auth/me       | Get current user   |
| PUT    | /api/auth/settings | Update settings    |

### Entries

| Method | URL                       | Description                    |
| ------ | ------------------------- | ------------------------------ |
| GET    | /api/entries              | Get all entries (with filters) |
| POST   | /api/entries              | Create new entry               |
| GET    | /api/entries/:id          | Get single entry               |
| PUT    | /api/entries/:id          | Update entry                   |
| DELETE | /api/entries/:id          | Delete entry                   |
| POST   | /api/entries/:id/payment  | Add payment                    |
| PUT    | /api/entries/:id/markpaid | Mark as paid                   |

### Stats & Reminders

| Method | URL                    | Description         |
| ------ | ---------------------- | ------------------- |
| GET    | /api/stats/dashboard   | Get dashboard stats |
| GET    | /api/reminders/today   | Today's reminders   |
| GET    | /api/reminders/overdue | Overdue entries     |

---

## 🚢 Production Deployment

### Frontend (Vercel):

```bash
cd frontend
npm run build
# Deploy the dist/ folder to Vercel
```

### Backend (Railway / Render):

1. Create a free cluster on MongoDB Atlas
2. Update `MONGO_URI` with your Atlas connection string
3. Deploy on Railway.app or Render.com

### Environment Variables (Production):

```
NODE_ENV=production
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/udharbook
JWT_SECRET=very_long_random_secret_key_here
```

---

## ⚠️ Common Problems & Solutions

**MongoDB not connecting:**

```bash
# Start the MongoDB service manually
mongod --dbpath /data/db
```

**Port already in use:**

```bash
# Change PORT=5001 in your .env file
```

**CORS error:**

```
# Check the frontend URL in backend/server.js
# Check the proxy settings in vite.config.js
```

**Notifications not working:**

```
# Allow notifications in your browser settings
# Click "Enable" button on the Settings page
```

---

## 📞 Tech Stack

- **Frontend:** React.js 18, React Router 6, Axios, React Hot Toast
- **Backend:** Node.js, Express.js 4
- **Database:** MongoDB + Mongoose
- **Auth:** JWT (jsonwebtoken + bcryptjs)
- **Build Tool:** Vite
- **PWA:** Service Worker + Web Manifest
- **Notifications:** Browser Notifications API + Web Audio API

---

_Made with ❤️ — UdharBook v1.0_
