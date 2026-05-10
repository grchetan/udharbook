// =============================================
// Utility Functions - Helper Functions
// =============================================

// =============================================
// CURRENCY FORMAT
// ₹1,23,456 format mein
// =============================================
export const formatCurrency = (amount) => {
  if (amount === null || amount === undefined) return '₹0';
  return new Intl.NumberFormat('hi-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
};

// =============================================
// DATE FORMAT - Hindi friendly
// =============================================
export const formatDate = (date, options = {}) => {
  if (!date) return '-';
  return new Date(date).toLocaleDateString('hi-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...options
  });
};

export const formatDateTime = (date) => {
  if (!date) return '-';
  return new Date(date).toLocaleString('hi-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// Relative time - "2 din pehle", "kal"
export const getRelativeTime = (date) => {
  const now = new Date();
  const then = new Date(date);
  const diff = now - then;

  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'Abhi';
  if (minutes < 60) return `${minutes} minute pehle`;
  if (hours < 24) return `${hours} ghante pehle`;
  if (days === 1) return 'Kal';
  if (days < 7) return `${days} din pehle`;
  if (days < 30) return `${Math.floor(days / 7)} hafte pehle`;
  return formatDate(date);
};

// =============================================
// NAME SE INITIALS NIKALO
// "Ramesh Kumar" → "RK"
// =============================================
export const getInitials = (name) => {
  if (!name) return '?';
  return name
    .split(' ')
    .slice(0, 2)
    .map(word => word[0]?.toUpperCase())
    .join('');
};

// =============================================
// OVERDUE CHECK
// =============================================
export const isOverdue = (dueDate, status) => {
  if (status === 'paid') return false;
  return new Date(dueDate) < new Date();
};

// Due kitne din baad hai
export const getDaysUntilDue = (dueDate) => {
  const now = new Date();
  const due = new Date(dueDate);
  const diff = Math.ceil((due - now) / 86400000);
  return diff;
};

export const getDueDateStatus = (dueDate, status) => {
  if (status === 'paid') return { label: 'Paid', className: 'paid' };
  const days = getDaysUntilDue(dueDate);
  if (days < 0) return { label: `${Math.abs(days)} din overdue`, className: 'overdue' };
  if (days === 0) return { label: 'Aaj due hai', className: 'overdue' };
  if (days <= 3) return { label: `${days} din mein due`, className: 'soon' };
  return { label: formatDate(dueDate), className: '' };
};

// =============================================
// INTEREST CALCULATE
// =============================================
export const calculateTotal = (principal, interestType, interestValue) => {
  const p = parseFloat(principal) || 0;
  const iv = parseFloat(interestValue) || 0;
  
  if (interestType === 'flat') return p + iv;
  if (interestType === 'percentage') return p + (p * iv / 100);
  return p;
};

// =============================================
// EXPORT TO CSV
// =============================================
export const exportToCSV = (entries, filename = 'udharbook-entries') => {
  const headers = [
    'Naam', 'Phone', 'Principal (₹)', 'Interest', 'Total (₹)',
    'Paid (₹)', 'Remaining (₹)', 'Status', 'Due Date', 'Given Date'
  ];

  const rows = entries.map(e => [
    e.personName,
    e.contactNumber || '',
    e.principalAmount,
    e.interestValue || 0,
    e.totalPayableAmount,
    e.paidAmount,
    e.totalPayableAmount - e.paidAmount,
    e.status === 'paid' ? 'Paid' : e.status === 'partial' ? 'Partial' : 'Unpaid',
    formatDate(e.dueDate),
    formatDate(e.givenDate)
  ]);

  const csvContent = [headers, ...rows]
    .map(row => row.map(cell => `"${cell}"`).join(','))
    .join('\n');

  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}-${new Date().toISOString().split('T')[0]}.csv`;
  link.click();
  URL.revokeObjectURL(url);
};

// =============================================
// AVATAR COLOR - Name se consistent color
// =============================================
const avatarColors = [
  'linear-gradient(135deg, #7c6fff, #a78bfa)',
  'linear-gradient(135deg, #ff6b9d, #ff5757)',
  'linear-gradient(135deg, #22d3a5, #38bdf8)',
  'linear-gradient(135deg, #ffb347, #ffcb80)',
  'linear-gradient(135deg, #f472b6, #a78bfa)',
  'linear-gradient(135deg, #34d399, #059669)',
];

export const getAvatarColor = (name) => {
  if (!name) return avatarColors[0];
  const index = name.charCodeAt(0) % avatarColors.length;
  return avatarColors[index];
};

// =============================================
// PHONE NUMBER FORMAT
// =============================================
export const formatPhone = (phone) => {
  if (!phone) return '';
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 10) {
    return `+91 ${cleaned.slice(0, 5)} ${cleaned.slice(5)}`;
  }
  return phone;
};
