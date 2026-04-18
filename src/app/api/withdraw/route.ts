import { NextRequest, NextResponse } from 'next/server';
import { createSolanaRpc, address } from '@solana/kit';
import {
  PublicKey,
  Transaction,
  TransactionInstruction,
  AccountMeta,
} from '@solana/web3.js';
import {
  KaminoMarket,
  KaminoAction,
  PROGRAM_ID,
  VanillaObligation,
} from '@kamino-finance/klend-sdk';

const RPC_URL = process.env.NEXT_PUBLIC_SOLANA_RPC!;
const MARKET_ADDRESS = address(process.env.NEXT_PUBLIC_KAMINO_MARKET!);
const USDC_MINT = address(process.env.NEXT_PUBLIC_USDC_MINT!);
const USDC_DECIMALS = 6;
const RECENT_SLOT_DURATION_MS = 400;

function kitIxToLegacy(ix: any): TransactionInstruction {
  return new TransactionInstruction({
    programId: new PublicKey(ix.programAddress.toString()),
    keys: ix.accounts.map((a: any): AccountMeta => ({
      pubkey: new PublicKey(a.address.toString()),
      isSigner: a.role === 2 || a.role === 3,
      isWritable: a.role === 1 || a.role === 3,
    })),
    data: Buffer.from(ix.data),
  });
}

export async function POST(req: NextRequest) {
  try {
    const { walletPublicKey, amountUsdc } = await req.json();

    if (!walletPublicKey || amountUsdc == null) {
      return NextResponse.json(
        { error: 'walletPublicKey and amountUsdc are required' },
        { status: 400 }
      );
    }

    const amountNum = Number(amountUsdc);
    if (!Number.isFinite(amountNum) || amountNum <= 0) {
      return NextResponse.json({ error: 'Invalid amount' }, { status: 400 });
    }

    const ownerPubkey = new PublicKey(walletPublicKey);
    const ownerAddress = address(walletPublicKey);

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

    const amountLamports = Math.floor(amountNum * 10 ** USDC_DECIMALS);

    const obligation = new VanillaObligation(PROGRAM_ID);


    const reserve = market.getReserveByMint(USDC_MINT);

if (!reserve) {
  return NextResponse.json(
    { error: 'USDC reserve not found in market' },
    { status: 500 }
  );
}

    const kaminoAction = await KaminoAction.buildWithdrawTxns(
      market,
      amountLamports.toString(),
      USDC_MINT,
      ownerAddress,
      obligation,
      true,
      undefined,
      1_000_000,
      true
    );

    const allIxs = [
      ...(kaminoAction.setupIxs ?? []),
      ...(kaminoAction.lendingIxs ?? []),
      ...(kaminoAction.cleanupIxs ?? []),
    ].map(kitIxToLegacy);

    const latestBlockhash = await rpc.getLatestBlockhash().send();

    const tx = new Transaction({
      feePayer: ownerPubkey,
      recentBlockhash: latestBlockhash.value.blockhash,
    }).add(...allIxs);

    const serialized = tx
      .serialize({ requireAllSignatures: false })
      .toString('base64');

    return NextResponse.json({
      transaction: serialized,
      lastValidBlockHeight: Number(latestBlockhash.value.lastValidBlockHeight),
    });
  } catch (e) {
    console.error('Withdraw build error:', e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Unknown error' },
      { status: 500 }
    );
  }
}