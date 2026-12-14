import * as React from "react";
import { cn } from "@/lib/utils";

export function Card({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "bg-cream-surface border border-light-sand rounded-xl",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: "gold" | "amber" | "beige" | "error" | "muted" | "primary";
}

const badgeTones: Record<NonNullable<BadgeProps["tone"]>, string> = {
  gold: "bg-tertiary-fixed text-deep-brown",
  amber: "bg-secondary-container text-on-secondary-fixed",
  beige: "bg-soft-beige text-deep-brown border border-light-sand",
  error: "bg-error-container text-on-error-container",
  muted: "bg-surface-container-highest text-on-surface-variant",
  primary: "bg-primary-fixed text-on-primary-fixed",
};

export function Badge({
  tone = "beige",
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg font-label-sm text-label-sm whitespace-nowrap",
        badgeTones[tone],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
