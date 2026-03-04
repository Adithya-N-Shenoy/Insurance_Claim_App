import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  BuildingOfficeIcon,
  CheckCircleIcon,
  ClockIcon,
  XCircleIcon,
  ArrowRightIcon,
} from '@heroicons/react/24/outline';

export default function InsuranceAgentPortal() {
  const [companies, setCompanies] = useState([]);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      const response = await axios.get('http://localhost:8000/api/agent/companies');
      setCompanies(response.data);
    } catch (error) {
      toast.error('Failed to fetch companies');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCompanyClaims = async (companyName) => {
    setSelectedCompany(companyName);
    try {
      const response = await axios.get(`http://localhost:8000/api/agent/claims/${encodeURIComponent(companyName)}`);
      setClaims(response.data);
    } catch (error) {
      toast.error('Failed to fetch claims');
      console.error('Error:', error);
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'Approved':
        return <CheckCircleIcon className="w-5 h-5 text-green-500" />;
      case 'Rejected':
        return <XCircleIcon className="w-5 h-5 text-red-500" />;
      default:
        return <ClockIcon className="w-5 h-5 text-yellow-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'Approved':
        return 'bg-green-100 text-green-800';
      case 'Rejected':
        return 'bg-red-100 text-red-800';
      case 'Submitted':
        return 'bg-yellow-100 text-yellow-800';
      case 'Under Review':
        return 'bg-blue-100 text-blue-800';
      case 'Documents Requested':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Insurance Agent Portal</h1>
          <p className="text-xl text-gray-600">Review and approve claims with transparent breakdown</p>
        </motion.div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Companies Sidebar */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-1"
          >
            <div className="glass-card rounded-2xl p-6 sticky top-24">
              <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                <BuildingOfficeIcon className="w-5 h-5 mr-2 text-blue-600" />
                Insurance Companies
              </h2>
              
              <div className="space-y-3">
                {companies.map((company) => (
                  <button
                    key={company.name}
                    onClick={() => fetchCompanyClaims(company.name)}
                    className={`w-full p-4 rounded-xl text-left transition-all duration-200 ${
                      selectedCompany === company.name
                        ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                        : 'bg-white hover:bg-gray-50 border border-gray-200'
                    }`}
                  >
                    <div className="font-semibold mb-2">{company.name}</div>
                    <div className="flex items-center justify-between text-sm">
                      <span className={selectedCompany === company.name ? 'text-blue-100' : 'text-gray-500'}>
                        Total: {company.total_claims || 0}
                      </span>
                      <span className="flex items-center">
                        <ClockIcon className="w-4 h-4 mr-1" />
                        {company.pending || 0}
                      </span>
                      <span className="flex items-center">
                        <CheckCircleIcon className="w-4 h-4 mr-1" />
                        {company.approved || 0}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Claims List */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-3"
          >
            {selectedCompany ? (
              <div className="glass-card rounded-2xl p-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-6">
                  {selectedCompany} - Claims
                </h2>

                {claims.length === 0 ? (
                  <div className="text-center py-12">
                    <BuildingOfficeIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">No claims found for this company</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {claims.map((claim) => (
                      <div
                        key={claim.claim_number}
                        className="border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-shadow"
                      >
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <span className="text-sm font-mono text-gray-500">
                              {claim.claim_number}
                            </span>
                            <h3 className="text-lg font-semibold text-gray-900 mt-1">
                              {claim.patient_info?.full_name}
                            </h3>
                          </div>
                          <span className={`px-3 py-1 rounded-full text-sm font-medium flex items-center ${getStatusColor(claim.status)}`}>
                            {getStatusIcon(claim.status)}
                            <span className="ml-1">{claim.status}</span>
                          </span>
                        </div>

                        <div className="grid grid-cols-3 gap-4 mb-4">
                          <div>
                            <p className="text-sm text-gray-500">Policy Number</p>
                            <p className="font-medium">{claim.patient_info?.policy_number}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">Requested Amount</p>
                            <p className="font-medium text-gray-900">
                              ₹{claim.total_requested?.toLocaleString()}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">Submitted</p>
                            <p className="font-medium">
                              {new Date(claim.created_at).toLocaleDateString()}
                            </p>
                          </div>
                        </div>

                        <Link
                          to={`/agent/review/${claim.claim_number}`}
                          className="inline-flex items-center text-blue-600 hover:text-blue-700 font-medium"
                        >
                          Review Claim
                          <ArrowRightIcon className="w-4 h-4 ml-1" />
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="glass-card rounded-2xl p-12 text-center">
                <BuildingOfficeIcon className="w-20 h-20 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Select an Insurance Company
                </h3>
                <p className="text-gray-500">
                  Choose a company from the sidebar to view their claims
                </p>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}