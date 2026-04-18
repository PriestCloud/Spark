'use client';

import type { ToastState } from '@/types';

const ICONS: Record<string, string> = {
  success: '✓',
  error: '✕',
  info: 'ℹ',
  loading: '⏳',
};

const COLORS: Record<string, string> = {
  success: 'border-[rgba(0,255,163,0.3)] text-[var(--accent)]',
  error: 'border-[rgba(255,77,109,0.3)] text-[#ff4d6d]',
  info: 'border-[rgba(123,97,255,0.3)] text-[var(--accent2)]',
  loading: 'border-[rgba(255,255,255,0.1)] text-white',
};

interface ToastProps {
  toasts: ToastState[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastProps) {
  return (
    <div className="fixed bottom-8 right-8 z-[999] flex flex-col gap-3 max-w-sm">
      {toasts.map((t) => (
        <div
          key={t.id}
          onClick={() => onDismiss(t.id)}
          className={`
            flex items-center gap-3
            px-5 py-3.5 rounded-xl
            bg-[var(--surface)] border
            shadow-[0_8px_32px_rgba(0,0,0,0.4)]
            cursor-pointer
            animate-fade-up
            ${COLORS[t.type]}
          `}
        >
          <span className="text-base shrink-0">{ICONS[t.type]}</span>
          <span className="text-sm text-[#eef2ff]">{t.message}</span>
        </div>
      ))}
    </div>
  );
}