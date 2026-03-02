import { useState } from 'react';
import { Copy, Check, Quote } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useGetDailyQuote } from '../hooks/useQueries';

export default function DailyQuoteCard() {
  const { data: quote, isLoading } = useGetDailyQuote();
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!quote) return;
    navigator.clipboard.writeText(`"${quote}"`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="glass-card rounded-2xl p-6 relative overflow-hidden border border-gold/20">
      {/* Decorative gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-gold/5 via-transparent to-transparent pointer-events-none" />
      <div className="absolute top-3 right-4 opacity-10">
        <Quote size={64} className="text-gold" />
      </div>

      <div className="relative">
        <div className="flex items-center gap-2 mb-3">
          <Quote size={16} className="text-gold" />
          <span className="text-xs font-semibold text-gold uppercase tracking-widest">Daily Inspiration</span>
        </div>

        {isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-5 w-full bg-white/5" />
            <Skeleton className="h-5 w-4/5 bg-white/5" />
            <Skeleton className="h-4 w-1/3 bg-white/5 mt-3" />
          </div>
        ) : (
          <>
            <blockquote className="text-base font-medium text-foreground leading-relaxed italic">
              "{quote}"
            </blockquote>
            <div className="flex items-center justify-between mt-4">
              <span className="text-xs text-muted-foreground">— Today's Motivation</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCopy}
                className="h-7 px-3 text-xs text-muted-foreground hover:text-gold hover:bg-gold/10 gap-1.5"
              >
                {copied ? <Check size={12} className="text-gold" /> : <Copy size={12} />}
                {copied ? 'Copied!' : 'Copy'}
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
