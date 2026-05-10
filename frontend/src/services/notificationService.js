// =============================================
// Notification Service
// Browser notifications aur reminders ke liye
// =============================================

// Notification permission maango
export const requestNotificationPermission = async () => {
  if (!('Notification' in window)) {
    console.log('Yeh browser notifications support nahi karta');
    return false;
  }

  if (Notification.permission === 'granted') return true;

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  return false;
};

// =============================================
// Notification show karo
// =============================================
export const showNotification = (title, options = {}) => {
  if (Notification.permission !== 'granted') return;

  const notification = new Notification(title, {
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    vibrate: [200, 100, 200],
    ...options
  });

  // 10 second baad auto-close
  setTimeout(() => notification.close(), 10000);

  // Click pe app open karo
  notification.onclick = () => {
    window.focus();
    notification.close();
  };

  return notification;
};

// =============================================
// REMINDER SCHEDULER
// Due date/time par notification schedule karo
// =============================================

// Active timers store karo
const activeTimers = new Map();

export const scheduleReminder = (entry) => {
  if (!entry.reminderEnabled || entry.status === 'paid') return;

  const entryId = entry._id;
  
  // Pehle se set timer cancel karo
  if (activeTimers.has(entryId)) {
    clearTimeout(activeTimers.get(entryId));
    activeTimers.delete(entryId);
  }

  // Due date aur time combine karo
  const dueDate = new Date(entry.dueDate);
  const reminderTime = entry.customReminderTime || entry.dueTime || '10:00';
  const [hours, minutes] = reminderTime.split(':').map(Number);
  
  dueDate.setHours(hours, minutes, 0, 0);
  
  const now = new Date();
  const delay = dueDate.getTime() - now.getTime();

  if (delay <= 0) {
    // Pehle se overdue hai
    if (entry.reminderEnabled) {
      showOverdueNotification(entry);
    }
    return;
  }

  // Timer set karo
  const timer = setTimeout(() => {
    showDueNotification(entry);
    activeTimers.delete(entryId);
  }, delay);

  activeTimers.set(entryId, timer);
  
  console.log(`Reminder set for ${entry.personName} at ${dueDate.toLocaleString('hi-IN')}`);
};

// Due notification
const showDueNotification = (entry) => {
  const amount = (entry.totalPayableAmount - entry.paidAmount).toLocaleString('hi-IN');
  
  showNotification(`💰 Udhar Due: ${entry.personName}`, {
    body: `${entry.personName} ka ₹${amount} aaj due hai!\n📱 ${entry.contactNumber || 'Number nahi hai'}`,
    tag: `due-${entry._id}`,
    requireInteraction: true,
    data: { entryId: entry._id }
  });

  // Sound play karo
  playReminderSound();
};

// Overdue notification
const showOverdueNotification = (entry) => {
  const amount = (entry.totalPayableAmount - entry.paidAmount).toLocaleString('hi-IN');
  const dueDate = new Date(entry.dueDate).toLocaleDateString('hi-IN');
  
  showNotification(`⚠️ Overdue: ${entry.personName}`, {
    body: `${entry.personName} ka ₹${amount} overdue hai!\nDue tha: ${dueDate}`,
    tag: `overdue-${entry._id}`,
    requireInteraction: true,
  });
  
  playReminderSound();
};

// =============================================
// SOUND ALERT
// =============================================
export const playReminderSound = () => {
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    
    // Simple beep sound generate karo
    const frequencies = [523, 659, 784]; // C5, E5, G5 chord
    
    frequencies.forEach((freq, i) => {
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      oscillator.frequency.value = freq;
      oscillator.type = 'sine';
      
      gainNode.gain.setValueAtTime(0, audioCtx.currentTime + i * 0.2);
      gainNode.gain.linearRampToValueAtTime(0.3, audioCtx.currentTime + i * 0.2 + 0.05);
      gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + i * 0.2 + 0.5);
      
      oscillator.start(audioCtx.currentTime + i * 0.2);
      oscillator.stop(audioCtx.currentTime + i * 0.2 + 0.5);
    });
  } catch (e) {
    console.log('Sound play nahi ho saka:', e);
  }
};

// =============================================
// SAARE REMINDERS SCHEDULE KARO
// =============================================
export const scheduleAllReminders = async (entries) => {
  const hasPermission = await requestNotificationPermission();
  if (!hasPermission) return;

  entries.forEach(entry => {
    if (entry.status !== 'paid' && entry.reminderEnabled) {
      scheduleReminder(entry);
    }
  });
};

// Timer cancel karo
export const cancelReminder = (entryId) => {
  if (activeTimers.has(entryId)) {
    clearTimeout(activeTimers.get(entryId));
    activeTimers.delete(entryId);
  }
};

// WhatsApp reminder link banao
export const getWhatsAppLink = (phone, name, amount, dueDate) => {
  const formattedPhone = phone?.replace(/[^0-9]/g, '');
  const message = encodeURIComponent(
    `Namaste ${name} ji! 🙏\n\nAapka ₹${amount} ka udhar due hai.\nDue Date: ${new Date(dueDate).toLocaleDateString('hi-IN')}\n\nKripya payment kar dein.\n\n- Sent via UdharBook`
  );
  return `https://wa.me/${formattedPhone}?text=${message}`;
};
