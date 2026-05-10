// =============================================
// UdharBook - Main Server File
// =============================================

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

// Routes import karo
const authRoutes = require('./routes/authRoutes');
const entryRoutes = require('./routes/entryRoutes');
const contactRoutes = require('./routes/contactRoutes');
const reminderRoutes = require('./routes/reminderRoutes');
const statsRoutes = require('./routes/statsRoutes');

// Express app banao
const app = express();

// =============================================
// MIDDLEWARE SETUP
// =============================================

// CORS - Frontend se requests allow karo
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? 'https://your-domain.com' 
    : 'http://localhost:5173',
  credentials: true
}));

// JSON body parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging (development mein)
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// =============================================
// DATABASE CONNECTION
// =============================================

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

connectDB();

// =============================================
// API ROUTES
// =============================================

app.use('/api/auth', authRoutes);
app.use('/api/entries', entryRoutes);
app.use('/api/contacts', contactRoutes);
app.use('/api/reminders', reminderRoutes);
app.use('/api/stats', statsRoutes);

// Health check route
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'UdharBook API is running!',
    timestamp: new Date().toISOString()
  });
});

// =============================================
// ERROR HANDLING MIDDLEWARE
// =============================================

// 404 Handler
app.use((req, res, next) => {
  res.status(404).json({ 
    success: false,
    message: `Route ${req.originalUrl} nahi mili` 
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Server Error:', err.stack);
  
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Server mein kuch gadbad hui',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// =============================================
// SERVER START
// =============================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 UdharBook Server running on port ${PORT}`);
  console.log(`📍 Environment: ${process.env.NODE_ENV}`);
  console.log(`🌐 API URL: http://localhost:${PORT}/api`);
});
