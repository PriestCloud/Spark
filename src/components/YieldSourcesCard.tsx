'use client';

import type { YieldSource } from '@/types';

interface YieldSourcesCardProps {
  sources: YieldSource[];
}

export function YieldSourcesCard({ sources }: YieldSourcesCardProps) {
  return (
    <div className="card">
      <div className="card-label">Yield Sources</div>
      <div className="mt-2 space-y-4">
        {sources.map((s) => (
          <div key={s.name} className="flex items-center gap-3 py-2 border-b border-[var(--border)] last:border-0">
            <div className="w-8 h-8 rounded-lg bg-[var(--surface2)] flex items-center justify-center text-sm">
              {s.icon}
            </div>
            <div className="flex-1">
              <div className="text-[13px]">{s.name}</div>
              <div className="mt-1 h-[3px] bg-[var(--surface2)] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-1000"
                  style={{
                    width: `${s.allocation}%`,
                    background: 'linear-gradient(90deg, var(--accent), var(--accent2))',
                  }}
                />
              </div>
            </div>
            <div className="font-[family-name:var(--font-syne)] font-bold text-[14px] text-[var(--accent)]">
              {s.apy.toFixed(1)}%
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 pt-3 border-t border-[var(--border)] text-[11px] text-[var(--muted)] leading-relaxed">
        Auto-routes to highest yield.
        <br />
        Rebalances every 24h.
      </div>
    </div>
  );
}