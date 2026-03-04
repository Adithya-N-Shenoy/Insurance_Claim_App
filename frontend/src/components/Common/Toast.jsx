import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const toastTypes = {
  success: {
    icon: '✅',
    bg: 'bg-green-50',
    border: 'border-green-500',
    text: 'text-green-800',
  },
  error: {
    icon: '❌',
    bg: 'bg-red-50',
    border: 'border-red-500',
    text: 'text-red-800',
  },
  warning: {
    icon: '⚠️',
    bg: 'bg-yellow-50',
    border: 'border-yellow-500',
    text: 'text-yellow-800',
  },
  info: {
    icon: 'ℹ️',
    bg: 'bg-blue-50',
    border: 'border-blue-500',
    text: 'text-blue-800',
  },
};

export default function Toast({ message, type = 'info', isVisible, onClose }) {
  const toastType = toastTypes[type] || toastTypes.info;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 50, x: '-50%' }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 50 }}
          className={`fixed bottom-4 left-1/2 transform -translate-x-1/2 z-50 ${toastType.bg} border-l-4 ${toastType.border} rounded-r-xl shadow-lg p-4 min-w-[300px] max-w-md`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <span className="text-xl">{toastType.icon}</span>
              <p className={`text-sm font-medium ${toastType.text}`}>{message}</p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}