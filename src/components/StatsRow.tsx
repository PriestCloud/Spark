'use client';

import { useEffect, useState } from 'react';
import type { ApyData } from '@/types';

interface StatsRowProps {
  apyData: ApyData | null;
}

export function StatsRow({ apyData }: StatsRowProps) {
  const [tvl, setTvl] = useState(0);

  // Animate TVL counter on mount
  useEffect(() => {
    const target = 2_400_000;
    const duration = 1000;
    const steps = 60;
    const increment = target / steps;
    let current = 0;
    const id = setInterval(() => {
      current = Math.min(current + increment, target);
      setTvl(current);
      if (current >= target) clearInterval(id);
    }, duration / steps);
    return () => clearInterval(id);
  }, []);

  const apy = apyData?.current ?? 9.8;

  const stats = [
    { value: `$${(tvl / 1_000_000).toFixed(1)}M`, label: 'Total Deposited' },
    { value: `${apy.toFixed(1)}%`, label: 'Current APY' },
    { value: '~0.001¢', label: 'Avg Gas Fee' },
    { value: 'Instant', label: 'Withdrawals' },
  ];

  return (
    <div className="flex justify-center gap-10 mb-16 flex-wrap animate-fade-up">
      {stats.map((s) => (
        <div key={s.label} className="text-center">
          <span
            className="
              block font-[family-name:var(--font-syne)]
              text-[28px] font-extrabold text-[var(--accent)]
            "
          >
            {s.value}
          </span>
          <span className="text-[11px] text-[var(--muted)] tracking-widest uppercase">
            {s.label}
          </span>
        </div>
      ))}
    </div>
  );
}