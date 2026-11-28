const tones = {
  primary: {
    chip: 'bg-white/10 text-white',
    pill: 'bg-white/10 text-white/80',
    dot: 'bg-[color:var(--hl)]',
  },
  accent: {
    chip: 'bg-accent/20 text-accent-light',
    pill: 'bg-accent/15 text-accent-light',
    dot: 'bg-accent',
  },
  secondary: {
    chip: 'bg-white/10 text-[color:var(--hl)]',
    pill: 'bg-white/10 text-white/80',
    dot: 'bg-[color:var(--hl)]',
  },
}

export default function StatCard({ icon: Icon, label, value, change, tone = 'primary' }) {
  const t = tones[tone] || tones.primary

  return (
    <div className="glass p-5 rounded-xl transition-all duration-200 hover:bg-white/5">
      <div className="flex items-center gap-4">
        {Icon && (
          <div className={`w-12 h-12 rounded-lg flex items-center justify-center shrink-0 ring-1 ring-white/10 ${t.chip}`}>
            <Icon size={24} strokeWidth={2} />
          </div>
        )}
        <div className="min-w-0">
          <div className="text-sm font-medium text-white/70 truncate">{label}</div>
          <div className="text-3xl font-semibold tracking-tight text-white tabular-nums leading-tight">
            {value}
          </div>
          {change && (
            <span className={`mt-1 inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${t.pill}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${t.dot}`} />
              {change}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}