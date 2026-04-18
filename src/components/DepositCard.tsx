'use client';

import { useState, useCallback } from 'react';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { useWalletModal } from '@solana/wallet-adapter-react-ui';
import { buildDepositInstructions } from '@/lib/kamino';
import { useSparkStore } from '@/store/sparkStore';
import { MIN_DEPOSIT_USDC } from '@/lib/constants';
import type { ApyData, TxRecord } from '@/types';
import { Transaction } from '@solana/web3.js';

interface DepositCardProps {
  usdcBalance: number;
  apyData: ApyData | null;
  onSuccess: () => void;
  onToast: (msg: string, type?: 'success' | 'error' | 'info' | 'loading') => string;
  onUpdateToast: (id: string, msg: string, type: 'success' | 'error' | 'info' | 'loading') => void;
}

export function DepositCard({
  usdcBalance,
  apyData,
  onSuccess,
  onToast,
  onUpdateToast,
}: DepositCardProps) {
  const { connected, publicKey, signTransaction } = useWallet();
  const { connection } = useConnection();
  const { setVisible } = useWalletModal();
  const addTx = useSparkStore((s) => s.addTx);
  const updateTxStatus = useSparkStore((s) => s.updateTxStatus);

  const [amount, setAmount] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const apy = apyData?.current ?? 9.8;
  const parsed = parseFloat(amount) || 0;
  const yearlyEstimate = parsed * (apy / 100);

  const handleDeposit = useCallback(async () => {
    if (!connected || !publicKey || !signTransaction) { setVisible(true); return; }

    const value = parseFloat(amount);
    if (!value || value < MIN_DEPOSIT_USDC) {
      onToast(`Minimum deposit is $${MIN_DEPOSIT_USDC}`, 'error');
      return;
    }
    if (value > usdcBalance) {
      onToast('Insufficient USDC balance', 'error');
      return;
    }

    setIsLoading(true);

    const txId = Math.random().toString(36).slice(2);
    const pendingTx: TxRecord = {
      id: txId,
      type: 'deposit',
      label: 'Deposit to Kamino',
      amount: value,
      timestamp: Date.now(),
      status: 'pending',
    };
    addTx(pendingTx);

    const toastId = onToast('Building transaction...', 'loading');

    try {
      // 1. Get unsigned tx from API
      const { transaction: base64Tx } = await buildDepositInstructions({
        walletPublicKey: publicKey,
        amountUsdc: value,
      });

      // 2. Deserialize
      const txBuffer = Buffer.from(base64Tx, 'base64');
      const tx = Transaction.from(txBuffer);

      // 3. Attach fresh blockhash & fee payer
      const { blockhash, lastValidBlockHeight } =
        await connection.getLatestBlockhash('confirmed');
      tx.recentBlockhash = blockhash;
      tx.feePayer = publicKey;

      // 4. Sign with wallet (bypasses Jupiter broadcast API)
      onUpdateToast(toastId, 'Awaiting wallet signature...', 'loading');
      const signedTx = await signTransaction(tx);

      // 5. Send raw via our own RPC connection
      onUpdateToast(toastId, 'Sending transaction...', 'loading');
      const signature = await connection.sendRawTransaction(signedTx.serialize(), {
        skipPreflight: true,
        preflightCommitment: 'confirmed',
      });

      // 6. Confirm
      onUpdateToast(toastId, 'Confirming on Solana...', 'loading');
      const result = await connection.confirmTransaction(
        { signature, blockhash, lastValidBlockHeight },
        'confirmed'
      );

      if (result.value.err) {
        throw new Error(`Transaction failed: ${JSON.stringify(result.value.err)}`);
      }

      updateTxStatus(txId, 'confirmed', signature);
      onUpdateToast(
        toastId,
        `✓ Deposited $${value.toFixed(2)} USDC — ${signature.slice(0, 8)}...`,
        'success'
      );

      setAmount('');
      onSuccess();
    } catch (e: unknown) {
      updateTxStatus(txId, 'failed');
      const msg = e instanceof Error ? e.message : 'Transaction failed';
      onUpdateToast(toastId, msg.includes('rejected') ? 'Transaction rejected' : msg, 'error');
    } finally {
      setIsLoading(false);
    }
  }, [
    connected, publicKey, signTransaction, amount, usdcBalance,
    connection, addTx, updateTxStatus,
    onToast, onUpdateToast, onSuccess, setVisible,
  ]);

  return (
    <div className="card col-span-full">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="font-[family-name:var(--font-syne)] text-lg font-bold">
          Deposit USDC
        </h2>
        <div className="flex items-center gap-2 bg-[rgba(0,255,163,0.1)] border border-[rgba(0,255,163,0.2)] text-[var(--accent)] text-sm px-3 py-1.5 rounded-lg">
          Earning
          <strong className="font-[family-name:var(--font-syne)] text-base font-extrabold">
            {apy.toFixed(1)}%
          </strong>
          APY
        </div>
      </div>

      {/* Input */}
      <div className="input-group mb-4">
        <span className="text-[var(--muted)] font-bold font-[family-name:var(--font-syne)]">
          USDC
        </span>
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0.00"
          min={MIN_DEPOSIT_USDC}
          step="0.01"
          disabled={isLoading}
          className="
            flex-1 bg-transparent outline-none
            font-[family-name:var(--font-syne)] text-2xl font-extrabold
            text-[#eef2ff] placeholder:text-[var(--surface2)]
            placeholder:brightness-150
          "
        />
        <button
          onClick={() => setAmount(usdcBalance.toFixed(2))}
          disabled={!connected || isLoading}
          className="
            text-[11px] px-3 py-1 rounded-md
            bg-[rgba(0,255,163,0.1)] text-[var(--accent)]
            border border-[rgba(0,255,163,0.2)]
            hover:bg-[rgba(0,255,163,0.2)]
            disabled:opacity-40 disabled:cursor-not-allowed
            transition-all duration-200
          "
        >
          MAX
        </button>
      </div>

      {/* Wallet USDC balance hint */}
      {connected && (
        <div className="text-[11px] text-[var(--muted)] mb-4">
          Wallet balance:{' '}
          <span className="text-[var(--accent)]">
            ${usdcBalance.toFixed(2)} USDC
          </span>
        </div>
      )}

      {/* Yield preview */}
      <div className="flex justify-between items-center bg-[rgba(0,255,163,0.05)] border border-[rgba(0,255,163,0.1)] rounded-xl px-4 py-3 mb-4 text-sm">
        <span className="text-[var(--muted)]">Estimated yearly earnings</span>
        <strong className="font-[family-name:var(--font-syne)] text-base text-[var(--accent)]">
          ${yearlyEstimate.toFixed(2)}
        </strong>
      </div>

      {/* CTA */}
      <button
        onClick={handleDeposit}
        disabled={isLoading || (!connected ? false : !parseFloat(amount))}
        className="
          w-full py-4 rounded-xl
          font-[family-name:var(--font-syne)] font-bold text-[15px]
          bg-[var(--accent)] text-black
          hover:not(:disabled):-translate-y-0.5
          hover:not(:disabled):shadow-[0_0_30px_rgba(0,255,163,0.35)]
          disabled:opacity-40 disabled:cursor-not-allowed
          transition-all duration-200
          relative overflow-hidden
        "
      >
        {isLoading ? (
          <span className="flex items-center justify-center gap-2">
            <span className="inline-block w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
            Processing...
          </span>
        ) : connected ? (
          'Deposit USDC'
        ) : (
          'Connect wallet to deposit'
        )}
      </button>
    </div>
  );
}