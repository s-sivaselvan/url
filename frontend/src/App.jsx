import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';

// Routes Guarding
import ProtectedRoute from './routes/ProtectedRoute';
import PublicRoute from './routes/PublicRoute';

// Layout
import MainLayout from './layouts/MainLayout';

// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import CreateUrlPage from './pages/CreateUrlPage';
import AnalyticsPage from './pages/AnalyticsPage';
import PublicStatsPage from './pages/PublicStatsPage';
import BulkUploadPage from './pages/BulkUploadPage';
import NotFoundPage from './pages/NotFoundPage';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public Views without MainLayout (Landing is nested inside or outside depending on if you want header) */}
          {/* We wrap everything inside MainLayout to maintain consistent header/footer across views */}
          <Route path="/" element={<MainLayout><LandingPage /></MainLayout>} />
          
          {/* Stats is public and displays with layout */}
          <Route path="/stats/:shortCode" element={<MainLayout><PublicStatsPage /></MainLayout>} />

          {/* Authentication Guest Views */}
          <Route element={<PublicRoute />}>
            <Route path="/login" element={<MainLayout><LoginPage /></MainLayout>} />
            <Route path="/register" element={<MainLayout><RegisterPage /></MainLayout>} />
          </Route>

          {/* Protected Dashboard Views */}
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<MainLayout><DashboardPage /></MainLayout>} />
            <Route path="/dashboard/create" element={<MainLayout><CreateUrlPage /></MainLayout>} />
            <Route path="/dashboard/analytics/:urlId" element={<MainLayout><AnalyticsPage /></MainLayout>} />
            <Route path="/dashboard/bulk" element={<MainLayout><BulkUploadPage /></MainLayout>} />
          </Route>

          {/* Fallback 404 View */}
          <Route path="*" element={<MainLayout><NotFoundPage /></MainLayout>} />
        </Routes>

        {/* Universal toast alerts handler */}
        <Toaster 
          position="top-right" 
          toastOptions={{
            duration: 3500,
            style: {
              background: '#0f172a',
              color: '#f1f5f9',
              border: '1px solid #1e293b',
              fontSize: '14px',
              borderRadius: '12px',
              boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.3)'
            },
            success: {
              iconTheme: {
                primary: '#8b5cf6',
                secondary: '#f1f5f9',
              },
            },
          }} 
        />
      </AuthProvider>
    </Router>
  );
}

export default App;
