/**
 * src/lib/kamino.ts — Browser-safe. All SDK calls happen in /api/deposit.
 */

import { PublicKey } from '@solana/web3.js';
import type { ApyData, YieldSource } from '@/types';

// ─── APY ───────────────────────────────────────────────────────────────────

const FALLBACK_APY = 9.8;

export async function fetchKaminoApy(): Promise<ApyData> {
  try {
    const res = await fetch('/api/apy');
    if (!res.ok) throw new Error('APY fetch failed');
    const { apy } = await res.json();
    return buildApyData(Number(apy));
  } catch {
    return buildApyData(FALLBACK_APY);
  }
}

function buildApyData(kaminoApy: number): ApyData {
  const sources: YieldSource[] = [
    { name: 'Kamino Finance', icon: '🌊', apy: kaminoApy, allocation: 85, protocol: 'kamino' },
    { name: 'Marginfi', icon: '🏦', apy: +(kaminoApy * 0.84).toFixed(2), allocation: 10, protocol: 'marginfi' },
    { name: 'Solend', icon: '⚡', apy: +(kaminoApy * 0.72).toFixed(2), allocation: 5, protocol: 'solend' },
  ];
  return { current: kaminoApy, sources, lastUpdated: Date.now() };
}

// ─── Deposit ───────────────────────────────────────────────────────────────

export interface DepositResult {
  transaction: string; // base64-encoded unsigned tx
}

export async function buildDepositInstructions(params: {
  walletPublicKey: PublicKey;
  amountUsdc: number;
}): Promise<{ transaction: string; lastValidBlockHeight: number }> {
  const res = await fetch('/api/deposit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      walletPublicKey: params.walletPublicKey.toBase58(),
      amountUsdc: params.amountUsdc,
    }),
  });
  if (!res.ok) {
    const { error } = await res.json();
    throw new Error(error ?? 'Failed to build deposit tx');
  }
  return res.json();
}

// ─── Withdraw ──────────────────────────────────────────────────────────────

export async function buildWithdrawInstructions(params: {
  walletPublicKey: PublicKey;
  amountUsdc: number | 'all';
}): Promise<{ transaction: string }> {
  const res = await fetch('/api/withdraw', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      walletPublicKey: params.walletPublicKey.toBase58(),
      amountUsdc: params.amountUsdc,
    }),
  });
  if (!res.ok) {
    const { error } = await res.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(error ?? 'Failed to build withdraw tx');
  }
  return res.json();
}

// ─── Position ──────────────────────────────────────────────────────────────

export interface PositionData {
  deposited: number;
  earned: number;
  kTokenBalance: number;
}

export async function fetchKaminoPosition(
  walletPublicKey: PublicKey
): Promise<PositionData> {
  try {
    const res = await fetch(`/api/position?wallet=${walletPublicKey.toBase58()}`);
    if (!res.ok) return { deposited: 0, earned: 0, kTokenBalance: 0 };
    return res.json();
  } catch {
    return { deposited: 0, earned: 0, kTokenBalance: 0 };
  }
}