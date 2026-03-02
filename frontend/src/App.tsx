import { RouterProvider, createRouter, createRootRoute, createRoute, Outlet } from '@tanstack/react-router';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';
import Layout from './components/Layout';
import DashboardPage from './pages/DashboardPage';
import SchedulePage from './pages/SchedulePage';
import StreakPage from './pages/StreakPage';
import TimerPage from './pages/TimerPage';
import FloatingTimer from './components/FloatingTimer';
import AuthLandingPage from './components/AuthLandingPage';
import ProfileSetupModal from './components/ProfileSetupModal';
import { TimerProvider } from './hooks/useTimer';
import { useInternetIdentity } from './hooks/useInternetIdentity';

const rootRoute = createRootRoute({
  component: () => (
    <Layout>
      <Outlet />
      <FloatingTimer />
    </Layout>
  ),
});

const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: DashboardPage,
});

const scheduleRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/schedule',
  component: SchedulePage,
});

const streakRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/streak',
  component: StreakPage,
});

const timerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/timer',
  component: TimerPage,
});

const routeTree = rootRoute.addChildren([dashboardRoute, scheduleRoute, streakRoute, timerRoute]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

function AppContent() {
  const { identity, loginStatus, isInitializing } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const isLoggingIn = loginStatus === 'logging-in';

  // Show nothing while initializing stored identity to avoid flash
  if (isInitializing) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <img
            src="/assets/generated/dayflow-logo.dim_128x128.png"
            alt="DayFlow"
            className="w-14 h-14 rounded-2xl object-cover animate-pulse"
          />
          <p className="text-muted-foreground text-sm">Loading DayFlow...</p>
        </div>
      </div>
    );
  }

  // Show landing page for unauthenticated users (not mid-login)
  if (!isAuthenticated && !isLoggingIn) {
    return <AuthLandingPage />;
  }

  // Show loading state during login
  if (!isAuthenticated && isLoggingIn) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <img
            src="/assets/generated/dayflow-logo.dim_128x128.png"
            alt="DayFlow"
            className="w-14 h-14 rounded-2xl object-cover"
          />
          <div className="flex items-center gap-2 text-muted-foreground text-sm">
            <svg className="animate-spin h-4 w-4 text-gold" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Authenticating...
          </div>
        </div>
      </div>
    );
  }

  // Authenticated: show app with profile setup modal if needed
  return (
    <>
      <ProfileSetupModal />
      <RouterProvider router={router} />
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
      <TimerProvider>
        <AppContent />
        <Toaster richColors position="top-right" />
      </TimerProvider>
    </ThemeProvider>
  );
}
