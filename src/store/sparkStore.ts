import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { TxRecord, ApyData } from '@/types';

interface SparkState {
  // Position
  deposited: number;
  earned: number;
  kTokenBalance: number;

  // Wallet
  usdcBalance: number;

  // APY
  apyData: ApyData | null;

  // Activity
  txHistory: TxRecord[];

  // Actions
  setDeposited: (v: number) => void;
  setEarned: (v: number) => void;
  setKTokenBalance: (v: number) => void;
  setUsdcBalance: (v: number) => void;
  setApyData: (data: ApyData) => void;
  addTx: (tx: TxRecord) => void;
  updateTxStatus: (id: string, status: TxRecord['status'], sig?: string) => void;
  reset: () => void;
}

const initialState = {
  deposited: 0,
  earned: 0,
  kTokenBalance: 0,
  usdcBalance: 0,
  apyData: null,
  txHistory: [],
};

export const useSparkStore = create<SparkState>()(
  persist(
    (set) => ({
      ...initialState,

      setDeposited: (v) => set({ deposited: v }),
      setEarned: (v) => set({ earned: v }),
      setKTokenBalance: (v) => set({ kTokenBalance: v }),
      setUsdcBalance: (v) => set({ usdcBalance: v }),
      setApyData: (data) => set({ apyData: data }),

      addTx: (tx) =>
        set((s) => ({ txHistory: [tx, ...s.txHistory].slice(0, 50) })),

      updateTxStatus: (id, status, sig) =>
        set((s) => ({
          txHistory: s.txHistory.map((tx) =>
            tx.id === id
              ? { ...tx, status, ...(sig ? { signature: sig } : {}) }
              : tx
          ),
        })),

      reset: () => set(initialState),
    }),
    {
      name: 'spark-store',
      // Only persist tx history and position across refreshes
      partialize: (s) => ({
        txHistory: s.txHistory,
        deposited: s.deposited,
        earned: s.earned,
      }),
    }
  )
);