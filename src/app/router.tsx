import { lazy, Suspense, type ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { LoadingState } from '@/components/common/LoadingState';
import { useAppStore } from '@/store/app.store';
import { isFirebaseConfigured } from '@/services/firebase/firebase';
import { LandingPage } from '@/pages/LandingPage';
import { LoginPage } from '@/pages/LoginPage';
import { RegisterPage } from '@/pages/RegisterPage';

const OnboardingPage = lazy(() =>
  import('@/pages/OnboardingPage').then((m) => ({ default: m.OnboardingPage }))
);
const DashboardPage = lazy(() =>
  import('@/pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const PrivateSpacePage = lazy(() =>
  import('@/pages/PrivateSpacePage').then((m) => ({ default: m.PrivateSpacePage }))
);
const SharedWorkspacePage = lazy(() =>
  import('@/pages/SharedWorkspacePage').then((m) => ({ default: m.SharedWorkspacePage }))
);
const BudgetPage = lazy(() =>
  import('@/pages/BudgetPage').then((m) => ({ default: m.BudgetPage }))
);
const VendorsPage = lazy(() =>
  import('@/pages/VendorsPage').then((m) => ({ default: m.VendorsPage }))
);
const TasksPage = lazy(() =>
  import('@/pages/TasksPage').then((m) => ({ default: m.TasksPage }))
);
const AILabPage = lazy(() =>
  import('@/pages/AILabPage').then((m) => ({ default: m.AILabPage }))
);
const SettingsPage = lazy(() =>
  import('@/pages/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);

function ProtectedShellRoute({ children }: { children: ReactNode }) {
  const user = useAppStore((s) => s.user);
  const authLoading = useAppStore((s) => s.authLoading);

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F5EF] p-6">
        <LoadingState message="Checking session..." />
      </div>
    );
  }

  if (isFirebaseConfigured && !user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <AppShell>
      <Suspense fallback={<LoadingState message="Loading page..." />}>{children}</Suspense>
    </AppShell>
  );
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route
          path="/onboarding"
          element={
            <ProtectedShellRoute>
              <OnboardingPage />
            </ProtectedShellRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedShellRoute>
              <DashboardPage />
            </ProtectedShellRoute>
          }
        />
        <Route
          path="/private"
          element={
            <ProtectedShellRoute>
              <PrivateSpacePage />
            </ProtectedShellRoute>
          }
        />
        <Route
          path="/workspace"
          element={
            <ProtectedShellRoute>
              <SharedWorkspacePage />
            </ProtectedShellRoute>
          }
        />
        <Route
          path="/budget"
          element={
            <ProtectedShellRoute>
              <BudgetPage />
            </ProtectedShellRoute>
          }
        />
        <Route
          path="/vendors"
          element={
            <ProtectedShellRoute>
              <VendorsPage />
            </ProtectedShellRoute>
          }
        />
        <Route
          path="/tasks"
          element={
            <ProtectedShellRoute>
              <TasksPage />
            </ProtectedShellRoute>
          }
        />
        <Route
          path="/ai-lab"
          element={
            <ProtectedShellRoute>
              <AILabPage />
            </ProtectedShellRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedShellRoute>
              <SettingsPage />
            </ProtectedShellRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
