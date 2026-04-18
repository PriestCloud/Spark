import {
  Connection,
  PublicKey,
  Transaction,
  TransactionInstruction,
  Commitment,
  SendOptions,
} from '@solana/web3.js';
import {
  getAssociatedTokenAddress,
  getAccount,
  TokenAccountNotFoundError,
} from '@solana/spl-token';
import { RPC_ENDPOINT, USDC_MINT, USDC_DECIMALS } from './constants';

// ─── Singleton connection ──────────────────────────────────────────────────

let _connection: Connection | null = null;

export function getConnection(): Connection {
  if (!_connection) {
    _connection = new Connection(RPC_ENDPOINT, {
      commitment: 'confirmed',
      confirmTransactionInitialTimeout: 60_000,
    });
  }
  return _connection;
}

// ─── Token helpers ─────────────────────────────────────────────────────────

/**
 * Returns the USDC balance for a given wallet public key.
 * Returns 0 if the ATA doesn't exist yet.
 */
export async function fetchUsdcBalance(walletPubkey: PublicKey): Promise<number> {
  const connection = getConnection();

  try {
    const ata = await getAssociatedTokenAddress(USDC_MINT, walletPubkey);
    const account = await getAccount(connection, ata, 'confirmed');
    return Number(account.amount) / Math.pow(10, USDC_DECIMALS);
  } catch (e) {
    if (e instanceof TokenAccountNotFoundError) return 0;
    throw e;
  }
}

/**
 * Returns the SPL token balance for any mint.
 */
export async function fetchSplBalance(
  walletPubkey: PublicKey,
  mint: PublicKey
): Promise<number> {
  const connection = getConnection();
  try {
    const ata = await getAssociatedTokenAddress(mint, walletPubkey);
    const account = await getAccount(connection, ata, 'confirmed');
    return Number(account.amount) / Math.pow(10, USDC_DECIMALS);
  } catch (e) {
    if (e instanceof TokenAccountNotFoundError) return 0;
    throw e;
  }
}

// ─── Transaction helpers ───────────────────────────────────────────────────

export interface SendTxOptions {
  instructions: TransactionInstruction[];
  signerPublicKey: PublicKey;
  sendTransaction: (
    tx: Transaction,
    connection: Connection,
    options?: SendOptions
  ) => Promise<string>;
  onStatus?: (status: string) => void;
}

/**
 * Builds, sends, and confirms a transaction.
 * Returns the confirmed signature.
 */
export async function buildAndSendTx({
  instructions,
  signerPublicKey,
  sendTransaction,
  onStatus,
}: SendTxOptions): Promise<string> {
  const connection = getConnection();

  onStatus?.('Building transaction...');

  const { blockhash, lastValidBlockHeight } =
    await connection.getLatestBlockhash('confirmed');

  const tx = new Transaction({
    feePayer: signerPublicKey,
    recentBlockhash: blockhash,
  }).add(...instructions);

  onStatus?.('Awaiting wallet signature...');
  const signature = await sendTransaction(tx, connection, {
    skipPreflight: true,
    preflightCommitment: 'confirmed',
  });

  onStatus?.('Confirming on Solana...');
  const result = await connection.confirmTransaction(
    { signature, blockhash, lastValidBlockHeight },
    'confirmed'
  );

  if (result.value.err) {
    throw new Error(`Transaction failed: ${JSON.stringify(result.value.err)}`);
  }

  return signature;
}

/**
 * Returns a Solana explorer URL for a signature.
 */
export function explorerUrl(signature: string, network: string): string {
  const cluster = network === 'mainnet-beta' ? '' : `?cluster=${network}`;
  return `https://explorer.solana.com/tx/${signature}${cluster}`;
}