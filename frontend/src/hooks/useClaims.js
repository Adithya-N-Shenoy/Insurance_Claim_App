import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

export function useClaims(companyName = null) {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchClaims();
  }, [companyName]);

  const fetchClaims = async () => {
    setLoading(true);
    try {
      let url = 'http://localhost:8000/api/agent/claims';
      if (companyName) {
        url += `/${encodeURIComponent(companyName)}`;
      }
      
      const response = await axios.get(url);
      setClaims(response.data);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch claims');
      toast.error('Failed to fetch claims');
    } finally {
      setLoading(false);
    }
  };

  const submitReview = async (claimNumber, reviewData) => {
    try {
      const response = await axios.post(
        `http://localhost:8000/api/agent/review/${claimNumber}`,
        reviewData
      );
      
      if (response.data.success) {
        toast.success('Review submitted successfully');
        fetchClaims(); // Refresh list
        return true;
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to submit review');
      return false;
    }
  };

  const requestDocument = async (claimNumber, documentData) => {
    try {
      const response = await axios.post(
        `http://localhost:8000/api/agent/request-document/${claimNumber}`,
        documentData
      );
      
      if (response.data.success) {
        toast.success('Document requested successfully');
        fetchClaims(); // Refresh list
        return true;
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to request document');
      return false;
    }
  };

  return {
    claims,
    loading,
    error,
    submitReview,
    requestDocument,
    refresh: fetchClaims,
  };
}