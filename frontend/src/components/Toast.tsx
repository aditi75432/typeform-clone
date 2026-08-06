// frontend/src/components/Toast.tsx
'use client';

import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, AlertCircle, Info, Trash2 } from 'lucide-react';

// ─── Toast ────────────────────────────────────────────────────────────────────

type ToastType = 'success' | 'error' | 'info';

interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextValue {
  toast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}

// ─── Confirm Dialog ───────────────────────────────────────────────────────────

interface ConfirmOptions {
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
}

interface ConfirmState extends ConfirmOptions {
  resolve: (value: boolean) => void;
}

interface ConfirmContextValue {
  confirm: (options: ConfirmOptions) => Promise<boolean>;
}

const ConfirmContext = createContext<ConfirmContextValue | null>(null);

export function useConfirm() {
  const ctx = useContext(ConfirmContext);
  if (!ctx) throw new Error('useConfirm must be used within ToastProvider');
  return ctx;
}

// ─── Provider ─────────────────────────────────────────────────────────────────

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);
  const resolveRef = useRef<((v: boolean) => void) | null>(null);

  // Toast
  const toast = useCallback((message: string, type: ToastType = 'success') => {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const dismiss = (id: string) => setToasts((prev) => prev.filter((t) => t.id !== id));

  // Confirm
  const confirm = useCallback((options: ConfirmOptions): Promise<boolean> => {
    return new Promise((resolve) => {
      resolveRef.current = resolve;
      setConfirmState({ ...options, resolve });
    });
  }, []);

  const handleConfirmClose = (value: boolean) => {
    resolveRef.current?.(value);
    resolveRef.current = null;
    setConfirmState(null);
  };

  return (
    <ToastContext.Provider value={{ toast }}>
      <ConfirmContext.Provider value={{ confirm }}>
        {children}

        {/* Toast stack */}
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[9999] flex flex-col gap-2 items-center pointer-events-none">
          <AnimatePresence mode="sync">
            {toasts.map((t) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.95 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className="pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl border text-sm font-medium min-w-[260px] max-w-sm"
                style={{
                  background:
                    t.type === 'success'
                      ? '#1a1a1a'
                      : t.type === 'error'
                      ? '#fff1f2'
                      : '#eff6ff',
                  borderColor:
                    t.type === 'success'
                      ? 'transparent'
                      : t.type === 'error'
                      ? '#fecdd3'
                      : '#bfdbfe',
                  color:
                    t.type === 'success'
                      ? '#fff'
                      : t.type === 'error'
                      ? '#b91c1c'
                      : '#1d4ed8',
                }}
              >
                <span className="shrink-0">
                  {t.type === 'success' ? (
                    <Check className="w-4 h-4" strokeWidth={3} />
                  ) : t.type === 'error' ? (
                    <AlertCircle className="w-4 h-4" />
                  ) : (
                    <Info className="w-4 h-4" />
                  )}
                </span>
                <span className="flex-1">{t.message}</span>
                <button
                  onClick={() => dismiss(t.id)}
                  className="shrink-0 opacity-60 hover:opacity-100 transition-opacity"
                  aria-label="Dismiss"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Confirm Dialog */}
        <AnimatePresence>
          {confirmState && (
            <>
              {/* Backdrop */}
              <motion.div
                key="confirm-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="fixed inset-0 z-[10000] bg-black/40 backdrop-blur-[2px]"
                onClick={() => handleConfirmClose(false)}
              />

              {/* Dialog */}
              <motion.div
                key="confirm-dialog"
                initial={{ opacity: 0, scale: 0.95, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 8 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="confirm-title"
                aria-describedby={confirmState.description ? 'confirm-desc' : undefined}
                className="fixed z-[10001] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] max-w-[400px] rounded-2xl shadow-2xl border p-6 flex flex-col gap-5"
                style={{
                  backgroundColor: 'var(--bg)',
                  borderColor: 'var(--border)',
                  color: 'var(--fg)',
                }}
              >
                {/* Icon + Title */}
                <div className="flex items-start gap-4">
                  {confirmState.danger && (
                    <div className="shrink-0 w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                      <Trash2 className="w-5 h-5 text-red-600" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h2
                      id="confirm-title"
                      className="text-base font-semibold leading-snug"
                      style={{ color: 'var(--fg)' }}
                    >
                      {confirmState.title}
                    </h2>
                    {confirmState.description && (
                      <p
                        id="confirm-desc"
                        className="mt-1.5 text-sm leading-relaxed"
                        style={{ color: 'var(--muted)' }}
                      >
                        {confirmState.description}
                      </p>
                    )}
                  </div>
                </div>

                {/* Divider */}
                <div className="h-px" style={{ backgroundColor: 'var(--border)' }} />

                {/* Actions */}
                <div className="flex items-center justify-end gap-3">
                  <button
                    onClick={() => handleConfirmClose(false)}
                    className="px-4 py-2 rounded-lg text-sm font-medium transition-opacity hover:opacity-70 border"
                    style={{
                      backgroundColor: 'var(--surface)',
                      borderColor: 'var(--border)',
                      color: 'var(--fg)',
                    }}
                  >
                    {confirmState.cancelLabel ?? 'Cancel'}
                  </button>
                  <button
                    onClick={() => handleConfirmClose(true)}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold transition-opacity hover:opacity-80 ${
                      confirmState.danger
                        ? 'bg-red-600 text-white'
                        : 'bg-[#262627] text-white'
                    }`}
                  >
                    {confirmState.confirmLabel ?? 'Confirm'}
                  </button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </ConfirmContext.Provider>
    </ToastContext.Provider>
  );
}
