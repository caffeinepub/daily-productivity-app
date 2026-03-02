import { ReactNode, useState } from 'react';
import { Link, useRouterState } from '@tanstack/react-router';
import { LayoutDashboard, Calendar, Flame, Timer, Menu, X, Bell, LogOut } from 'lucide-react';
import { useGetTasks } from '../hooks/useQueries';
import { getUpcomingRemindersCount } from '../hooks/useReminders';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import { useGetCallerUserProfile } from '../hooks/useGetCallerUserProfile';

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/schedule', label: 'Schedule', icon: Calendar },
  { path: '/streak', label: 'Streak', icon: Flame },
  { path: '/timer', label: 'Timer', icon: Timer },
];

function getTodayDate() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function Layout({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;
  const today = getTodayDate();
  const { data: todayTasks = [] } = useGetTasks(today);
  const reminderCount = getUpcomingRemindersCount(todayTasks);
  const { identity, clear } = useInternetIdentity();
  const queryClient = useQueryClient();
  const { data: userProfile } = useGetCallerUserProfile();

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await clear();
      queryClient.clear();
    } catch (err) {
      console.error('Sign out error:', err);
    } finally {
      setIsSigningOut(false);
    }
  };

  const displayName = userProfile?.name ?? null;

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-30 w-64 flex flex-col glass-sidebar transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-6 py-5 border-b border-white/10">
          <img
            src="/assets/generated/dayflow-logo.dim_128x128.png"
            alt="DayFlow"
            className="w-9 h-9 rounded-xl object-cover"
          />
          <div>
            <h1 className="text-lg font-bold text-gold leading-none">DayFlow</h1>
            <p className="text-xs text-muted-foreground mt-0.5">Daily Productivity</p>
          </div>
          <button
            className="ml-auto lg:hidden text-muted-foreground hover:text-foreground"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map(({ path, label, icon: Icon }) => {
            const isActive = currentPath === path;
            return (
              <Link
                key={path}
                to={path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group ${
                  isActive
                    ? 'bg-gold/20 text-gold border border-gold/30 shadow-gold-glow'
                    : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
                }`}
              >
                <Icon size={18} className={isActive ? 'text-gold' : 'group-hover:text-gold transition-colors'} />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* User & Sign Out */}
        {identity && (
          <div className="px-3 pb-3 border-t border-white/10 pt-3">
            {displayName && (
              <div className="flex items-center gap-2 px-4 py-2 mb-1">
                <div className="w-7 h-7 rounded-full bg-gold/20 border border-gold/30 flex items-center justify-center flex-shrink-0">
                  <span className="text-gold text-xs font-bold">
                    {displayName.charAt(0).toUpperCase()}
                  </span>
                </div>
                <span className="text-sm text-foreground font-medium truncate">{displayName}</span>
              </div>
            )}
            <button
              onClick={handleSignOut}
              disabled={isSigningOut}
              className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all duration-200 group disabled:opacity-50"
            >
              {isSigningOut ? (
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : (
                <LogOut size={18} className="group-hover:text-destructive transition-colors" />
              )}
              {isSigningOut ? 'Signing out...' : 'Sign Out'}
            </button>
          </div>
        )}

        {/* Footer */}
        <div className="px-6 py-4 border-t border-white/10">
          <p className="text-xs text-muted-foreground text-center">
            Built with ❤️ using{' '}
            <a
              href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname || 'dayflow-app')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-gold hover:underline"
            >
              caffeine.ai
            </a>
          </p>
          <p className="text-xs text-muted-foreground text-center mt-1">© {new Date().getFullYear()} DayFlow</p>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="flex items-center justify-between px-4 lg:px-6 py-4 border-b border-white/10 bg-background/80 backdrop-blur-sm">
          <button
            className="lg:hidden text-muted-foreground hover:text-foreground p-1"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={22} />
          </button>
          <div className="hidden lg:block">
            <p className="text-sm text-muted-foreground">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <div className="flex items-center gap-3 ml-auto">
            <div className="relative">
              <Bell size={20} className="text-muted-foreground hover:text-gold transition-colors cursor-pointer" />
              {reminderCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-gold text-navy text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                  {reminderCount > 9 ? '9+' : reminderCount}
                </span>
              )}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
