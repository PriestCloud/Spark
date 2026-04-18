'use client';

export function HeroSection() {
  return (
    <div className="text-center mb-16 animate-fade-up">
      <div
        className="
          inline-flex items-center gap-2
          text-[11px] text-[var(--accent)] tracking-widest uppercase
          mb-5 bg-[rgba(0,255,163,0.08)]
          border border-[rgba(0,255,163,0.15)]
          px-4 py-1.5 rounded-full
        "
      >
        <span className="text-[8px] animate-pulse-dot">●</span>
        Live on Solana Devnet
      </div>

      <h1
        className="
          font-[family-name:var(--font-syne)]
          text-[clamp(38px,7vw,72px)] font-extrabold
          leading-[1.05] tracking-[-2px]
          mb-5
        "
      >
        Your money
        <br />
        should work{' '}
        <em className="not-italic text-[var(--accent)]">harder</em>
      </h1>

      <p className="text-base text-[var(--muted)] max-w-md mx-auto leading-relaxed font-light">
        Earn up to 12% APY on USDC. Powered by Kamino Finance on
        Solana. Withdraw anytime.
      </p>
    </div>
  );
}