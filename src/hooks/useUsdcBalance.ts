import { useEffect, useCallback } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { PublicKey } from '@solana/web3.js';
import { fetchUsdcBalance } from '@/lib/solana';
import { useSparkStore } from '@/store/sparkStore';
import { BALANCE_POLL_INTERVAL } from '@/lib/constants';

export function useUsdcBalance() {
  const { publicKey, connected } = useWallet();
  const setUsdcBalance = useSparkStore((s) => s.setUsdcBalance);
  const usdcBalance = useSparkStore((s) => s.usdcBalance);

  const refresh = useCallback(async () => {
    if (!publicKey || !connected) return;
    try {
      const bal = await fetchUsdcBalance(publicKey as PublicKey);
      setUsdcBalance(bal);
    } catch (e) {
      console.error('Balance fetch error:', e);
    }
  }, [publicKey, connected, setUsdcBalance]);

  // Fetch immediately on connect, then poll
  useEffect(() => {
    if (!connected || !publicKey) {
      setUsdcBalance(0);
      return;
    }

    refresh();
    const id = setInterval(refresh, BALANCE_POLL_INTERVAL);
    return () => clearInterval(id);
  }, [connected, publicKey, refresh, setUsdcBalance]);

  return { usdcBalance, refresh };
}