'use client';

import { useWalletModal } from '@solana/wallet-adapter-react-ui';
import { useWallet } from '@solana/wallet-adapter-react';

export function WalletButton() {
  const { setVisible } = useWalletModal();
  const { connected, publicKey, disconnect } = useWallet();

  if (connected && publicKey) {
    const addr = publicKey.toString();
    const short = addr.slice(0, 4) + '...' + addr.slice(-4);

    return (
      <button
        onClick={() => disconnect()}
        className="group flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-bold font-[family-name:var(--font-syne)] bg-[var(--surface2)] border-[rgba(0,255,163,0.2)] hover:border-red-500/40 hover:text-red-400 text-[var(--accent)] transition-all duration-200"
      >
        {/* Green dot */}
        <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] group-hover:bg-red-400 transition-colors duration-200" />
        <span className="group-hover:hidden">{short}</span>
        <span className="hidden group-hover:inline text-red-400 text-xs">Disconnect</span>
      </button>
    );
  }

  return (
    <button
      onClick={() => setVisible(true)}
      className="px-4 py-2 rounded-lg text-sm font-bold font-[family-name:var(--font-syne)] bg-[var(--accent)] text-black hover:-translate-y-px hover:shadow-[0_0_20px_rgba(0,255,163,0.3)] transition-all duration-200"
    >
      Connect Wallet
    </button>
  );
}