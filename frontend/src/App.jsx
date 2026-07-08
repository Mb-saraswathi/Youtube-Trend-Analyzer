import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import Landing        from './pages/Landing';
import Login          from './pages/Login';
import Register       from './pages/Register';
import Dashboard      from './pages/Dashboard';
import VideoAnalyzer  from './pages/VideoAnalyzer';
import TrendAgent     from './pages/TrendAgent';
import TrendExplorer  from './pages/TrendExplorer';
import ContentGenerator from './pages/ContentGenerator';
import Analytics      from './pages/Analytics';
import AdminPanel     from './pages/AdminPanel';
import Profile        from './pages/Profile';
import History        from './pages/History';
import Assistant      from './pages/Assistant';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/"        element={<Landing />} />
          <Route path="/login"   element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected */}
          <Route path="/dashboard"         element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/video-analyzer"    element={<ProtectedRoute><VideoAnalyzer /></ProtectedRoute>} />
          <Route path="/trend-agent"       element={<ProtectedRoute><TrendAgent /></ProtectedRoute>} />
          <Route path="/trend-explorer"    element={<ProtectedRoute><TrendExplorer /></ProtectedRoute>} />
          <Route path="/content-generator" element={<ProtectedRoute><ContentGenerator /></ProtectedRoute>} />
          <Route path="/analytics"         element={<ProtectedRoute><Analytics /></ProtectedRoute>} />
          <Route path="/admin"             element={<ProtectedRoute><AdminPanel /></ProtectedRoute>} />
          <Route path="/profile"           element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/history"           element={<ProtectedRoute><History /></ProtectedRoute>} />
          <Route path="/assistant"         element={<ProtectedRoute><Assistant /></ProtectedRoute>} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            background: '#0d1117',
            color: '#f1f5f9',
            border: '1px solid rgba(124,58,237,0.3)',
            borderRadius: '12px',
            fontSize: '13px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
          },
          success: { iconTheme: { primary: '#10b981', secondary: '#0d1117' } },
          error:   { iconTheme: { primary: '#ef4444', secondary: '#0d1117' } },
        }}
      />
    </AuthProvider>
  );
}
