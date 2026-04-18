'use client';

import { WalletButton } from './WalletButton';
import { NETWORK } from '@/lib/constants';

export function Nav() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-[var(--border)] bg-[rgba(6,8,16,0.8)] backdrop-blur-xl">
      <div className="max-w-[1100px] mx-auto px-6 h-16 flex items-center justify-between">
        {/* Left: Logo + badge */}
        <div className="flex items-center gap-3">
          <span className="font-[family-name:var(--font-syne)] font-extrabold text-[18px] tracking-tight leading-none">
            Spark<span className="text-[var(--accent)]">.</span>
          </span>
          <span className="text-[9px] px-2.5 py-1 rounded-full bg-[rgba(0,255,163,0.1)] text-[var(--accent)] border border-[rgba(0,255,163,0.2)] tracking-widest uppercase font-medium">
            {NETWORK === 'devnet' ? 'Devnet' : 'Mainnet'}
          </span>
        </div>

        {/* Right: Wallet */}
        <WalletButton />
      </div>
    </nav>
  );
}