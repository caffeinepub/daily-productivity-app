import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useActor } from '../hooks/useActor';
import { useGetCallerUserProfile } from '../hooks/useGetCallerUserProfile';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Sparkles } from 'lucide-react';

export default function ProfileSetupModal() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  const { data: userProfile, isLoading, isFetched } = useGetCallerUserProfile();
  const [name, setName] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const showModal = isFetched && userProfile === null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Please enter your name');
      return;
    }
    if (!actor) return;

    setIsSaving(true);
    setError('');
    try {
      await actor.saveCallerUserProfile({ name: trimmed });
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    } catch (err) {
      console.error('Failed to save profile:', err);
      setError('Failed to save profile. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading || !showModal) return null;

  return (
    <Dialog open={true} onOpenChange={() => {}}>
      <DialogContent
        className="glass-card border border-gold/30 shadow-gold-glow sm:max-w-md [&>button]:hidden"
        onInteractOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
      >
        <DialogHeader className="text-center items-center">
          <div className="w-12 h-12 rounded-2xl bg-gold/20 border border-gold/30 flex items-center justify-center mb-2">
            <Sparkles size={22} className="text-gold" />
          </div>
          <DialogTitle className="text-xl font-bold text-foreground">
            Welcome to DayFlow!
          </DialogTitle>
          <DialogDescription className="text-muted-foreground text-sm">
            Let's set up your profile. What should we call you?
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-sm font-medium text-foreground">
              Your Name
            </Label>
            <Input
              id="name"
              type="text"
              placeholder="Enter your name..."
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError('');
              }}
              className="bg-white/5 border-white/20 focus:border-gold/50 focus:ring-gold/20 text-foreground placeholder:text-muted-foreground/50"
              autoFocus
              maxLength={50}
            />
            {error && (
              <p className="text-xs text-destructive">{error}</p>
            )}
          </div>

          <Button
            type="submit"
            disabled={isSaving || !name.trim()}
            className="w-full bg-gold hover:bg-gold/90 text-navy font-semibold h-10 rounded-xl transition-all duration-200 shadow-gold-glow disabled:opacity-60"
          >
            {isSaving ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Saving...
              </span>
            ) : (
              "Let's Get Started"
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
