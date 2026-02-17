import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { WalletProvider, useWallet } from '@/context/WalletContext';
import { FormProvider } from '@/context/FormContext';
import Navbar from '@/components/layout/Navbar';
import LandingPage from '@/pages/LandingPage';
import DashboardPage from '@/pages/DashboardPage';
import BuilderPage from '@/pages/BuilderPage';
import FormViewPage from '@/pages/FormViewPage';
import ResponsesPage from '@/pages/ResponsesPage';

function ProtectedRoute({ children }) {
  const { isConnected } = useWallet();
  return isConnected ? children : <Navigate to="/" replace />;
}

function AppRoutes() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
        <Route path="/builder/:id" element={<ProtectedRoute><BuilderPage /></ProtectedRoute>} />
        {/* /form/:id accepts both local IDs and 0G root hashes (0x...) */}
        <Route path="/form/:id" element={<FormViewPage />} />
        <Route path="/responses/:id" element={<ProtectedRoute><ResponsesPage /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <WalletProvider>
        <FormProvider>
          <AppRoutes />
          <Toaster
            position="bottom-center"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#19191D',
                color: '#F0F0F2',
                border: '1px solid rgba(255,255,255,0.07)',
                borderRadius: 14,
                fontFamily: "'General Sans', system-ui, sans-serif",
                fontSize: 13,
              },
              success: { iconTheme: { primary: '#00FFD1', secondary: '#050505' } },
              error: { iconTheme: { primary: '#FF4545', secondary: '#050505' } },
            }}
          />
        </FormProvider>
      </WalletProvider>
    </BrowserRouter>
  );
}
