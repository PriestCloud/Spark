import { NextResponse } from 'next/server';

const FALLBACK_APY = 9.8;

export async function GET() {
  try {
    const res = await fetch(
      'https://api.kamino.finance/strategies/metrics/history?env=devnet&limit=1',
      { next: { revalidate: 60 } }
    );

    if (!res.ok) throw new Error('Kamino API error');
    const data = await res.json();

    const usdcMint =
      process.env.NEXT_PUBLIC_USDC_MINT ??
      '4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU';

    const usdcStrategy = Array.isArray(data)
      ? data.find((s: { tokenMint?: string }) => s.tokenMint === usdcMint)
      : null;

    const apy = usdcStrategy
      ? Number(usdcStrategy.apy) * 100
      : FALLBACK_APY;

    return NextResponse.json({ apy });
  } catch {
    return NextResponse.json({ apy: FALLBACK_APY });
  }
}