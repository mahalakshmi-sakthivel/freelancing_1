import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, hint, id, required, ...props }, ref) => {
    const generatedId = React.useId();
    const fieldId = id ?? generatedId;

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={fieldId}
            className="block font-label-lg text-label-lg text-deep-brown mb-1.5"
          >
            {label}
            {required && <span className="text-secondary ml-0.5">*</span>}
          </label>
        )}
        <input
          ref={ref}
          id={fieldId}
          required={required}
          aria-invalid={error ? "true" : undefined}
          aria-describedby={
            error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined
          }
          className={cn(
            "w-full bg-cream-surface border rounded-lg px-3.5 py-2.5 font-body-md text-body-md text-deep-brown placeholder:text-warm-grey transition-colors focus:outline-none focus:ring-1",
            error
              ? "border-error focus:border-error focus:ring-error"
              : "border-light-sand focus:border-primary-container focus:ring-primary-container",
            className
          )}
          {...props}
        />
        {hint && !error && (
          <p id={`${fieldId}-hint`} className="font-caption text-caption text-warm-grey mt-1">
            {hint}
          </p>
        )}
        {error && (
          <p
            id={`${fieldId}-error`}
            role="alert"
            className="font-caption text-caption text-error mt-1"
          >
            {error}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, hint, id, required, ...props }, ref) => {
    const generatedId = React.useId();
    const fieldId = id ?? generatedId;

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={fieldId}
            className="block font-label-lg text-label-lg text-deep-brown mb-1.5"
          >
            {label}
            {required && <span className="text-secondary ml-0.5">*</span>}
          </label>
        )}
        <textarea
          ref={ref}
          id={fieldId}
          required={required}
          aria-invalid={error ? "true" : undefined}
          aria-describedby={
            error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined
          }
          className={cn(
            "w-full bg-cream-surface border rounded-lg px-3.5 py-2.5 font-body-md text-body-md text-deep-brown placeholder:text-warm-grey transition-colors focus:outline-none focus:ring-1",
            error
              ? "border-error focus:border-error focus:ring-error"
              : "border-light-sand focus:border-primary-container focus:ring-primary-container",
            className
          )}
          {...props}
        />
        {hint && !error && (
          <p id={`${fieldId}-hint`} className="font-caption text-caption text-warm-grey mt-1">
            {hint}
          </p>
        )}
        {error && (
          <p
            id={`${fieldId}-error`}
            role="alert"
            className="font-caption text-caption text-error mt-1"
          >
            {error}
          </p>
        )}
      </div>
    );
  }
);

Textarea.displayName = "Textarea";

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, error, hint, id, required, children, ...props }, ref) => {
    const generatedId = React.useId();
    const fieldId = id ?? generatedId;

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={fieldId}
            className="block font-label-lg text-label-lg text-deep-brown mb-1.5"
          >
            {label}
            {required && <span className="text-secondary ml-0.5">*</span>}
          </label>
        )}
        <select
          ref={ref}
          id={fieldId}
          required={required}
          aria-invalid={error ? "true" : undefined}
          aria-describedby={
            error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined
          }
          className={cn(
            "w-full bg-cream-surface border rounded-lg px-3.5 py-2.5 font-body-md text-body-md text-deep-brown transition-colors focus:outline-none focus:ring-1",
            error
              ? "border-error focus:border-error focus:ring-error"
              : "border-light-sand focus:border-primary-container focus:ring-primary-container",
            className
          )}
          {...props}
        >
          {children}
        </select>
        {hint && !error && (
          <p id={`${fieldId}-hint`} className="font-caption text-caption text-warm-grey mt-1">
            {hint}
          </p>
        )}
        {error && (
          <p
            id={`${fieldId}-error`}
            role="alert"
            className="font-caption text-caption text-error mt-1"
          >
            {error}
          </p>
        )}
      </div>
    );
  }
);

Select.displayName = "Select";
