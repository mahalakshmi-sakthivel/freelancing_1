import * as React from "react";
import { AlertCircle, Inbox } from "lucide-react";
import { cn } from "@/lib/utils";

export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <div className="bg-cream-surface border border-light-sand rounded-xl py-12 px-6 text-center">
      <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-lg bg-soft-beige text-primary">
        {icon ?? <Inbox className="h-5 w-5" />}
      </div>
      <h3 className="font-headline-sm text-headline-sm text-deep-brown">{title}</h3>
      <p className="font-body-md text-body-md text-on-surface-variant max-w-md mx-auto mt-1">
        {description}
      </p>
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

export function LoadingSkeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "animate-pulse rounded-lg bg-surface-container-high",
        className
      )}
    />
  );
}

export function ErrorBanner({
  title = "Unable to complete request",
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="rounded-lg bg-error-container/75 border border-error/30 p-4 flex items-start gap-3 text-on-error-container"
    >
      <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
      <div className="flex-1">
        <p className="font-label-lg text-label-lg font-medium">{title}</p>
        <p className="font-body-md text-body-md mt-0.5">{message}</p>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="px-3 py-1 rounded bg-cream-surface text-on-error-container border border-error/30 font-label-sm text-label-sm hover:bg-soft-beige transition-colors"
        >
          Retry
        </button>
      )}
    </div>
  );
}
