import React, { Suspense, lazy, useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { OnboardingModal } from '@/components/onboarding/OnboardingModal';
import { OfflineBanner } from '@/components/ui/OfflineBanner';
import { ShortcutsModal } from '@/components/ui/ShortcutsModal';
import { Skeleton } from '@/components/ui/Skeleton';
import { LandingPage } from '@/pages/LandingPage';
import { useAuthStore } from '@/store/useAuthStore';

const AuthPage = lazy(() =>
  import('@/pages/AuthPage').then((m) => ({ default: m.AuthPage })),
);
const HubPage = lazy(() =>
  import('@/pages/HubPage').then((m) => ({ default: m.HubPage })),
);
const ProfilePage = lazy(() =>
  import('@/pages/ProfilePage').then((m) => ({ default: m.ProfilePage })),
);
const TrackWorkspacePage = lazy(() =>
  import('@/pages/TrackWorkspacePage').then((m) => ({ default: m.TrackWorkspacePage })),
);
const TrackPlaceholderPage = lazy(() =>
  import('@/pages/TrackPlaceholderPage').then((m) => ({ default: m.TrackPlaceholderPage })),
);
const CertificateVerifyPage = lazy(() =>
  import('@/pages/CertificateVerifyPage').then((m) => ({ default: m.CertificateVerifyPage })),
);
const NotFoundPage = lazy(() =>
  import('@/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);

const PageLoader: React.FC = () => (
  <div className="cwk-ambient-canvas flex min-h-screen w-full flex-col p-3 sm:p-4">
    <div className="flex-1 space-y-4 rounded-[28px] border border-[var(--cwk-border)] bg-[var(--cwk-surface-soft)] p-6">
      <Skeleton className="h-10 w-48 rounded-xl" />
      <Skeleton className="h-72 w-full rounded-2xl" />
    </div>
  </div>
);

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { initialized, isAuthenticated } = useAuthStore();
  const location = useLocation();

  if (!initialized) {
    return <PageLoader />;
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
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[var(--cwk-accent)] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-[var(--cwk-on-accent)]"
      >
        Skip to main content
      </a>

      <Suspense fallback={<PageLoader />}>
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
      </Suspense>

      <OnboardingModal />
      <ShortcutsModal />
      <OfflineBanner />
      <Analytics />
      <SpeedInsights />
    </>
  );
}

export default App;
