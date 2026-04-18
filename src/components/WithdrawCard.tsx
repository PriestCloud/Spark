'use client';

import { useState, useCallback } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { useWalletModal } from '@solana/wallet-adapter-react-ui';
import { buildWithdrawInstructions } from '@/lib/kamino';
import { buildAndSendTx } from '@/lib/solana';
import { useSparkStore } from '@/store/sparkStore';
import type { TxRecord } from '@/types';
import {
  Transaction,
  Connection,
  SendOptions,
} from '@solana/web3.js';

interface WithdrawCardProps {
  deposited: number;
  earned: number;
  onSuccess: () => void;
  onToast: (msg: string, type?: 'success' | 'error' | 'info' | 'loading') => string;
  onUpdateToast: (id: string, msg: string, type: 'success' | 'error' | 'info' | 'loading') => void;
}

export function WithdrawCard({
  deposited,
  earned,
  onSuccess,
  onToast,
  onUpdateToast,
}: WithdrawCardProps) {
  const { connected, publicKey, sendTransaction } = useWallet();
  const { setVisible } = useWalletModal();
  const addTx = useSparkStore((s) => s.addTx);
  const updateTxStatus = useSparkStore((s) => s.updateTxStatus);
  const [loadingMode, setLoadingMode] = useState<'all' | 'half' | null>(null);

  const handleWithdraw = useCallback(
    async (mode: 'all' | 'half') => {
      if (!connected || !publicKey) { setVisible(true); return; }
      if (deposited === 0) {
        onToast('Nothing to withdraw', 'error');
        return;
      }

      const amount = mode === 'all' ? deposited + earned : deposited / 2;
      setLoadingMode(mode);

      const txId = Math.random().toString(36).slice(2);
      const pendingTx: TxRecord = {
        id: txId,
        type: 'withdraw',
        label: mode === 'all' ? 'Full withdrawal' : '50% withdrawal',
        amount: -amount,
        timestamp: Date.now(),
        status: 'pending',
      };
      addTx(pendingTx);

      const toastId = onToast('Building withdrawal...', 'loading');

      try {
        const instructions = await buildWithdrawInstructions({
          walletPublicKey: publicKey,
          amountUsdc: mode === 'all' ? 'all' : amount,
        });

       const signature = await buildAndSendTx({
  instructions,
  signerPublicKey: publicKey,
  sendTransaction: (
    tx: Transaction,
    conn: Connection,
    opts?: SendOptions
  ) => sendTransaction(tx, conn, opts),
  onStatus: (s: string) => onUpdateToast(toastId, s, 'loading'),
});

        updateTxStatus(txId, 'confirmed', signature);
        onUpdateToast(
          toastId,
          `✓ Withdrew $${amount.toFixed(2)} USDC`,
          'success'
        );
        onSuccess();
      } catch (e: unknown) {
        updateTxStatus(txId, 'failed');
        const msg = e instanceof Error ? e.message : 'Withdrawal failed';
        onUpdateToast(
          toastId,
          msg.includes('rejected') ? 'Transaction rejected' : msg,
          'error'
        );
      } finally {
        setLoadingMode(null);
      }
    },
    [
      connected, publicKey, deposited, earned,
      sendTransaction, addTx, updateTxStatus,
      onToast, onUpdateToast, onSuccess, setVisible,
    ]
  );

  const isLocked = !connected || deposited === 0;

  const options = [
    {
      mode: 'all' as const,
      label: 'Withdraw all',
      sub: `$${(deposited + earned).toFixed(2)} incl. yield`,
    },
    {
      mode: 'half' as const,
      label: 'Withdraw 50%',
      sub: `$${(deposited / 2).toFixed(2)} — keep earning on rest`,
    },
  ];

  return (
    <div className="card relative">
      <div className="card-label mb-4">Withdraw</div>

      <div className="space-y-0">
        {options.map(({ mode, label, sub }) => (
          <div
            key={mode}
            className="flex items-center justify-between py-3.5 border-b border-[var(--border)] last:border-0"
          >
            <div>
              <div className="text-[13px] font-medium">{label}</div>
              <div className="text-[11px] text-[var(--muted)]">{sub}</div>
            </div>
            <button
              onClick={() => handleWithdraw(mode)}
              disabled={isLocked || loadingMode !== null}
              className="
                px-4 py-2 rounded-lg text-sm font-bold
                font-[family-name:var(--font-syne)]
                bg-[var(--surface2)] border border-[var(--border)]
                hover:border-[rgba(0,255,163,0.2)] hover:text-[var(--accent)]
                disabled:opacity-40 disabled:cursor-not-allowed
                transition-all duration-200
              "
            >
              {loadingMode === mode ? (
                <span className="inline-block w-3 h-3 border-2 border-current/30 border-t-current rounded-full animate-spin" />
              ) : (
                'Withdraw'
              )}
            </button>
          </div>
        ))}
      </div>

      {isLocked && (
        <div className="lock-overlay">
          <div className="text-2xl">🔒</div>
          <p className="text-sm text-[var(--muted)]">
            {!connected ? 'Connect wallet first' : 'Nothing deposited yet'}
          </p>
        </div>
      )}
    </div>
  );
}