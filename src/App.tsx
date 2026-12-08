import React, { useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { AuthModal } from '@/components/auth/AuthModal';
import { OnboardingModal } from '@/components/onboarding/OnboardingModal';
import { ShortcutsModal } from '@/components/ui/ShortcutsModal';
import { Skeleton } from '@/components/ui/Skeleton';
import { CertificateVerifyPage } from '@/pages/CertificateVerifyPage';
import { HubPage } from '@/pages/HubPage';
import { LandingPage } from '@/pages/LandingPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { TrackPlaceholderPage } from '@/pages/TrackPlaceholderPage';
import { useAuthStore } from '@/store/useAuthStore';
import { useUiStore } from '@/store/useUiStore';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { initialized, isAuthenticated } = useAuthStore();
  const openAuthModal = useUiStore((s) => s.openAuthModal);

  useEffect(() => {
    if (initialized && !isAuthenticated) {
      openAuthModal('signin');
    }
  }, [initialized, isAuthenticated, openAuthModal]);

  if (!initialized) {
    return (
      <div className="min-h-screen bg-[#09080C] p-4 sm:p-6">
        <div className="mx-auto max-w-[1440px] space-y-4 rounded-[24px] border border-[#22202B] bg-[#111015] p-6">
          <Skeleton className="h-10 w-48 rounded-xl" />
          <Skeleton className="h-72 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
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
          path="/tracks/:trackId/*"
          element={
            <ProtectedRoute>
              <TrackPlaceholderPage />
            </ProtectedRoute>
          }
        />
        <Route path="/verify/:code" element={<CertificateVerifyPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>

      <AuthModal />
      <OnboardingModal />
      <ShortcutsModal />
      <Analytics />
      <SpeedInsights />
    </>
  );
}

export default App;
