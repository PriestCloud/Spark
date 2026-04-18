'use client';

import { useEffect } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { Nav } from '@/components/Nav';
import { HeroSection } from '@/components/HeroSection';
import { StatsRow } from '@/components/StatsRow';
import { BalanceCard } from '@/components/BalanceCard';
import { YieldSourcesCard } from '@/components/YieldSourcesCard';
import { DepositCard } from '@/components/DepositCard';
import { WithdrawCard } from '@/components/WithdrawCard';
import { ActivityCard } from '@/components/ActivityCard';
import { ToastContainer } from '@/components/Toast';
import { useUsdcBalance } from '@/hooks/useUsdcBalance';
import { useSparkPosition } from '@/hooks/useSparkPosition';
import { useKaminoApy } from '@/hooks/useKaminoApy';
import { useToast } from '@/hooks/useToast';
import { useSparkStore } from '@/store/sparkStore';

export default function Home() {
  const { connected } = useWallet();
  const { usdcBalance, refresh: refreshBalance } = useUsdcBalance();
  const { deposited, earned, refresh: refreshPosition } = useSparkPosition();
  const apyData = useKaminoApy();
  const txHistory = useSparkStore((s) => s.txHistory);
  const reset = useSparkStore((s) => s.reset);
  const { toasts, show, dismiss, update } = useToast();

  // Reset local state on disconnect
  useEffect(() => {
    if (!connected) reset();
  }, [connected, reset]);

  const handleSuccess = () => {
    refreshBalance();
    refreshPosition();
  };

  return (
    <>
      {/* Fixed background orbs */}
      <div
        className="fixed w-[500px] h-[500px] rounded-full pointer-events-none z-0 top-[-100px] right-[-100px]"
        style={{
          background: 'rgba(0,255,163,0.08)',
          filter: 'blur(120px)',
        }}
      />
      <div
        className="fixed w-[400px] h-[400px] rounded-full pointer-events-none z-0 bottom-0 left-[-100px]"
        style={{
          background: 'rgba(123,97,255,0.07)',
          filter: 'blur(120px)',
        }}
      />

      <Nav />

      <main className="relative z-10 max-w-[1100px] mx-auto px-6 pt-[120px] pb-16">
        <HeroSection />
        <StatsRow apyData={apyData} />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <BalanceCard
            deposited={deposited}
            earned={earned}
            apyData={apyData}
          />
          <YieldSourcesCard sources={apyData?.sources ?? []} />

          <DepositCard
            usdcBalance={usdcBalance}
            apyData={apyData}
            onSuccess={handleSuccess}
            onToast={show}
            onUpdateToast={update}
          />

          <ActivityCard txHistory={txHistory} />

          <WithdrawCard
            deposited={deposited}
            earned={earned}
            onSuccess={handleSuccess}
            onToast={show}
            onUpdateToast={update}
          />
        </div>
      </main>

      <footer className="relative z-10 text-center py-10 px-6 text-[11px] text-[var(--muted)] tracking-widest border-t border-[var(--border)]">
        Built on{' '}
        <a href="https://solana.com" className="text-[var(--accent)]" target="_blank" rel="noopener noreferrer">
          Solana
        </a>{' '}
        · Yield via{' '}
        <a href="https://kamino.finance" className="text-[var(--accent)]" target="_blank" rel="noopener noreferrer">
          Kamino Finance
        </a>{' '}
        · Always audit before depositing real funds
      </footer>

      <ToastContainer toasts={toasts} onDismiss={dismiss} />
    </>
  );
}