// =============================================
// Stats Controller - Dashboard ke liye
// =============================================

const Entry = require('../models/Entry');

// =============================================
// @desc    Dashboard stats lo
// @route   GET /api/stats/dashboard
// @access  Private
// =============================================
const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user._id;
    const now = new Date();

    // Saari active entries ek baar mein lo
    const entries = await Entry.find({ user: userId, isDeleted: false });

    // Stats calculate karo
    let totalUdhar = 0, totalPending = 0, totalPaid = 0, overdueCount = 0, overdueAmount = 0;
    
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const todayEnd = new Date(todayStart.getTime() + 24 * 60 * 60 * 1000);
    
    let todayReminders = [];
    let recentActivity = [];

    entries.forEach(entry => {
      totalUdhar += entry.totalPayableAmount;
      
      if (entry.status === 'paid') {
        totalPaid += entry.totalPayableAmount;
      } else {
        totalPending += entry.totalPayableAmount - entry.paidAmount;
        
        // Overdue check
        if (new Date(entry.dueDate) < now) {
          overdueCount++;
          overdueAmount += entry.totalPayableAmount - entry.paidAmount;
        }
        
        // Today reminders
        const dueDate = new Date(entry.dueDate);
        if (dueDate >= todayStart && dueDate < todayEnd) {
          todayReminders.push({
            id: entry._id,
            personName: entry.personName,
            amount: entry.totalPayableAmount - entry.paidAmount,
            dueTime: entry.dueTime,
            contactNumber: entry.contactNumber
          });
        }
      }
    });

    // Recent 5 entries
    const recentEntries = await Entry.find({ user: userId, isDeleted: false })
      .sort('-createdAt').limit(5)
      .select('personName totalPayableAmount status createdAt paidAmount');

    res.json({
      success: true,
      stats: {
        totalUdhar,
        totalPending,
        totalPaid,
        overdueCount,
        overdueAmount,
        totalEntries: entries.length,
        paidEntries: entries.filter(e => e.status === 'paid').length,
        unpaidEntries: entries.filter(e => e.status !== 'paid').length
      },
      todayReminders,
      recentEntries
    });

  } catch (error) {
    console.error('Stats Error:', error);
    res.status(500).json({ success: false, message: 'Stats load karne mein error' });
  }
};

module.exports = { getDashboardStats };
