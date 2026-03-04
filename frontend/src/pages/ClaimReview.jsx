import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  UserIcon,
  BuildingOfficeIcon,
  DocumentTextIcon,
  CheckCircleIcon,
  XCircleIcon,
  ArrowPathIcon,
  PlusCircleIcon,
  EyeIcon,
  ArrowDownTrayIcon,
  PencilIcon,
  CurrencyRupeeIcon,
} from '@heroicons/react/24/outline';

export default function ClaimReview() {
  const { claimNumber } = useParams();
  const navigate = useNavigate();
  const [claim, setClaim] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showDocumentModal, setShowDocumentModal] = useState(false);
  const [viewingDocument, setViewingDocument] = useState(null);
  const [documentRequest, setDocumentRequest] = useState({
    document_id: `DOC-${Date.now()}`,
    description: '',
  });
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'approved', 'rejected', 'pending'
  
  // Store review data separately from fetched claim to prevent overwrites
  const [reviewData, setReviewData] = useState({
    medical_charges: {},
    agent_info: {
      agent_name: '',
      email: '',
      contact_number: '',
    },
    review_notes: '',
    status: 'Under Review',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);

  useEffect(() => {
    fetchClaim();
    
    // Poll for document updates only (not full claim data)
    const interval = setInterval(() => {
      checkForDocumentUpdates();
    }, 3000);
    
    return () => clearInterval(interval);
  }, [claimNumber]);

  // Separate function to check only for document updates
  const checkForDocumentUpdates = async () => {
    try {
      const response = await axios.get(`http://localhost:8000/api/hospital/claims/${claimNumber}`);
      const newClaim = response.data;
      
      // Only update documents if they've changed, preserve review data
      if (JSON.stringify(newClaim.requested_documents) !== JSON.stringify(claim?.requested_documents) ||
          JSON.stringify(newClaim.submitted_documents) !== JSON.stringify(claim?.submitted_documents)) {
        console.log("Document update detected!");
        setClaim(prevClaim => ({
          ...prevClaim,
          requested_documents: newClaim.requested_documents,
          submitted_documents: newClaim.submitted_documents
        }));
      }
    } catch (error) {
      console.error('Failed to check for updates:', error);
    }
  };

  const fetchClaim = async () => {
    try {
      const response = await axios.get(`http://localhost:8000/api/hospital/claims/${claimNumber}`);
      setClaim(response.data);
      
      // Initialize review data with existing approved amounts
      const medicalCharges = {};
      Object.entries(response.data.medical_charges || {}).forEach(([key, value]) => {
        medicalCharges[key] = {
          ...value,
          approved: value.approved || 0,
          rejected: value.rejected || 0,
          reason: value.reason || '',
          status: value.status || 'Pending',
        };
      });
      
      setReviewData(prev => ({
        ...prev,
        medical_charges: medicalCharges,
        agent_info: {
          agent_name: response.data.agent_info?.agent_name || '',
          email: response.data.agent_info?.email || '',
          contact_number: response.data.agent_info?.contact_number || '',
        },
        review_notes: response.data.review_notes || '',
        status: response.data.status || 'Under Review',
      }));
    } catch (error) {
      toast.error('Failed to fetch claim');
      navigate('/agent');
    } finally {
      setLoading(false);
    }
  };

  const handleFieldChange = (field, type, value) => {
    setReviewData(prev => {
      const newCharges = { ...prev.medical_charges };
      
      if (!newCharges[field]) {
        newCharges[field] = { requested: 0 };
      }
      
      const requested = newCharges[field].requested || 0;
      
      if (type === 'approved') {
        const approved = parseFloat(value) || 0;
        // Ensure approved doesn't exceed requested
        const validApproved = Math.min(approved, requested);
        newCharges[field] = {
          ...newCharges[field],
          approved: validApproved,
          rejected: requested - validApproved,
          status: validApproved === requested ? 'Approved' : validApproved > 0 ? 'Partial' : 'Pending',
        };
      } else if (type === 'rejected') {
        const rejected = parseFloat(value) || 0;
        // Ensure rejected doesn't exceed requested
        const validRejected = Math.min(rejected, requested);
        newCharges[field] = {
          ...newCharges[field],
          rejected: validRejected,
          approved: requested - validRejected,
          status: validRejected === 0 ? 'Pending' : validRejected === requested ? 'Rejected' : 'Partial',
        };
      } else if (type === 'reason') {
        newCharges[field] = {
          ...newCharges[field],
          reason: value,
        };
      }
      
      return {
        ...prev,
        medical_charges: newCharges,
      };
    });
    
    // Auto-save indicator
    setLastSaved(new Date());
  };

  const handleApproveAll = () => {
    setReviewData(prev => {
      const newCharges = { ...prev.medical_charges };
      
      Object.keys(newCharges).forEach(key => {
        const requested = newCharges[key].requested || 0;
        if (requested > 0) {
          newCharges[key] = {
            ...newCharges[key],
            approved: requested,
            rejected: 0,
            status: 'Approved',
            reason: ''
          };
        }
      });
      
      return {
        ...prev,
        medical_charges: newCharges
      };
    });
    
    toast.success('All amounts approved');
    setLastSaved(new Date());
  };

  const handleApproveField = (field) => {
    setReviewData(prev => {
      const newCharges = { ...prev.medical_charges };
      const requested = newCharges[field].requested || 0;
      
      newCharges[field] = {
        ...newCharges[field],
        approved: requested,
        rejected: 0,
        status: 'Approved',
        reason: ''
      };
      
      return {
        ...prev,
        medical_charges: newCharges
      };
    });
    
    toast.success(`${field.split('_').join(' ')} approved`);
    setLastSaved(new Date());
  };

  const handleRejectField = (field) => {
    setReviewData(prev => {
      const newCharges = { ...prev.medical_charges };
      const requested = newCharges[field].requested || 0;
      
      newCharges[field] = {
        ...newCharges[field],
        approved: 0,
        rejected: requested,
        status: 'Rejected',
        reason: prev.review_notes || 'Rejected by agent'
      };
      
      return {
        ...prev,
        medical_charges: newCharges
      };
    });
    
    toast.success(`${field.split('_').join(' ')} rejected`);
    setLastSaved(new Date());
  };

  const handleResetField = (field) => {
    setReviewData(prev => {
      const newCharges = { ...prev.medical_charges };
      const requested = newCharges[field].requested || 0;
      
      newCharges[field] = {
        ...newCharges[field],
        approved: 0,
        rejected: 0,
        status: 'Pending',
        reason: ''
      };
      
      return {
        ...prev,
        medical_charges: newCharges
      };
    });
    
    toast.success(`${field.split('_').join(' ')} reset to pending`);
    setLastSaved(new Date());
  };

  const handleRequestDocument = async () => {
    if (!documentRequest.description.trim()) {
      toast.error('Please enter document description');
      return;
    }

    try {
      const response = await axios.post(
        `http://localhost:8000/api/agent/request-document/${claimNumber}`,
        {
          document_id: documentRequest.document_id,
          description: documentRequest.description,
        }
      );

      if (response.data.success) {
        toast.success('Document requested successfully');
        setShowDocumentModal(false);
        setDocumentRequest({
          document_id: `DOC-${Date.now()}`,
          description: '',
        });
        
        // Update status locally without affecting approval edits
        setReviewData(prev => ({
          ...prev,
          status: 'Documents Requested'
        }));
        
        // Fetch updated claim data for documents only
        const updatedClaim = await axios.get(`http://localhost:8000/api/hospital/claims/${claimNumber}`);
        setClaim(updatedClaim.data);
      }
    } catch (error) {
      toast.error('Failed to request document');
      console.error('Document request error:', error);
    }
  };

  // Handle document view
  const handleViewDocument = (doc) => {
    console.log("Viewing document:", doc);
    
    if (doc.file_id) {
      setViewingDocument(doc);
    } else {
      toast.error('Document file not found');
    }
  };

  // Handle document download
  const handleDownloadDocument = (doc) => {
    console.log("Downloading document:", doc);
    
    if (doc.file_id) {
      toast.success(`Downloading ${doc.filename || 'document'}...`);
      
      // Simulate download
      setTimeout(() => {
        toast.success('Download complete!');
      }, 1500);
    } else {
      toast.error('Document file not found');
    }
  };

  const handleCloseDocument = () => {
    setViewingDocument(null);
  };

  const handleRejectClaim = async () => {
    if (!reviewData.review_notes) {
      toast.error('Please add review notes for rejection');
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // Ensure all items have proper status based on current approvals
      const newCharges = { ...reviewData.medical_charges };
      Object.keys(newCharges).forEach(key => {
        const requested = newCharges[key].requested || 0;
        const approved = newCharges[key].approved || 0;
        
        if (requested > 0) {
          if (approved === 0) {
            newCharges[key] = {
              ...newCharges[key],
              rejected: requested,
              status: 'Rejected',
              reason: reviewData.review_notes || 'Claim rejected',
            };
          } else if (approved < requested) {
            newCharges[key] = {
              ...newCharges[key],
              rejected: requested - approved,
              status: 'Partial',
            };
          }
        }
      });
      
      const updatedReviewData = {
        ...reviewData,
        medical_charges: newCharges,
        status: 'Rejected'
      };
      
      const response = await axios.post(
        `http://localhost:8000/api/agent/review/${claimNumber}`,
        updatedReviewData
      );
      
      if (response.data.success) {
        toast.success('Claim rejected successfully');
        setTimeout(() => navigate('/agent'), 1500);
      }
    } catch (error) {
      toast.error('Failed to reject claim');
      console.error('Rejection error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleApproveClaim = async () => {
    setIsSubmitting(true);
    
    try {
      // Ensure all items have proper status based on current approvals
      const newCharges = { ...reviewData.medical_charges };
      Object.keys(newCharges).forEach(key => {
        const requested = newCharges[key].requested || 0;
        const approved = newCharges[key].approved || 0;
        
        if (requested > 0) {
          if (approved === 0) {
            newCharges[key] = {
              ...newCharges[key],
              approved: requested,
              rejected: 0,
              status: 'Approved'
            };
          } else if (approved < requested) {
            newCharges[key] = {
              ...newCharges[key],
              rejected: requested - approved,
              status: 'Partial'
            };
          } else {
            newCharges[key] = {
              ...newCharges[key],
              status: 'Approved'
            };
          }
        }
      });
      
      const updatedReviewData = {
        ...reviewData,
        medical_charges: newCharges,
        status: 'Approved'
      };
      
      const response = await axios.post(
        `http://localhost:8000/api/agent/review/${claimNumber}`,
        updatedReviewData
      );
      
      if (response.data.success) {
        toast.success('Claim approved successfully');
        setTimeout(() => navigate('/agent'), 1500);
      }
    } catch (error) {
      toast.error('Failed to approve claim');
      console.error('Approval error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const calculateTotals = () => {
    let requested = 0;
    let approved = 0;
    let rejected = 0;
    let pending = 0;
    let partial = 0;
    let approvedCount = 0;
    let rejectedCount = 0;
    
    Object.values(reviewData.medical_charges).forEach(charge => {
      const chargeRequested = charge.requested || 0;
      requested += chargeRequested;
      approved += charge.approved || 0;
      rejected += charge.rejected || 0;
      
      if (chargeRequested > 0) {
        if (charge.status === 'Pending') pending++;
        else if (charge.status === 'Partial') partial++;
        else if (charge.status === 'Approved') approvedCount++;
        else if (charge.status === 'Rejected') rejectedCount++;
      }
    });
    
    return { 
      requested, 
      approved, 
      rejected, 
      pending, 
      partial, 
      approvedCount, 
      rejectedCount,
      total: requested,
      netApproved: approved
    };
  };

  const hasRequestedDocuments = claim?.requested_documents?.length > 0;
  const hasPendingDocuments = claim?.requested_documents?.some(doc => doc.status !== 'Submitted');
  const allDocumentsSubmitted = hasRequestedDocuments && 
    claim?.requested_documents?.every(doc => doc.status === 'Submitted');

  const getFilteredCharges = () => {
    const charges = Object.entries(reviewData.medical_charges)
      .filter(([_, data]) => (data.requested || 0) > 0); // Only show fields with amounts
    
    if (activeTab === 'all') return charges;
    if (activeTab === 'pending') {
      return charges.filter(([_, data]) => data.status === 'Pending' || data.status === 'Partial');
    }
    if (activeTab === 'approved') {
      return charges.filter(([_, data]) => data.status === 'Approved');
    }
    if (activeTab === 'rejected') {
      return charges.filter(([_, data]) => data.status === 'Rejected');
    }
    return charges;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading claim details...</p>
        </div>
      </div>
    );
  }

  if (!claim) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Claim not found</p>
      </div>
    );
  }

  const totals = calculateTotals();
  const filteredCharges = getFilteredCharges();

  return (
    <div className="min-h-screen pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Review Claim</h1>
              <p className="text-gray-600">Claim #{claimNumber}</p>
            </div>
            <div className="flex items-center space-x-4">
              {lastSaved && (
                <span className="text-xs text-gray-500">
                  Last edit: {lastSaved.toLocaleTimeString()}
                </span>
              )}
              <span className={`px-4 py-2 rounded-full text-sm font-semibold ${
                reviewData.status === 'Approved' ? 'bg-green-100 text-green-800' :
                reviewData.status === 'Rejected' ? 'bg-red-100 text-red-800' :
                reviewData.status === 'Documents Requested' ? 'bg-orange-100 text-orange-800' :
                'bg-blue-100 text-blue-800'
              }`}>
                {reviewData.status}
              </span>
            </div>
          </div>

          {/* Document Request Modal */}
          {showDocumentModal && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white rounded-2xl p-8 max-w-md w-full mx-4"
              >
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Request Document</h2>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Document Description
                    </label>
                    <textarea
                      rows="4"
                      value={documentRequest.description}
                      onChange={(e) => setDocumentRequest(prev => ({
                        ...prev,
                        description: e.target.value
                      }))}
                      className="input-field"
                      placeholder="e.g., Please provide discharge summary, Please upload policy document..."
                    />
                  </div>
                  
                  <div className="flex space-x-4 pt-4">
                    <button
                      onClick={() => setShowDocumentModal(false)}
                      className="btn-secondary flex-1"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleRequestDocument}
                      className="btn-primary flex-1"
                    >
                      Request Document
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          )}

          {/* Document Viewer Modal */}
          {viewingDocument && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white rounded-2xl p-8 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto"
              >
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Document Viewer</h2>
                  <button
                    onClick={handleCloseDocument}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    <XCircleIcon className="w-6 h-6" />
                  </button>
                </div>
                
                <div className="space-y-4">
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="font-medium text-gray-900">Document: {viewingDocument.description || 'Document'}</p>
                    <p className="text-sm text-gray-500 mt-1">
                      Submitted: {new Date(viewingDocument.submitted_at).toLocaleString()}
                    </p>
                    <p className="text-sm text-gray-500">
                      File: {viewingDocument.filename || 'document.pdf'}
                    </p>
                  </div>
                  
                  {/* Document Preview */}
                  <div className="border-2 border-gray-200 rounded-lg p-8 bg-gray-50 min-h-[400px]">
                    {viewingDocument.filename?.toLowerCase().endsWith('.pdf') ? (
                      <div className="text-center">
                        <DocumentTextIcon className="w-24 h-24 mx-auto mb-4 text-gray-400" />
                        <p className="text-gray-600 font-medium">PDF Document</p>
                        <p className="text-sm text-gray-500 mt-2">{viewingDocument.filename}</p>
                      </div>
                    ) : viewingDocument.filename?.match(/\.(jpg|jpeg|png|gif|bmp|webp)$/i) ? (
                      <div className="text-center">
                        <p className="text-gray-600 font-medium mb-4">Image Preview</p>
                        <div className="bg-gray-300 h-64 flex items-center justify-center rounded-lg">
                          <span className="text-gray-600 text-lg">🖼️ {viewingDocument.filename}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center">
                        <DocumentTextIcon className="w-24 h-24 mx-auto mb-4 text-gray-400" />
                        <p className="text-gray-600 font-medium">Document</p>
                        <p className="text-sm text-gray-500 mt-2">{viewingDocument.filename}</p>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex justify-end space-x-4 pt-4">
                    <button
                      onClick={() => handleDownloadDocument(viewingDocument)}
                      className="btn-secondary flex items-center"
                    >
                      <ArrowDownTrayIcon className="w-5 h-5 mr-2" />
                      Download
                    </button>
                    <button
                      onClick={handleCloseDocument}
                      className="btn-primary"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          )}

          {/* Documents Section */}
          {hasRequestedDocuments && (
            <div className="glass-card rounded-2xl p-6 mb-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <DocumentTextIcon className="w-5 h-5 mr-2 text-blue-600" />
                Requested Documents
              </h2>
              
              <div className="space-y-4">
                {claim.requested_documents.map((doc, index) => {
                  const isSubmitted = doc.status === 'Submitted' || 
                                     claim.submitted_documents?.some(
                                       sd => sd.document_id === doc.document_id
                                     );
                  
                  const submittedDoc = claim.submitted_documents?.find(
                    sd => sd.document_id === doc.document_id
                  );
                  
                  const fileId = doc.file_id || submittedDoc?.file_id;
                  const filename = doc.filename || submittedDoc?.filename || 'document';
                  const fileExt = filename.split('.').pop()?.toUpperCase() || 'FILE';
                  const submittedAt = doc.submitted_at || submittedDoc?.submitted_at;
                  
                  return (
                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <p className="font-medium text-gray-900">{doc.description}</p>
                          <p className="text-sm text-gray-500">
                            Requested: {new Date(doc.requested_at).toLocaleDateString()}
                          </p>
                          {submittedAt && (
                            <p className="text-xs text-green-600 mt-1">
                              Submitted: {new Date(submittedAt).toLocaleString()}
                            </p>
                          )}
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          isSubmitted ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {isSubmitted ? 'Submitted' : 'Pending'}
                        </span>
                      </div>
                      
                      {isSubmitted && fileId && (
                        <div className="mt-3 p-4 bg-green-50 rounded-lg">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <CheckCircleIcon className="w-5 h-5 text-green-600" />
                              <div>
                                <p className="text-sm font-medium text-green-800">
                                  Document Uploaded by Patient
                                </p>
                                <p className="text-xs text-green-600">
                                  {new Date(submittedAt).toLocaleString()}
                                </p>
                                <p className="text-xs text-gray-500 mt-1">
                                  File: {filename} ({fileExt})
                                </p>
                              </div>
                            </div>
                            <div className="flex space-x-2">
                              <button
                                onClick={() => handleViewDocument({
                                  file_id: fileId,
                                  filename: filename,
                                  description: doc.description,
                                  submitted_at: submittedAt
                                })}
                                className="flex items-center px-3 py-1.5 bg-white text-blue-600 rounded-lg hover:bg-blue-50 transition-colors text-sm"
                              >
                                <EyeIcon className="w-4 h-4 mr-1" />
                                View
                              </button>
                              <button
                                onClick={() => handleDownloadDocument({
                                  file_id: fileId,
                                  filename: filename
                                })}
                                className="flex items-center px-3 py-1.5 bg-white text-green-600 rounded-lg hover:bg-green-50 transition-colors text-sm"
                              >
                                <ArrowDownTrayIcon className="w-4 h-4 mr-1" />
                                Download
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Summary Cards */}
          <div className="grid grid-cols-5 gap-4 mb-8">
            <div className="bg-white rounded-xl p-4 border border-gray-200">
              <p className="text-sm text-gray-500">Total Requested</p>
              <p className="text-2xl font-bold text-gray-900">₹{totals.requested.toLocaleString()}</p>
            </div>
            <div className="bg-white rounded-xl p-4 border border-gray-200">
              <p className="text-sm text-gray-500">Total Approved</p>
              <p className="text-2xl font-bold text-green-600">₹{totals.approved.toLocaleString()}</p>
            </div>
            <div className="bg-white rounded-xl p-4 border border-gray-200">
              <p className="text-sm text-gray-500">Total Rejected</p>
              <p className="text-2xl font-bold text-red-600">₹{totals.rejected.toLocaleString()}</p>
            </div>
            <div className="bg-white rounded-xl p-4 border border-gray-200">
              <p className="text-sm text-gray-500">Pending Items</p>
              <p className="text-2xl font-bold text-yellow-600">{totals.pending}</p>
            </div>
            <div className="bg-white rounded-xl p-4 border border-gray-200">
              <p className="text-sm text-gray-500">Partial Items</p>
              <p className="text-2xl font-bold text-orange-600">{totals.partial}</p>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex space-x-4 mb-6 border-b border-gray-200">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 py-2 font-medium text-sm transition-colors relative ${
                activeTab === 'all' 
                  ? 'text-blue-600 border-b-2 border-blue-600' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              All Items ({Object.keys(reviewData.medical_charges).length})
            </button>
            <button
              onClick={() => setActiveTab('pending')}
              className={`px-4 py-2 font-medium text-sm transition-colors relative ${
                activeTab === 'pending' 
                  ? 'text-yellow-600 border-b-2 border-yellow-600' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Pending & Partial ({totals.pending + totals.partial})
            </button>
            <button
              onClick={() => setActiveTab('approved')}
              className={`px-4 py-2 font-medium text-sm transition-colors relative ${
                activeTab === 'approved' 
                  ? 'text-green-600 border-b-2 border-green-600' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Approved ({totals.approvedCount})
            </button>
            <button
              onClick={() => setActiveTab('rejected')}
              className={`px-4 py-2 font-medium text-sm transition-colors relative ${
                activeTab === 'rejected' 
                  ? 'text-red-600 border-b-2 border-red-600' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Rejected ({totals.rejectedCount})
            </button>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Left Column - Claim Info */}
            <div className="lg:col-span-1 space-y-6">
              {/* Patient Information */}
              <div className="glass-card rounded-2xl p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <UserIcon className="w-5 h-5 mr-2 text-blue-600" />
                  Patient Information
                </h2>
                
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-500">Name</p>
                    <p className="font-medium">{claim.patient_info?.full_name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">DOB</p>
                    <p className="font-medium">{claim.patient_info?.date_of_birth}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Gender</p>
                    <p className="font-medium">{claim.patient_info?.gender}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Contact</p>
                    <p className="font-medium">{claim.patient_info?.contact_number}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Policy</p>
                    <p className="font-medium">{claim.patient_info?.policy_number}</p>
                  </div>
                </div>
              </div>

              {/* Admission Details */}
              <div className="glass-card rounded-2xl p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Admission Details</h2>
                
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-500">Admission</p>
                    <p className="font-medium">{claim.admission_details?.admission_date}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Discharge</p>
                    <p className="font-medium">{claim.admission_details?.discharge_date}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Type</p>
                    <p className="font-medium">{claim.admission_details?.admission_type}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Length of Stay</p>
                    <p className="font-medium">{claim.admission_details?.length_of_stay} days</p>
                  </div>
                </div>
              </div>

              {/* Hospital Staff */}
              <div className="glass-card rounded-2xl p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <BuildingOfficeIcon className="w-5 h-5 mr-2 text-blue-600" />
                  Hospital Contact
                </h2>
                
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-500">Staff</p>
                    <p className="font-medium">{claim.hospital_staff?.staff_name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Designation</p>
                    <p className="font-medium">{claim.hospital_staff?.designation}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Contact</p>
                    <p className="font-medium">{claim.hospital_staff?.contact_number}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Email</p>
                    <p className="font-medium">{claim.hospital_staff?.email}</p>
                  </div>
                </div>
              </div>

              {/* Agent Information */}
              <div className="glass-card rounded-2xl p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Agent Information</h2>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Agent Name *
                    </label>
                    <input
                      type="text"
                      value={reviewData.agent_info.agent_name}
                      onChange={(e) => setReviewData(prev => ({
                        ...prev,
                        agent_info: { ...prev.agent_info, agent_name: e.target.value }
                      }))}
                      className="input-field"
                      placeholder="Enter agent name"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email *
                    </label>
                    <input
                      type="email"
                      value={reviewData.agent_info.email}
                      onChange={(e) => setReviewData(prev => ({
                        ...prev,
                        agent_info: { ...prev.agent_info, email: e.target.value }
                      }))}
                      className="input-field"
                      placeholder="agent@insurance.com"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Contact Number *
                    </label>
                    <input
                      type="text"
                      value={reviewData.agent_info.contact_number}
                      onChange={(e) => setReviewData(prev => ({
                        ...prev,
                        agent_info: { ...prev.agent_info, contact_number: e.target.value }
                      }))}
                      className="input-field"
                      placeholder="+91 9876543210"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Review Notes
                    </label>
                    <textarea
                      rows="3"
                      value={reviewData.review_notes}
                      onChange={(e) => setReviewData(prev => ({
                        ...prev,
                        review_notes: e.target.value
                      }))}
                      className="input-field"
                      placeholder="Add review notes (required for rejection)..."
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Medical Charges Review */}
            <div className="lg:col-span-2">
              <div className="glass-card rounded-2xl p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">
                    {activeTab === 'all' && 'All Medical Charges'}
                    {activeTab === 'pending' && 'Pending & Partial Items'}
                    {activeTab === 'approved' && 'Approved Items'}
                    {activeTab === 'rejected' && 'Rejected Items'}
                  </h2>
                  <button
                    onClick={handleApproveAll}
                    className="btn-secondary flex items-center text-sm"
                    disabled={isSubmitting}
                  >
                    <CheckCircleIcon className="w-4 h-4 mr-2" />
                    Approve All
                  </button>
                </div>

                <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                  {filteredCharges.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      No {activeTab} items found
                    </div>
                  ) : (
                    filteredCharges.map(([field, data]) => (
                      <div key={field} className="border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="font-semibold text-gray-900">
                            {field.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                          </h3>
                          <div className="flex items-center space-x-2">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium
                              ${data.status === 'Approved' ? 'bg-green-100 text-green-800' : 
                                data.status === 'Partial' ? 'bg-yellow-100 text-yellow-800' :
                                data.status === 'Rejected' ? 'bg-red-100 text-red-800' :
                                'bg-gray-100 text-gray-800'}`}>
                              {data.status}
                            </span>
                            {data.status !== 'Pending' && (
                              <button
                                onClick={() => handleResetField(field)}
                                className="p-1 text-gray-400 hover:text-gray-600"
                                title="Reset to pending"
                              >
                                <ArrowPathIcon className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-3 gap-4 mb-4">
                          <div>
                            <p className="text-xs text-gray-500">Requested</p>
                            <p className="font-medium text-gray-900">₹{data.requested?.toLocaleString()}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Approved</p>
                            <input
                              type="number"
                              min="0"
                              max={data.requested}
                              step="0.01"
                              value={data.approved || 0}
                              onChange={(e) => handleFieldChange(field, 'approved', e.target.value)}
                              disabled={isSubmitting}
                              className="w-full px-3 py-1 border border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 text-sm"
                            />
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Rejected</p>
                            <input
                              type="number"
                              min="0"
                              max={data.requested}
                              step="0.01"
                              value={data.rejected || 0}
                              onChange={(e) => handleFieldChange(field, 'rejected', e.target.value)}
                              disabled={isSubmitting}
                              className="w-full px-3 py-1 border border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 text-sm"
                            />
                          </div>
                        </div>
                        
                        {/* Action Buttons for each field */}
                        <div className="flex space-x-2 mt-2">
                          {data.status !== 'Approved' && (
                            <button
                              onClick={() => handleApproveField(field)}
                              disabled={isSubmitting}
                              className="flex-1 px-3 py-1.5 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                            >
                              Approve
                            </button>
                          )}
                          {data.status !== 'Rejected' && (
                            <button
                              onClick={() => handleRejectField(field)}
                              disabled={isSubmitting}
                              className="flex-1 px-3 py-1.5 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
                            >
                              Reject
                            </button>
                          )}
                        </div>
                        
                        {/* Reason input for partial/rejected */}
                        {(data.status === 'Partial' || data.status === 'Rejected') && (
                          <div className="mt-3">
                            <input
                              type="text"
                              placeholder="Enter reason..."
                              value={data.reason || ''}
                              onChange={(e) => handleFieldChange(field, 'reason', e.target.value)}
                              disabled={isSubmitting}
                              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
                            />
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>

                {/* Final Action Buttons */}
                <div className="mt-8 flex justify-end space-x-4">
                  <button
                    onClick={() => setShowDocumentModal(true)}
                    className="btn-secondary flex items-center"
                    disabled={isSubmitting}
                  >
                    <PlusCircleIcon className="w-5 h-5 mr-2" />
                    Request Document
                  </button>
                  
                  <button
                    onClick={handleRejectClaim}
                    disabled={isSubmitting}
                    className="px-6 py-3 bg-red-600 text-white font-semibold rounded-xl hover:bg-red-700 transition-all duration-300 flex items-center disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <>
                        <ArrowPathIcon className="w-5 h-5 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <XCircleIcon className="w-5 h-5 mr-2" />
                        Reject Claim
                      </>
                    )}
                  </button>
                  
                  <button
                    onClick={handleApproveClaim}
                    disabled={isSubmitting}
                    className="btn-primary flex items-center disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <>
                        <ArrowPathIcon className="w-5 h-5 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <CheckCircleIcon className="w-5 h-5 mr-2" />
                        Approve Claim
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}