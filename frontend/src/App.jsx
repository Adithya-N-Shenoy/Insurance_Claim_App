import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from 'react-query';
import { Toaster } from 'react-hot-toast';
import { AnimatePresence } from 'framer-motion';

// Layout Components
import Navbar from './components/Layout/Navbar';
import Footer from './components/Layout/Footer';

// Pages
import Home from './pages/Home';
import HospitalPortal from './pages/HospitalPortal';
import InsuranceAgentPortal from './pages/InsuranceAgentPortal';
import PatientPortal from './pages/PatientPortal';
import ClaimReview from './pages/ClaimReview';
import TrackClaim from './pages/TrackClaim';

// Error Boundary
import ErrorBoundary from './components/Common/ErrorBoundary';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000,
    },
  },
});

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <Router>
          <div className="min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-grow">
              <AnimatePresence mode="wait">
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/hospital" element={<HospitalPortal />} />
                  <Route path="/agent" element={<InsuranceAgentPortal />} />
                  <Route path="/agent/review/:claimNumber" element={<ClaimReview />} />
                  <Route path="/patient" element={<PatientPortal />} />
                  <Route path="/patient/track/:claimNumber" element={<TrackClaim />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </AnimatePresence>
            </main>
            <Footer />
          </div>
        </Router>
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#fff',
              color: '#363636',
              borderRadius: '12px',
              boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
            },
            success: {
              icon: '✅',
              style: {
                borderLeft: '4px solid #10B981',
              },
            },
            error: {
              icon: '❌',
              style: {
                borderLeft: '4px solid #EF4444',
              },
            },
          }}
        />
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;