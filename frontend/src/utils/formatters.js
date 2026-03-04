// Format currency
export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
};

// Format date
export const formatDate = (date, format = 'DD/MM/YYYY') => {
  if (!date) return '';
  
  const d = new Date(date);
  if (isNaN(d.getTime())) return '';
  
  const day = d.getDate().toString().padStart(2, '0');
  const month = (d.getMonth() + 1).toString().padStart(2, '0');
  const year = d.getFullYear();
  
  return format
    .replace('DD', day)
    .replace('MM', month)
    .replace('YYYY', year);
};

// Format phone number
export const formatPhoneNumber = (phone) => {
  if (!phone) return '';
  
  // Remove all non-digits
  const cleaned = phone.replace(/\D/g, '');
  
  // Check if it's an Indian number
  if (cleaned.length === 10) {
    return `+91 ${cleaned.slice(0, 5)} ${cleaned.slice(5)}`;
  } else if (cleaned.length === 12 && cleaned.startsWith('91')) {
    return `+${cleaned.slice(0, 2)} ${cleaned.slice(2, 7)} ${cleaned.slice(7)}`;
  }
  
  return phone;
};

// Format field name to readable
export const formatFieldName = (field) => {
  return field
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

// Calculate claim totals
export const calculateClaimTotals = (medicalCharges) => {
  let requested = 0;
  let approved = 0;
  let rejected = 0;
  
  Object.values(medicalCharges || {}).forEach((charge) => {
    if (typeof charge === 'object') {
      requested += charge.requested || 0;
      approved += charge.approved || 0;
      rejected += charge.rejected || 0;
    } else {
      requested += charge || 0;
    }
  });
  
  return { requested, approved, rejected };
};

// Get status color
export const getStatusColor = (status) => {
  const colors = {
    Submitted: 'bg-yellow-100 text-yellow-800',
    'Under Review': 'bg-blue-100 text-blue-800',
    'Documents Requested': 'bg-purple-100 text-purple-800',
    Approved: 'bg-green-100 text-green-800',
    Rejected: 'bg-red-100 text-red-800',
    Completed: 'bg-gray-100 text-gray-800',
    Partial: 'bg-orange-100 text-orange-800',
    Pending: 'bg-gray-100 text-gray-800',
  };
  
  return colors[status] || 'bg-gray-100 text-gray-800';
};

// Get status icon
export const getStatusIcon = (status) => {
  const icons = {
    Submitted: '📝',
    'Under Review': '🔍',
    'Documents Requested': '📄',
    Approved: '✅',
    Rejected: '❌',
    Completed: '🎉',
    Partial: '⚠️',
    Pending: '⏳',
  };
  
  return icons[status] || '📋';
};

// Truncate text
export const truncateText = (text, maxLength = 50) => {
  if (!text || text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

// Generate random color
export const getRandomColor = (seed) => {
  const colors = [
    'from-blue-500 to-blue-600',
    'from-purple-500 to-purple-600',
    'from-green-500 to-green-600',
    'from-red-500 to-red-600',
    'from-yellow-500 to-yellow-600',
    'from-indigo-500 to-indigo-600',
    'from-pink-500 to-pink-600',
    'from-teal-500 to-teal-600',
  ];
  
  if (!seed) return colors[0];
  
  const index = seed.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % colors.length;
  return colors[index];
};

// Validate file
export const validateFile = (file, maxSize = 50 * 1024 * 1024) => {
  const errors = [];
  
  if (file.size > maxSize) {
    errors.push(`File size should be less than ${maxSize / 1024 / 1024}MB`);
  }
  
  const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];
  if (!allowedTypes.includes(file.type)) {
    errors.push('File type should be JPG, PNG, or PDF');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
};