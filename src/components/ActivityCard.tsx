'use client';

import { useWallet } from '@solana/wallet-adapter-react';
import { explorerUrl } from '@/lib/solana';
import { NETWORK } from '@/lib/constants';
import type { TxRecord } from '@/types';

interface ActivityCardProps {
  txHistory: TxRecord[];
}

const TX_ICONS: Record<TxRecord['type'], string> = {
  deposit: '⬆️',
  withdraw: '⬇️',
  yield: '✨',
};

const STATUS_COLORS: Record<TxRecord['status'], string> = {
  confirmed: 'text-[var(--accent)]',
  pending: 'text-yellow-400',
  failed: 'text-[var(--danger)]',
};

function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  if (diff < 60_000) return 'Just now';
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  return `${Math.floor(diff / 86_400_000)}d ago`;
}

export function ActivityCard({ txHistory }: ActivityCardProps) {
  const { connected } = useWallet();

  return (
    <div className="card relative">
      <div className="card-label mb-4">Activity</div>

      {txHistory.length === 0 ? (
        <div className="text-center py-8">
          <div className="text-3xl mb-2">📭</div>
          <p className="text-[13px] text-[var(--muted)]">
            No transactions yet.
            <br />
            Deposit to start earning.
          </p>
        </div>
      ) : (
        <div className="space-y-0">
          {txHistory.slice(0, 6).map((tx) => (
            <div
              key={tx.id}
              className="flex items-center gap-3 py-3 border-b border-[var(--border)] last:border-0 animate-fade-up"
            >
              <div
                className={`
                  w-9 h-9 rounded-xl flex items-center justify-center text-sm
                  ${tx.type === 'deposit' ? 'bg-[rgba(0,255,163,0.1)]' : ''}
                  ${tx.type === 'withdraw' ? 'bg-[rgba(255,77,109,0.1)]' : ''}
                  ${tx.type === 'yield' ? 'bg-[rgba(123,97,255,0.1)]' : ''}
                `}
              >
                {TX_ICONS[tx.type]}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[13px] font-medium truncate">
                  {tx.label}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-[var(--muted)]">
                    {timeAgo(tx.timestamp)}
                  </span>
                  {tx.signature && (
                    <a
                      href={explorerUrl(tx.signature, NETWORK)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[10px] text-[var(--accent)] hover:underline"
                    >
                      View ↗
                    </a>
                  )}
                  <span className={`text-[10px] ${STATUS_COLORS[tx.status]}`}>
                    {tx.status}
                  </span>
                </div>
              </div>
              <div
                className={`
                  font-[family-name:var(--font-syne)] font-bold text-[14px]
                  ${tx.amount > 0 ? 'text-[var(--accent)]' : 'text-[var(--danger)]'}
                `}
              >
                {tx.amount > 0 ? '+' : ''}${Math.abs(tx.amount).toFixed(2)}
              </div>
            </div>
          ))}
        </div>
      )}

      {!connected && (
        <div className="lock-overlay">
          <div className="text-2xl">🔒</div>
          <p className="text-sm text-[var(--muted)]">
            Connect wallet to view activity
          </p>
        </div>
      )}
    </div>
  );
}