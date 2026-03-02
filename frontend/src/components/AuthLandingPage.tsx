import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Flame, CheckCircle, Calendar, Timer } from 'lucide-react';
import { Button } from '@/components/ui/button';

const features = [
  { icon: CheckCircle, label: 'Task Management', desc: 'Organize your daily tasks with ease' },
  { icon: Calendar, label: 'Smart Scheduling', desc: 'Plan your day with time-based scheduling' },
  { icon: Flame, label: 'Streak Tracking', desc: 'Build habits and track your consistency' },
  { icon: Timer, label: 'Focus Timer', desc: 'Pomodoro and custom timer modes' },
];

export default function AuthLandingPage() {
  const { login, loginStatus } = useInternetIdentity();
  const isLoggingIn = loginStatus === 'logging-in';

  const handleLogin = async () => {
    try {
      await login();
    } catch (error: any) {
      console.error('Login error:', error);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gold/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-gold/8 rounded-full blur-3xl" />
        <div className="absolute top-0 right-0 w-64 h-64 bg-navy-light/20 rounded-full blur-2xl" />
      </div>

      {/* Hero image strip */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-gold/60 to-transparent" />

      <div className="relative z-10 w-full max-w-md">
        {/* Logo & App Name */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <img
              src="/assets/generated/dayflow-logo.dim_128x128.png"
              alt="DayFlow"
              className="w-16 h-16 rounded-2xl object-cover shadow-gold-glow"
            />
          </div>
          <h1 className="text-4xl font-bold text-gold tracking-tight mb-2">DayFlow</h1>
          <p className="text-muted-foreground text-lg">Daily Productivity App</p>
          <p className="text-muted-foreground/70 text-sm mt-2">
            Build habits. Track streaks. Stay focused.
          </p>
        </div>

        {/* Main card */}
        <div className="glass-card rounded-2xl p-8 border border-gold/20 shadow-gold-glow/20">
          <h2 className="text-xl font-semibold text-foreground text-center mb-2">
            Welcome Back
          </h2>
          <p className="text-muted-foreground text-sm text-center mb-6">
            Sign in to access your personalized productivity dashboard
          </p>

          <Button
            onClick={handleLogin}
            disabled={isLoggingIn}
            className="w-full bg-gold hover:bg-gold/90 text-navy font-semibold py-3 h-auto text-base rounded-xl transition-all duration-200 shadow-gold-glow hover:shadow-gold-glow/80 disabled:opacity-60"
          >
            {isLoggingIn ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Connecting...
              </span>
            ) : (
              'Sign In / Sign Up with Internet Identity'
            )}
          </Button>

          <p className="text-xs text-muted-foreground/60 text-center mt-4">
            Secure, decentralized authentication — no passwords required
          </p>
        </div>

        {/* Features grid */}
        <div className="grid grid-cols-2 gap-3 mt-6">
          {features.map(({ icon: Icon, label, desc }) => (
            <div
              key={label}
              className="glass-card rounded-xl p-4 border border-white/10 hover:border-gold/20 transition-colors"
            >
              <Icon size={18} className="text-gold mb-2" />
              <p className="text-sm font-medium text-foreground">{label}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>
            </div>
          ))}
        </div>

        {/* Footer */}
        <p className="text-xs text-muted-foreground/50 text-center mt-8">
          Built with ❤️ using{' '}
          <a
            href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname || 'dayflow-app')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-gold/70 hover:text-gold transition-colors hover:underline"
          >
            caffeine.ai
          </a>
          {' '}· © {new Date().getFullYear()} DayFlow
        </p>
      </div>
    </div>
  );
}
