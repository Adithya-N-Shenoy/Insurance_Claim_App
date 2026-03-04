import React from 'react';
import { motion } from 'framer-motion';
import { UserIcon, CalendarIcon, PhoneIcon, IdentificationIcon, MapPinIcon } from '@heroicons/react/24/outline';

export default function PatientInfoForm({ values, onChange, errors = {} }) {
  const handleChange = (field, value) => {
    onChange({
      ...values,
      [field]: value,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl p-6 border border-gray-200"
    >
      <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
        <UserIcon className="w-6 h-6 mr-2 text-blue-600" />
        Patient Information
      </h2>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Full Name *
          </label>
          <div className="relative">
            <UserIcon className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={values.full_name || ''}
              onChange={(e) => handleChange('full_name', e.target.value)}
              className={`pl-10 input-field ${errors.full_name ? 'border-red-500 focus:ring-red-200' : ''}`}
              placeholder="Enter patient name"
            />
          </div>
          {errors.full_name && (
            <p className="mt-1 text-sm text-red-600">{errors.full_name}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Date of Birth *
          </label>
          <div className="relative">
            <CalendarIcon className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <input
              type="date"
              value={values.date_of_birth || ''}
              onChange={(e) => handleChange('date_of_birth', e.target.value)}
              className={`pl-10 input-field ${errors.date_of_birth ? 'border-red-500 focus:ring-red-200' : ''}`}
            />
          </div>
          {errors.date_of_birth && (
            <p className="mt-1 text-sm text-red-600">{errors.date_of_birth}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Gender *
          </label>
          <select
            value={values.gender || ''}
            onChange={(e) => handleChange('gender', e.target.value)}
            className={`input-field ${errors.gender ? 'border-red-500 focus:ring-red-200' : ''}`}
          >
            <option value="">Select Gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
          {errors.gender && (
            <p className="mt-1 text-sm text-red-600">{errors.gender}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Contact Number *
          </label>
          <div className="relative">
            <PhoneIcon className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <input
              type="tel"
              value={values.contact_number || ''}
              onChange={(e) => handleChange('contact_number', e.target.value)}
              className={`pl-10 input-field ${errors.contact_number ? 'border-red-500 focus:ring-red-200' : ''}`}
              placeholder="+91 9876543210"
            />
          </div>
          {errors.contact_number && (
            <p className="mt-1 text-sm text-red-600">{errors.contact_number}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Policy Number *
          </label>
          <div className="relative">
            <IdentificationIcon className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={values.policy_number || ''}
              onChange={(e) => handleChange('policy_number', e.target.value)}
              className={`pl-10 input-field ${errors.policy_number ? 'border-red-500 focus:ring-red-200' : ''}`}
              placeholder="Enter policy number"
            />
          </div>
          {errors.policy_number && (
            <p className="mt-1 text-sm text-red-600">{errors.policy_number}</p>
          )}
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Address *
          </label>
          <div className="relative">
            <MapPinIcon className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <textarea
              rows="3"
              value={values.address || ''}
              onChange={(e) => handleChange('address', e.target.value)}
              className={`pl-10 input-field ${errors.address ? 'border-red-500 focus:ring-red-200' : ''}`}
              placeholder="Enter complete address"
            />
          </div>
          {errors.address && (
            <p className="mt-1 text-sm text-red-600">{errors.address}</p>
          )}
        </div>
      </div>
    </motion.div>
  );
}