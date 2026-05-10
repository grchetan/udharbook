// =============================================
// main.jsx - React App Entry Point
// =============================================

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';

// App render karo
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// =============================================
// PWA Service Worker Register
// =============================================
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then(() => console.log('✅ Service Worker registered'))
      .catch(err => console.log('SW registration failed:', err));
  });
}
