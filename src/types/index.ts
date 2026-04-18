export type Network = 'devnet' | 'mainnet-beta';

export interface TxRecord {
  id: string;
  type: 'deposit' | 'withdraw' | 'yield';
  label: string;
  amount: number;
  timestamp: number;
  signature?: string;
  status: 'pending' | 'confirmed' | 'failed';
}

export interface SparkPosition {
  deposited: number;      // USDC deposited into protocol
  earned: number;         // Yield earned since deposit
  shareTokens: number;    // kToken / cToken balance representing position
}

export interface YieldSource {
  name: string;
  icon: string;
  apy: number;
  allocation: number;     // 0–100 percentage
  protocol: 'kamino' | 'marginfi' | 'solend';
}

export interface ApyData {
  current: number;
  sources: YieldSource[];
  lastUpdated: number;
}

export type ToastType = 'success' | 'error' | 'info' | 'loading';

export interface ToastState {
  id: string;
  message: string;
  type: ToastType;
}