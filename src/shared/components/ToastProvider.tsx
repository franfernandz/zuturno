"use client";

import {
  createToaster,
  Toaster,
} from "@chakra-ui/react";
import {
  createContext,
  useContext,
  type ReactNode,
} from "react";

type ToastVariant = "success" | "error" | "info" | "warning";

type ToastContextType = {
  toast: (message: string, variant?: ToastVariant) => void;
};

const ToastContext = createContext<ToastContextType | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return ctx;
}

const toaster = createToaster({
  placement: "bottom-end",
  overlap: true,
  gap: 16,
});

export function ToastProvider({ children }: { children: ReactNode }) {
  const toast = (message: string, variant: ToastVariant = "info") => {
    toaster.create({
      title: message,
      type: variant === "error" ? "error" : variant,
    });
  };

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <Toaster toaster={toaster}>
        {(toast) => (
          <div>
            <span>{toast.title}</span>
          </div>
        )}
      </Toaster>
    </ToastContext.Provider>
  );
}
