interface StreakHeatmapProps {
  activeDates: Set<string>;
}

function formatDate(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function StreakHeatmap({ activeDates }: StreakHeatmapProps) {
  const days: { date: Date; label: string; key: string }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push({
      date: d,
      label: d.toLocaleDateString('en-US', { weekday: 'short' }),
      key: formatDate(d),
    });
  }

  return (
    <div>
      <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Last 7 Days</h4>
      <div className="flex gap-2">
        {days.map(({ key, label, date }) => {
          const isActive = activeDates.has(key);
          const isToday = key === formatDate(new Date());
          return (
            <div key={key} className="flex flex-col items-center gap-1.5 flex-1">
              <div
                className={`w-full aspect-square rounded-lg transition-all duration-300 ${
                  isActive
                    ? 'bg-gold shadow-gold-glow'
                    : 'bg-white/5 border border-white/10'
                } ${isToday ? 'ring-2 ring-gold/50' : ''}`}
                title={`${date.toLocaleDateString()} - ${isActive ? 'Active' : 'Inactive'}`}
              />
              <span className="text-[10px] text-muted-foreground">{label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
