import { PublicKey } from '@solana/web3.js';

export const RPC_ENDPOINT =
  process.env.NEXT_PUBLIC_SOLANA_RPC ??
  'https://api.devnet.solana.com';

export const NETWORK =
  (process.env.NEXT_PUBLIC_SOLANA_NETWORK as 'devnet' | 'mainnet-beta') ??
  'devnet';

export const USDC_MINT = new PublicKey(
  process.env.NEXT_PUBLIC_USDC_MINT ??
  '4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU'
);

// Kamino USDC lending market on devnet
export const KAMINO_MARKET = new PublicKey(
  process.env.NEXT_PUBLIC_KAMINO_MARKET ??
  '6WVSwDQXrBZeQVnu6hpnsRZhodaJTZBUaC334SiiBKdb'
);

export const USDC_DECIMALS = 6;

// Minimum deposit — protect against dust
export const MIN_DEPOSIT_USDC = 1;

// How often to poll on-chain data (ms)
export const BALANCE_POLL_INTERVAL = 15_000;
export const APY_POLL_INTERVAL     = 60_000;