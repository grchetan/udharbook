# 💸 UdharBook - Smart Udhar Management App

Ek modern full-stack web application jo aapke udhar (loans) track karne, reminders set karne, aur repayments manage karne mein help karta hai.

---

## 🚀 QUICK SETUP GUIDE (Step by Step)

### Step 1 — Prerequisites Install Karein
Ye cheezein pehle aapke computer mein honi chahiye:
- **Node.js** (v18 ya usse zyada) → https://nodejs.org download karein
- **MongoDB** (Community Edition) → https://www.mongodb.com/try/download/community
- **VS Code** → https://code.visualstudio.com

Install hone ke baad check karein:
```bash
node --version   # v18.0.0+ dikhna chahiye
npm --version    # 8.0.0+ dikhna chahiye
mongod --version # 6.0+ dikhna chahiye
```

---

### Step 2 — Project VS Code Mein Kholein
```bash
# 1. ZIP extract karein
# 2. Terminal/CMD mein jayen

cd udharbook
code .   # VS Code mein kholega
```

---

### Step 3 — Backend Setup

**Terminal 1 mein:**
```bash
cd backend
npm install
```

`.env` file mein apni MongoDB URI check karein:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/udharbook
JWT_SECRET=udharbook_super_secret_key_change_this_in_production
JWT_EXPIRE=7d
NODE_ENV=development
```

MongoDB start karein (alag terminal mein):
```bash
# Windows:
mongod

# Mac (Homebrew):
brew services start mongodb-community

# Linux:
sudo systemctl start mongod
```

Backend run karein:
```bash
npm run dev
# ✅ Server: http://localhost:5000
# ✅ MongoDB Connected dikhega
```

---

### Step 4 — Frontend Setup

**Terminal 2 mein (naya terminal):**
```bash
cd frontend
npm install
npm run dev
# ✅ App: http://localhost:5173
```

---

### Step 5 — App Use Karein

1. Browser mein kholein: **http://localhost:5173**
2. **Signup** karein → naya account banayein
3. **Dashboard** pe aayein
4. **"Naya Udhar"** pe click karein → entry add karein
5. Reminders automatically set ho jayenge!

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

| Feature | Details |
|---------|---------|
| 🔐 Authentication | JWT-based secure login/signup |
| 📊 Dashboard | Total udhar, pending, paid, overdue stats |
| ➕ Add Entry | Person name, amount, interest, due date |
| 💰 Interest Calc | Flat amount ya percentage dono |
| 🔔 Reminders | Browser notifications + custom time |
| 💬 WhatsApp | Direct WhatsApp reminder button |
| 📱 Mobile | Fully responsive mobile UI |
| 🌙 Dark Mode | Premium dark glassmorphism design |
| 📥 Export | CSV export feature |
| ✅ Payments | Partial payment tracking |
| 📋 History | Complete payment history |
| 👥 Contacts | Save frequent contacts |
| 🔊 Sound | Reminder sound alert |
| 📲 PWA | Installable app (mobile/desktop) |
| 🔄 Offline | Offline support via Service Worker |

---

## 🔗 API Endpoints

### Auth
| Method | URL | Description |
|--------|-----|-------------|
| POST | /api/auth/signup | Naya account |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Current user |
| PUT | /api/auth/settings | Settings update |

### Entries
| Method | URL | Description |
|--------|-----|-------------|
| GET | /api/entries | Saari entries (filters) |
| POST | /api/entries | Naya entry |
| GET | /api/entries/:id | Single entry |
| PUT | /api/entries/:id | Update entry |
| DELETE | /api/entries/:id | Delete entry |
| POST | /api/entries/:id/payment | Payment add |
| PUT | /api/entries/:id/markpaid | Paid mark |

### Stats & Reminders
| Method | URL | Description |
|--------|-----|-------------|
| GET | /api/stats/dashboard | Dashboard stats |
| GET | /api/reminders/today | Aaj ke reminders |
| GET | /api/reminders/overdue | Overdue entries |

---

## 🚢 Production Deployment

### Frontend (Vercel):
```bash
cd frontend
npm run build
# dist/ folder ko Vercel pe deploy karein
```

### Backend (Railway / Render):
1. MongoDB Atlas pe free cluster banayein
2. `MONGO_URI` Atlas URI se update karein
3. Railway.app ya Render.com pe deploy karein

### Environment Variables (Production):
```
NODE_ENV=production
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/udharbook
JWT_SECRET=very_long_random_secret_key_here
```

---

## ⚠️ Common Problems & Solutions

**MongoDB connect nahi ho raha:**
```bash
# MongoDB service start karein
mongod --dbpath /data/db
```

**Port already in use:**
```bash
# .env mein PORT=5001 kar dein
```

**CORS error aa raha hai:**
```
# backend/server.js mein frontend URL check karein
# vite.config.js mein proxy check karein
```

**Notifications nahi aa rahein:**
```
# Browser settings mein notification allow karein
# Settings page pe "Enable" button click karein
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

*Made with ❤️ — UdharBook v1.0*
