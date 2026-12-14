"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Lock, Eye, EyeOff, AlertCircle, ShieldCheck, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/FormFields";

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const reason = searchParams.get("reason");

  const initialBanner = React.useMemo(() => {
    if (reason === "session-expired") {
      return "Your session has expired. Please sign in again to continue.";
    }
    if (reason === "unauthorized") {
      return "Owner authentication is required to access the Mithila Designers workspace.";
    }
    if (reason === "not-configured") {
      return "Supabase credentials are not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to sign in.";
    }
    return "";
  }, [reason]);

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState(initialBanner);
  const [submitting, setSubmitting] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage("");

    if (!email.trim() || !password) {
      setErrorMessage("Please enter both your owner email and password.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        ok?: boolean;
      };

      if (!response.ok) {
        setErrorMessage(
          data.error ?? "Invalid credentials. Please verify your owner login details."
        );
        return;
      }

      router.push("/admin/dashboard");
      router.refresh();
    } catch {
      setErrorMessage("Network error while signing in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col justify-center items-center px-6 py-10">
      <main className="w-full max-w-md">
        <div className="bg-cream-surface border border-light-sand rounded-lg p-8 sm:p-10">
          <div className="flex flex-col items-center text-center mb-8">
            <div className="relative w-20 h-20 mb-5 rounded-lg overflow-hidden border border-light-sand bg-surface">
              <Image
                src="/images/brand/logo.png"
                alt="Mithila Designers Logo"
                fill
                sizes="80px"
                className="object-cover"
                priority
              />
            </div>
            <h1 className="font-headline-md text-headline-md text-deep-brown tracking-tight">
              Owner Dashboard Sign In
            </h1>
            <p className="font-body-md text-body-md text-warm-grey mt-1.5">
              Private boutique management — single owner access only
            </p>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="mb-6 rounded-lg bg-error-container/70 border border-error/25 px-4 py-3 flex items-start gap-3"
            >
              <AlertCircle
                className="h-5 w-5 text-on-error-container shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <p className="flex-1 font-label-sm text-label-sm text-on-error-container">
                {errorMessage}
              </p>
              <button
                type="button"
                aria-label="Dismiss alert"
                onClick={() => setErrorMessage("")}
                className="text-on-error-container/70 hover:text-on-error-container"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <Input
              label="Owner Email"
              type="email"
              autoComplete="username"
              placeholder="owner@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <div>
              <label
                htmlFor="owner-password"
                className="block font-label-lg text-label-lg text-deep-brown mb-1.5"
              >
                Password <span className="text-secondary">*</span>
              </label>
              <div className="relative">
                <input
                  id="owner-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full bg-cream-surface border border-light-sand rounded-lg pl-3.5 pr-11 py-2.5 font-body-md text-body-md text-deep-brown placeholder:text-warm-grey focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-colors"
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-warm-grey hover:text-deep-brown transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="pt-2">
              <Button type="submit" className="w-full" size="lg" loading={submitting}>
                <Lock className="h-4 w-4" aria-hidden="true" />
                <span>{submitting ? "Signing In..." : "Sign In"}</span>
              </Button>
            </div>
          </form>

          <div className="mt-8 pt-5 border-t border-light-sand flex flex-col items-center gap-2 text-warm-grey">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span className="font-caption text-caption">
                Encrypted private workspace · Mithila Designers
              </span>
            </div>
            <Link
              href="/"
              className="font-caption text-caption text-primary hover:text-secondary transition-colors"
            >
              ← Return to Public Boutique
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={null}>
      <AdminLoginForm />
    </Suspense>
  );
}
