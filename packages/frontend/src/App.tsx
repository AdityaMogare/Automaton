import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuth } from './store/AuthContext';
import { useTheme } from './store/ThemeContext';
import { useSocket } from './store/SocketContext';
import { motion, AnimatePresence } from 'framer-motion';

const PageWrapper = ({ children }: { children: React.ReactNode }) => (
  <motion.div
    initial={{ opacity: 0, y: 15 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -15 }}
    transition={{ duration: 0.3, ease: 'easeOut' }}
    className="h-full w-full"
  >
    {children}
  </motion.div>
);

// Layout Components
import Layout from './components/Layout/Layout';
import Sidebar from './components/Layout/Sidebar';
import Navbar from './components/Layout/Navbar';

// Page Components
import Dashboard from './pages/Dashboard';
import WorkflowDesigner from './pages/WorkflowDesigner';
import WorkflowList from './pages/WorkflowList';
import ExecutionHistory from './pages/ExecutionHistory';
import Analytics from './pages/Analytics';
import Sentinel from './pages/Sentinel';
import Settings from './pages/Settings';
import Login from './pages/Login';
import Register from './pages/Register';

// Loading Component
import LoadingSpinner from './components/UI/LoadingSpinner';

function AuthenticatedMain() {
  const location = useLocation();
  const isWideCanvas =
    location.pathname.startsWith('/sentinel') || location.pathname.startsWith('/workflows/');

  return (
    <main
      className={`flex min-h-0 flex-1 flex-col overflow-auto ${
        isWideCanvas ? '' : 'items-stretch'
      }`}
    >
      <div
        className={
          isWideCanvas
            ? 'flex min-h-0 w-full max-w-none flex-1 flex-col px-4 py-4 sm:px-5 lg:px-6'
            : 'mx-auto w-full max-w-7xl px-6 py-6 sm:px-8 lg:px-10'
        }
      >
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<PageWrapper><Dashboard /></PageWrapper>} />
            <Route path="/workflows" element={<PageWrapper><WorkflowList /></PageWrapper>} />
            <Route path="/workflows/new" element={<PageWrapper><WorkflowDesigner /></PageWrapper>} />
            <Route path="/workflows/:id" element={<PageWrapper><WorkflowDesigner /></PageWrapper>} />
            <Route path="/executions" element={<PageWrapper><ExecutionHistory /></PageWrapper>} />
            <Route path="/analytics" element={<PageWrapper><Analytics /></PageWrapper>} />
            <Route path="/sentinel" element={<PageWrapper><Sentinel /></PageWrapper>} />
            <Route path="/settings" element={<PageWrapper><Settings /></PageWrapper>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AnimatePresence>
      </div>
    </main>
  );
}

function App() {
  const { user, loading } = useAuth();
  const { theme } = useTheme();
  const { connected } = useSocket();

  // Apply theme to document
  React.useEffect(() => {
    document.documentElement.classList.remove('light', 'dark');
    document.documentElement.classList.add(theme);
  }, [theme]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: theme === 'dark' ? '#374151' : '#ffffff',
              color: theme === 'dark' ? '#ffffff' : '#000000',
            },
          }}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Layout>
        <Sidebar />
        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden pl-64">
          <Navbar />
          <AuthenticatedMain />
        </div>
      </Layout>
      
      {/* Connection Status Indicator */}
      {!connected && (
        <div className="fixed bottom-4 right-4 bg-yellow-500 text-white px-4 py-2 rounded-lg shadow-lg">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
            <span className="text-sm font-medium">Reconnecting...</span>
          </div>
        </div>
      )}

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: theme === 'dark' ? '#374151' : '#ffffff',
            color: theme === 'dark' ? '#ffffff' : '#000000',
            border: theme === 'dark' ? '1px solid #4B5563' : '1px solid #E5E7EB',
          },
        }}
      />
    </div>
  );
}

export default App; 