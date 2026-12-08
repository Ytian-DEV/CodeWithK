import React, { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { OnboardingModal } from '@/components/onboarding/OnboardingModal';
import { ShortcutsModal } from '@/components/ui/ShortcutsModal';
import { Skeleton } from '@/components/ui/Skeleton';
import { AuthPage } from '@/pages/AuthPage';
import { CertificateVerifyPage } from '@/pages/CertificateVerifyPage';
import { HubPage } from '@/pages/HubPage';
import { LandingPage } from '@/pages/LandingPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { TrackPlaceholderPage } from '@/pages/TrackPlaceholderPage';
import { TrackWorkspacePage } from '@/pages/TrackWorkspacePage';
import { useAuthStore } from '@/store/useAuthStore';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { initialized, isAuthenticated } = useAuthStore();
  const location = useLocation();

  if (!initialized) {
    return (
      <div className="flex min-h-screen w-full flex-col bg-[#111015] p-3 sm:p-4">
        <div className="flex-1 space-y-4 rounded-[20px] border border-[#22202B] bg-[#191720] p-6">
          <Skeleton className="h-10 w-48 rounded-xl" />
          <Skeleton className="h-72 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return <>{children}</>;
};

export function App() {
  const initialize = useAuthStore((s) => s.initialize);

  useEffect(() => {
    void initialize();
  }, [initialize]);

  return (
    <>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<AuthPage mode="signin" />} />
        <Route path="/signup" element={<AuthPage mode="signup" />} />
        <Route
          path="/hub"
          element={
            <ProtectedRoute>
              <HubPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tracks/scipy/*"
          element={
            <ProtectedRoute>
              <TrackWorkspacePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tracks/:trackId/*"
          element={
            <ProtectedRoute>
              <TrackPlaceholderPage />
            </ProtectedRoute>
          }
        />
        <Route path="/verify" element={<CertificateVerifyPage />} />
        <Route path="/verify/:code" element={<CertificateVerifyPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>

      <OnboardingModal />
      <ShortcutsModal />
      <Analytics />
      <SpeedInsights />
    </>
  );
}

export default App;
