"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Lock, ArrowRight, ShieldCheck } from "lucide-react";
import { FloatingInput } from "@/components/ui/floating-input";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshUser } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Sign in failed. Please verify your credentials.");
        setSubmitting(false);
        return;
      }

      await refreshUser();
      const nextPath = searchParams.get("next");
      const safeNext =
        nextPath && nextPath.startsWith("/dashboard") ? nextPath : "/dashboard";
      router.push(safeNext);
      router.refresh();
    } catch {
      setError("Network error while signing in.");
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#07182e] via-[#0c2d54] to-[#040f1d] px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-card/95 p-8 shadow-2xl backdrop-blur-xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 inline-flex items-center justify-center rounded-2xl border border-slate-200/80 bg-white px-4 py-2 shadow-md">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/uploads/legacy/logo.png"
              alt="Happy Hotelier Club"
              className="h-10 w-auto object-contain"
            />
          </div>
          <h1 className="font-serif text-3xl font-bold tracking-tight text-foreground">
            Admin CMS Portal
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Happy Hotelier Club Management Console
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <FloatingInput
            label="Administrator Email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <div className="relative">
            <FloatingInput
              label="Password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3 top-4 text-muted-foreground hover:text-foreground cursor-pointer"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>

          <Button
            type="submit"
            disabled={submitting}
            className="h-11 w-full rounded-xl text-sm font-semibold"
          >
            {submitting ? (
              "Signing in..."
            ) : (
              <>
                <Lock className="h-4 w-4" />
                Sign In to Dashboard
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </form>

        <div className="mt-6 flex items-center justify-between border-t border-border pt-5 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            HttpOnly Session Protected
          </span>
          <Link href="/" className="font-medium text-primary hover:underline">
            Back to Website
          </Link>
        </div>
      </div>
    </div>
  );
}

import { Suspense } from "react";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#07182e] text-white/70 text-sm">
          Loading sign-in portal...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
