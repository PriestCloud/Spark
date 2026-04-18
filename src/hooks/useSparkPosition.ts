import { useEffect, useCallback } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { PublicKey } from '@solana/web3.js';
import { fetchKaminoPosition } from '@/lib/kamino';
import { useSparkStore } from '@/store/sparkStore';
import { BALANCE_POLL_INTERVAL } from '@/lib/constants';

export function useSparkPosition() {
  const { publicKey, connected } = useWallet();

  // Select each value individually — never return a new object from a selector
  const deposited      = useSparkStore((s) => s.deposited);
  const earned         = useSparkStore((s) => s.earned);
  const kTokenBalance  = useSparkStore((s) => s.kTokenBalance);
  const setDeposited   = useSparkStore((s) => s.setDeposited);
  const setEarned      = useSparkStore((s) => s.setEarned);
  const setKTokenBalance = useSparkStore((s) => s.setKTokenBalance);

  const refresh = useCallback(async () => {
    if (!publicKey || !connected) return;
    try {
      const pos = await fetchKaminoPosition(publicKey as PublicKey);
      setDeposited(pos.deposited);
      setEarned(pos.earned);
      setKTokenBalance(pos.kTokenBalance);
    } catch (e) {
      console.error('Position fetch error:', e);
    }
  }, [publicKey, connected, setDeposited, setEarned, setKTokenBalance]);

  useEffect(() => {
    if (!connected || !publicKey) {
      setDeposited(0);
      setEarned(0);
      setKTokenBalance(0);
      return;
    }
    refresh();
    const id = setInterval(refresh, BALANCE_POLL_INTERVAL);
    return () => clearInterval(id);
  }, [connected, publicKey, refresh, setDeposited, setEarned, setKTokenBalance]);

  return { deposited, earned, kTokenBalance, refresh };
}