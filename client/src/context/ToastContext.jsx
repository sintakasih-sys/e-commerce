import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 max-w-md w-[calc(100%-2.5rem)] pointer-events-none">
        {toasts.map((toast) => {
          const isError = toast.type === 'error';
          const isWarn = toast.type === 'warning';
          return (
            <div
              key={toast.id}
              className={`pointer-events-auto flex items-start gap-3 px-4 py-3.5 rounded-2xl shadow-lg border transition-all ${
                isError
                  ? 'bg-status-redBg text-status-redText border-[#E6BDBA]'
                  : isWarn
                  ? 'bg-status-amberBg text-status-amberText border-[#EBD6A7]'
                  : 'bg-white text-charcoal border-hairline'
              }`}
            >
              {isError ? (
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-status-redText" />
              ) : isWarn ? (
                <Info className="w-5 h-5 shrink-0 mt-0.5 text-status-amberText" />
              ) : (
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-status-sageText" />
              )}
              <p className="text-sm font-medium leading-snug flex-1">{toast.message}</p>
              <button
                onClick={() => removeToast(toast.id)}
                className="text-charcoal-muted hover:text-charcoal p-0.5"
                aria-label="Tutup notifikasi"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast harus digunakan di dalam ToastProvider');
  return ctx;
};
