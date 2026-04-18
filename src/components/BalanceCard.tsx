'use client';

import { useWallet } from '@solana/wallet-adapter-react';
import { useWalletModal } from '@solana/wallet-adapter-react-ui';
import type { ApyData } from '@/types';

interface BalanceCardProps {
  deposited: number;
  earned: number;
  apyData: ApyData | null;
}

export function BalanceCard({ deposited, earned, apyData }: BalanceCardProps) {
  const { connected } = useWallet();
  const { setVisible } = useWalletModal();

  const apy = apyData?.current ?? 9.8;
  const dailyRate = (deposited * (apy / 100)) / 365;

  return (
    <div className="card relative">
      <div className="card-label">Your Balance</div>
      <div className="font-[family-name:var(--font-syne)] text-[36px] font-extrabold tracking-tight mb-1">
        ${(deposited ?? 0).toFixed(2)}
      </div>
      <div className="text-xs text-[var(--muted)]">
        <span className="text-[var(--accent)]">
          +${earned.toFixed(6)} earned today
        </span>
      </div>

      <div className="mt-5">
        <div className="card-label mb-2">Earning Rate</div>
        <div className="font-[family-name:var(--font-syne)] text-[22px] font-extrabold text-[var(--accent)]">
          ${dailyRate.toFixed(4)} / day
        </div>
      </div>

      {!connected && (
        <div className="lock-overlay">
          <div className="text-3xl">🔒</div>
          <p className="text-sm text-[var(--muted)]">Connect wallet to view</p>
          <button
            onClick={() => setVisible(true)}
            className="mt-2 text-xs text-[var(--accent)] underline"
          >
            Connect
          </button>
        </div>
      )}
    </div>
  );
}