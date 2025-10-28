"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

type ToastVariant = "default" | "destructive";

type ToastPayload = {
  title: string;
  description?: string;
  variant?: ToastVariant;
};

type ToastState = ToastPayload & { id: number };

const ToastContext = createContext<(payload: ToastPayload) => void>(() => {});

export const useToast = () => useContext(ToastContext);

export const ToastProvider = ({ children }: { children: React.ReactNode }) => {
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback((payload: ToastPayload) => {
    setToast({ id: Date.now(), ...payload });
  }, []);

  useEffect(() => {
    if (!toast) return;
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setToast(null), 5000);
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [toast]);

  const style =
    toast?.variant === "destructive"
      ? "bg-red-600 text-white border-red-800"
      : "bg-indigo-600 text-white border-indigo-800";

  const value = useMemo(() => showToast, [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast && (
        <div
          className={`fixed bottom-4 right-4 z-[100] p-4 rounded-xl shadow-2xl border transition-all duration-300 ease-out animate-slide-in-right ${style}`}
          role="status"
        >
          <h4 className="font-bold text-lg">{toast.title}</h4>
          {toast.description && (
            <p className="text-sm opacity-90">{toast.description}</p>
          )}
        </div>
      )}
    </ToastContext.Provider>
  );
};
