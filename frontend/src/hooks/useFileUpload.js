import { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

export function useFileUpload() {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const uploadFile = async (file, url, additionalData = {}) => {
    setUploading(true);
    setProgress(0);

    const formData = new FormData();
    formData.append('file', file);
    
    // Append additional data
    Object.entries(additionalData).forEach(([key, value]) => {
      formData.append(key, value);
    });

    try {
      const response = await axios.post(url, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          setProgress(percentCompleted);
        },
      });

      toast.success('File uploaded successfully');
      return response.data;
    } catch (error) {
      toast.error(error.response?.data?.error || 'Upload failed');
      throw error;
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const uploadBill = async (file) => {
    return uploadFile(file, 'http://localhost:8000/api/hospital/upload-bill');
  };

  const uploadRoomPhoto = async (file, claimNumber) => {
    return uploadFile(file, 'http://localhost:8000/api/hospital/upload-photo', {
      claim_number: claimNumber,
    });
  };

  const uploadDocument = async (file, claimNumber, documentId) => {
    return uploadFile(file, `http://localhost:8000/api/patient/upload-document/${claimNumber}`, {
      document_id: documentId,
    });
  };

  return {
    uploading,
    progress,
    uploadBill,
    uploadRoomPhoto,
    uploadDocument,
  };
}