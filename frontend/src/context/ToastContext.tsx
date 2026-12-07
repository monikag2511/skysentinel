import { createContext, useCallback, useContext, useState } from "react";
import type { ReactNode } from "react";

export type ToastTone = "success" | "info" | "warn" | "error";

export type ToastItem = {
  id: number;
  tone: ToastTone;
  title?: string;
  message: string;
  durationMs: number;
};

type ToastContextValue = {
  toasts: ToastItem[];
  pushToast: (
    message: string,
    tone?: ToastTone,
    title?: string,
    durationMs?: number,
  ) => void;
  dismissToast: (id: number) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);
let nextToastId = 1;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (
      message: string,
      tone: ToastTone = "info",
      title?: string,
      durationMs = 4500,
    ) => {
      const id = nextToastId++;
      setToasts((prev) => [...prev.slice(-3), { id, tone, title, message, durationMs }]);
    },
    [],
  );

  return (
    <ToastContext.Provider value={{ toasts, pushToast, dismissToast }}>
      {children}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
