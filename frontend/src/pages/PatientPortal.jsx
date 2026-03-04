import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  MagnifyingGlassIcon,
  DocumentTextIcon,
  UserIcon,
  IdentificationIcon,
} from '@heroicons/react/24/outline';

export default function PatientPortal() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useState({
    claim_number: '',
    policy_number: '',
    patient_name: '',
  });
  const [searching, setSearching] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    
    // Check if at least one field is filled
    if (!searchParams.claim_number && !searchParams.policy_number && !searchParams.patient_name) {
      toast.error('Please fill at least one search field');
      return;
    }

    setSearching(true);
    try {
      const response = await axios.get('http://localhost:8000/api/patient/search', {
        params: searchParams,
      });

      if (response.data.found) {
        navigate(`/patient/track/${response.data.claim.claim_number}`);
      } else {
        toast.error('No claim found with the provided information');
      }
    } catch (error) {
      toast.error('Search failed. Please try again.');
      console.error('Search Error:', error);
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Patient Portal</h1>
          <p className="text-xl text-gray-600">Track Your Insurance Claim</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="glass-card rounded-2xl p-8"
        >
          <h2 className="text-2xl font-semibold text-gray-900 mb-8 flex items-center">
            <MagnifyingGlassIcon className="w-6 h-6 mr-2 text-blue-600" />
            Search Your Claim
          </h2>

          <form onSubmit={handleSearch} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <DocumentTextIcon className="w-4 h-4 inline mr-1" />
                Claim Number
              </label>
              <input
                type="text"
                value={searchParams.claim_number}
                onChange={(e) => setSearchParams(prev => ({ ...prev, claim_number: e.target.value }))}
                className="input-field"
                placeholder="Enter claim number"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <IdentificationIcon className="w-4 h-4 inline mr-1" />
                Policy Number
              </label>
              <input
                type="text"
                value={searchParams.policy_number}
                onChange={(e) => setSearchParams(prev => ({ ...prev, policy_number: e.target.value }))}
                className="input-field"
                placeholder="Enter policy number"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <UserIcon className="w-4 h-4 inline mr-1" />
                Patient Name
              </label>
              <input
                type="text"
                value={searchParams.patient_name}
                onChange={(e) => setSearchParams(prev => ({ ...prev, patient_name: e.target.value }))}
                className="input-field"
                placeholder="Enter patient name"
              />
            </div>

            <button
              type="submit"
              disabled={searching}
              className="btn-primary w-full"
            >
              {searching ? (
                <>
                  <span className="animate-spin inline-block mr-2">⌛</span>
                  Searching...
                </>
              ) : (
                <>
                  <MagnifyingGlassIcon className="w-5 h-5 mr-2 inline" />
                  Search Claim
                </>
              )}
            </button>
          </form>

          <div className="mt-8 text-center text-sm text-gray-500">
            <p>Enter any one of the above details to track your claim</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}