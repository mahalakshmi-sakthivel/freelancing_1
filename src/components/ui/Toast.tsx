"use client";

import * as React from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ToastItem {
  id: string;
  tone: "success" | "error" | "info";
  message: string;
}

export function ToastBanner({
  toast,
  onDismiss,
}: {
  toast: ToastItem | null;
  onDismiss: () => void;
}) {
  if (!toast) return null;

  const styles = {
    success: "bg-tertiary-fixed border-tertiary-container text-on-tertiary-fixed",
    error: "bg-error-container border-error text-on-error-container",
    info: "bg-deep-brown border-primary-container text-cream-surface",
  }[toast.tone];

  const Icon =
    toast.tone === "success"
      ? CheckCircle2
      : toast.tone === "error"
      ? AlertCircle
      : Info;

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-lg border shadow-sm font-body-md text-body-md max-w-sm",
        styles
      )}
    >
      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span className="flex-1">{toast.message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="opacity-75 hover:opacity-100"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
