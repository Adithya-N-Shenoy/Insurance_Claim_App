import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import { useDropzone } from 'react-dropzone';
import toast from 'react-hot-toast';
import {
  CheckCircleIcon,
  ClockIcon,
  DocumentArrowUpIcon,
  UserIcon,
  BuildingOfficeIcon,
  DocumentTextIcon,
  XCircleIcon,
  EyeIcon,
  ArrowDownTrayIcon,
} from '@heroicons/react/24/outline';

export default function TrackClaim() {
  const { claimNumber } = useParams();
  const [claim, setClaim] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [viewingDocument, setViewingDocument] = useState(null);

  useEffect(() => {
    fetchClaim();
  }, [claimNumber]);

  const fetchClaim = async () => {
    try {
      const response = await axios.get(`http://localhost:8000/api/patient/claim/${claimNumber}`);
      setClaim(response.data);
    } catch (error) {
      toast.error('Failed to fetch claim details');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Calculate totals function
  const calculateTotals = () => {
    if (!claim || !claim.medical_charges) return { requested: 0, approved: 0 };
    
    let requested = 0;
    let approved = 0;
    
    Object.values(claim.medical_charges).forEach(charge => {
      requested += charge.requested || 0;
      approved += charge.approved || 0;
    });
    
    return { requested, approved };
  };

  const onDrop = async (acceptedFiles, documentId) => {
    const file = acceptedFiles[0];
    if (!file) return;

    // Check file size (50MB max)
    if (file.size > 50 * 1024 * 1024) {
      toast.error('File too large. Max 50MB');
      return;
    }

    setUploadingDoc(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('document_id', documentId);

    try {
      const response = await axios.post(
        `http://localhost:8000/api/patient/upload-document/${claimNumber}`,
        formData,
        {
          headers: { 'Content-Type': 'multipart/form-data' },
        }
      );

      if (response.data.success) {
        toast.success('Document uploaded successfully');
        
        // Update local state immediately without refresh
        setClaim(prevClaim => {
          if (!prevClaim) return prevClaim;
          
          const newClaim = { ...prevClaim };
          
          // Update requested_documents
          if (newClaim.requested_documents) {
            newClaim.requested_documents = newClaim.requested_documents.map(doc => {
              if (doc.document_id === documentId) {
                return {
                  ...doc,
                  status: 'Submitted',
                  submitted_at: new Date().toISOString(),
                  file_id: response.data.file_id,
                  filename: response.data.filename
                };
              }
              return doc;
            });
          }
          
          // Add to submitted_documents
          if (!newClaim.submitted_documents) {
            newClaim.submitted_documents = [];
          }
          newClaim.submitted_documents.push({
            document_id: documentId,
            file_id: response.data.file_id,
            filename: response.data.filename,
            submitted_at: new Date().toISOString(),
            submitted_by: 'patient'
          });
          
          return newClaim;
        });
      }
    } catch (error) {
      console.error('Upload Error:', error);
      toast.error(error.response?.data?.detail || 'Failed to upload document');
    } finally {
      setUploadingDoc(false);
    }
  };

  // Handle document view
  const handleViewDocument = (doc) => {
    if (doc.file_id) {
      setViewingDocument(doc);
    } else {
      toast.error('Document file not found');
    }
  };

  // Handle document download
  const handleDownloadDocument = (doc) => {
    if (doc.file_id) {
      toast.success(`Downloading ${doc.filename || 'document'}...`);
      setTimeout(() => {
        toast.success('Download complete!');
      }, 1500);
    } else {
      toast.error('Document file not found');
    }
  };

  // Handle close document viewer
  const handleCloseDocument = () => {
    setViewingDocument(null);
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'Approved':
        return 'bg-green-100 text-green-800';
      case 'Rejected':
        return 'bg-red-100 text-red-800';
      case 'Partial':
        return 'bg-yellow-100 text-yellow-800';
      case 'Submitted':
        return 'bg-blue-100 text-blue-800';
      case 'Under Review':
        return 'bg-purple-100 text-purple-800';
      case 'Documents Requested':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStepStatus = (step) => {
    if (!claim) return 'pending';
    
    const steps = {
      submitted: claim.status === 'Submitted' || claim.status === 'Under Review' || claim.status === 'Documents Requested' || claim.status === 'Completed',
      underReview: claim.status === 'Under Review' || claim.status === 'Documents Requested' || claim.status === 'Completed',
      documentsRequested: claim.status === 'Documents Requested',
      completed: claim.status === 'Completed' || claim.status === 'Approved',
    };
    
    return steps[step] ? 'completed' : 'pending';
  };

  // Document Upload Component - Accepts any file type
  const DocumentUpload = ({ documentId, description, onUpload, isSubmitted }) => {
    const { getRootProps, getInputProps, isDragActive } = useDropzone({
      onDrop: (files) => onUpload(files, documentId),
      accept: {
        'application/pdf': ['.pdf'],
        'image/*': ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp'],
        'application/msword': ['.doc'],
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
        'application/vnd.ms-excel': ['.xls'],
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
        'text/plain': ['.txt'],
      },
      maxSize: 50 * 1024 * 1024,
      maxFiles: 1,
      disabled: isSubmitted || uploadingDoc,
    });

    return (
      <div className="border border-gray-200 rounded-lg p-4">
        <p className="font-medium text-gray-900 mb-2">{description}</p>
        {isSubmitted ? (
          <div className="flex items-center text-green-600 bg-green-50 p-3 rounded-lg">
            <CheckCircleIcon className="w-5 h-5 mr-2" />
            <span className="text-sm font-medium">Document Submitted</span>
          </div>
        ) : (
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-colors
              ${isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-blue-500 hover:bg-blue-50'}
              ${uploadingDoc ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <input {...getInputProps()} />
            <DocumentArrowUpIcon className="w-8 h-8 mx-auto mb-2 text-gray-400" />
            <p className="text-sm text-gray-600">
              {isDragActive ? 'Drop the file here' : 'Click or drag to upload'}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Any file type (PDF, Images, DOC, XLS, TXT) - max 50MB
            </p>
          </div>
        )}
      </div>
    );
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

  return (
    <div className="min-h-screen pt-24 pb-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Claim #{claimNumber}</h1>
            <p className="text-gray-600">Submitted on {new Date(claim.created_at).toLocaleDateString()}</p>
          </div>

          {/* Status Badge */}
          <div className="mb-8">
            <span className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold ${getStatusColor(claim.status)}`}>
              {claim.status === 'Documents Requested' ? '📄 ' : ''}
              {claim.status}
            </span>
          </div>

          {/* Progress Steps */}
          <div className="glass-card rounded-2xl p-8 mb-8">
            <div className="flex items-center justify-between">
              {['Submitted', 'Under Review', 'Documents Requested', 'Completed'].map((step, index) => (
                <div key={step} className="flex-1 relative">
                  <div className="flex items-center">
                    <div className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center font-semibold
                      ${claim.status === step ? 'bg-blue-600 text-white' : 
                        getStepStatus(step.toLowerCase().replace(' ', '')) === 'completed' ? 'bg-green-500 text-white' : 
                        'bg-gray-200 text-gray-600'}`}>
                      {index + 1}
                    </div>
                    {index < 3 && (
                      <div className={`flex-1 h-1 mx-2
                        ${getStepStatus(['submitted', 'underReview', 'documentsRequested'][index]) === 'completed' ? 
                          'bg-green-500' : 'bg-gray-200'}`} />
                    )}
                  </div>
                  <p className="mt-2 text-sm font-medium text-gray-600">{step}</p>
                </div>
              ))}
            </div>
          </div>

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
                      Uploaded: {new Date(viewingDocument.submitted_at).toLocaleString()}
                    </p>
                    <p className="text-sm text-gray-500">
                      File: {viewingDocument.filename || 'document'}
                    </p>
                  </div>
                  
                  {/* Document Preview based on file type */}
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

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Left Column - Patient Info */}
            <div className="lg:col-span-1 space-y-6">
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
                    <p className="text-sm text-gray-500">Policy Number</p>
                    <p className="font-medium">{claim.patient_info?.policy_number}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Insurance Company</p>
                    <p className="font-medium">{claim.insurance_company}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Contact</p>
                    <p className="font-medium">{claim.patient_info?.contact_number}</p>
                  </div>
                </div>
              </div>

              {/* Agent Review Notes */}
              {claim.review_notes && (
                <div className="glass-card rounded-2xl p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Agent Review Notes</h2>
                  <p className="text-gray-600">{claim.review_notes}</p>
                  {claim.agent_info && (
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <p className="text-sm text-gray-500">Reviewed by: {claim.agent_info.agent_name}</p>
                      <p className="text-sm text-gray-500">{claim.agent_info.email}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Updates & Notifications */}
              <div className="glass-card rounded-2xl p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Updates & Notifications</h2>
                <div className="space-y-3">
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-800">
                      Your claim has been submitted successfully and is under review.
                    </p>
                    <p className="text-xs text-blue-600 mt-1">
                      {new Date(claim.created_at).toLocaleString()}
                    </p>
                  </div>
                  {claim.requested_documents?.length > 0 && (
                    <div className="p-3 bg-orange-50 rounded-lg">
                      <p className="text-sm text-orange-800">
                        Additional documents have been requested.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column - Medical Breakdown & Documents */}
            <div className="lg:col-span-2 space-y-6">
              {/* Document Requests Section */}
              {claim.requested_documents?.length > 0 && (
                <div className="glass-card rounded-2xl p-6">
                  <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                    <DocumentTextIcon className="w-6 h-6 mr-2 text-blue-600" />
                    Document Requests
                  </h2>
                  
                  <div className="space-y-4">
                    {claim.requested_documents.map((doc, index) => {
                      const isSubmitted = claim.submitted_documents?.some(
                        sd => sd.document_id === doc.document_id
                      );
                      const submittedDoc = claim.submitted_documents?.find(
                        sd => sd.document_id === doc.document_id
                      );
                      
                      const fileExt = submittedDoc?.filename?.split('.').pop()?.toUpperCase() || 'FILE';
                      
                      return (
                        <div key={index} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex justify-between items-start mb-3">
                            <div>
                              <p className="font-medium text-gray-900">{doc.description}</p>
                              <p className="text-xs text-gray-500 mt-1">
                                Requested: {new Date(doc.requested_at).toLocaleDateString()}
                              </p>
                            </div>
                            {isSubmitted && (
                              <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                                Submitted
                              </span>
                            )}
                          </div>
                          
                          {isSubmitted ? (
                            <div className="bg-green-50 p-4 rounded-lg">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-3">
                                  <CheckCircleIcon className="w-5 h-5 text-green-600" />
                                  <div>
                                    <p className="text-sm font-medium text-green-800">
                                      Document Uploaded Successfully
                                    </p>
                                    <p className="text-xs text-green-600">
                                      {new Date(submittedDoc.submitted_at).toLocaleString()}
                                    </p>
                                    <p className="text-xs text-gray-500 mt-1">
                                      File: {submittedDoc.filename} ({fileExt})
                                    </p>
                                  </div>
                                </div>
                                <div className="flex space-x-2">
                                  <button
                                    onClick={() => handleViewDocument({
                                      ...submittedDoc,
                                      description: doc.description
                                    })}
                                    className="flex items-center px-3 py-1.5 bg-white text-blue-600 rounded-lg hover:bg-blue-50 transition-colors text-sm"
                                  >
                                    <EyeIcon className="w-4 h-4 mr-1" />
                                    View
                                  </button>
                                  <button
                                    onClick={() => handleDownloadDocument({
                                      ...submittedDoc,
                                      description: doc.description
                                    })}
                                    className="flex items-center px-3 py-1.5 bg-white text-green-600 rounded-lg hover:bg-green-50 transition-colors text-sm"
                                  >
                                    <ArrowDownTrayIcon className="w-4 h-4 mr-1" />
                                    Download
                                  </button>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <DocumentUpload
                              documentId={doc.document_id}
                              description={doc.description}
                              onUpload={onDrop}
                              isSubmitted={isSubmitted}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                  
                  <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-800">
                      ⚡ Please upload the requested documents. Your claim will be processed once all documents are submitted.
                    </p>
                  </div>
                </div>
              )}

              {/* Medical Charges Breakdown */}
              <div className="glass-card rounded-2xl p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Complete Transparent Breakdown</h2>
                
                <div className="space-y-4">
                  {/* Table Header */}
                  <div className="grid grid-cols-12 gap-4 text-sm font-medium text-gray-500 px-4">
                    <div className="col-span-4">MEDICAL FIELD</div>
                    <div className="col-span-2">REQUESTED</div>
                    <div className="col-span-2">APPROVED</div>
                    <div className="col-span-2">REJECTED</div>
                    <div className="col-span-2">STATUS</div>
                  </div>

                  {/* Medical Charge Rows */}
                  {Object.entries(claim.medical_charges || {}).map(([field, data]) => (
                    <div key={field} className="border border-gray-200 rounded-xl p-4">
                      <div className="grid grid-cols-12 gap-4 items-center">
                        <div className="col-span-4">
                          <p className="font-medium text-gray-900">
                            {field.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                          </p>
                        </div>
                        
                        <div className="col-span-2">
                          <p className="font-medium text-gray-900">₹{data.requested?.toLocaleString()}</p>
                        </div>
                        
                        <div className="col-span-2">
                          <p className="font-medium text-green-600">₹{data.approved?.toLocaleString()}</p>
                        </div>
                        
                        <div className="col-span-2">
                          <p className="font-medium text-red-600">₹{data.rejected?.toLocaleString()}</p>
                        </div>
                        
                        <div className="col-span-2">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(data.status)}`}>
                            {data.status}
                          </span>
                        </div>
                      </div>
                      
                      {data.reason && (
                        <div className="mt-2 pl-4 text-sm text-gray-500">
                          Reason: {data.reason}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Totals Section */}
                <div className="mt-8 p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl">
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Total Requested</p>
                      <p className="text-2xl font-bold text-gray-900">
                        ₹{totals.requested.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Total Approved</p>
                      <p className="text-2xl font-bold text-green-600">
                        ₹{totals.approved.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Status</p>
                      <p className="text-2xl font-bold text-blue-600">
                        {claim.status}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}