import React, { createContext, useCallback, useState } from 'react';

export type ToastType = 'success' | 'error' | 'info';

interface Toast {
  id: number;
  message: string;
  type: ToastType;
}

interface ToastContextValue {
  showToast: (message: string, type?: ToastType) => void;
}

export const ToastContext = createContext<ToastContextValue | undefined>(undefined);

let idCounter = 0;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((message: string, type: ToastType = 'info') => {
    const id = ++idCounter;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 w-80 max-w-[90vw]">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className={
              'rounded-card px-4 py-3 text-sm font-medium shadow-card-hover text-ivory animate-[fadeIn_0.2s_ease-out] ' +
              (toast.type === 'success'
                ? 'bg-[#1e6b34]'
                : toast.type === 'error'
                  ? 'bg-racing-red'
                  : 'bg-obsidian')
            }
          >
            {toast.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
