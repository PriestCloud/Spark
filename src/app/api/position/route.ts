import { NextRequest, NextResponse } from 'next/server';
import { createSolanaRpc, address } from '@solana/kit';
import {
  KaminoMarket,
  PROGRAM_ID,
} from '@kamino-finance/klend-sdk';

const RPC_URL = process.env.NEXT_PUBLIC_SOLANA_RPC!;
const MARKET_ADDRESS = address(process.env.NEXT_PUBLIC_KAMINO_MARKET!);
const USDC_MINT = process.env.NEXT_PUBLIC_USDC_MINT!;
const RECENT_SLOT_DURATION_MS = 400;

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const wallet = searchParams.get('wallet');

    if (!wallet) {
      return NextResponse.json(
        { error: 'wallet query param is required' },
        { status: 400 }
      );
    }

    const rpc = createSolanaRpc(RPC_URL);

    const market = await KaminoMarket.load(
      rpc,
      MARKET_ADDRESS,
      RECENT_SLOT_DURATION_MS,
      PROGRAM_ID,
      true
    );

    if (!market) {
      return NextResponse.json(
        { error: 'Failed to load Kamino market' },
        { status: 500 }
      );
    }

    const walletAddress = address(wallet);
    const obligations = await market.getAllUserObligations(walletAddress);

    if (!obligations || obligations.length === 0) {
      return NextResponse.json({ depositedUsdc: 0, earned: 0 });
    }

    // Sum deposits across all obligations for USDC
    let totalDeposited = 0;

    for (const obligation of obligations) {
      for (const [, deposit] of obligation.deposits) {
        if (deposit.mintAddress.toString() === USDC_MINT) {
          totalDeposited += deposit.amount.toNumber() / 1_000_000;
        }
      }
    }

    return NextResponse.json({
      depositedUsdc: totalDeposited,
      earned: 0, // earned is hard to compute server-side without historical data
    });
  } catch (e) {
    console.error('Position fetch error:', e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Unknown error' },
      { status: 500 }
    );
  }
}