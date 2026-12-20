"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Lock, Mail, ShieldAlert } from "lucide-react";
import { AuthShell } from "@/components/AuthShell";
import { createClient } from "@/lib/supabase/client";
import {
  getSupabaseConfigError,
  isSupabaseConfigured,
} from "@/lib/supabase/config";
import { isValidEmail } from "@/lib/validation/auth";

export default function AdminLoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMessage(null);

    if (!isSupabaseConfigured()) {
      setErrorMessage(getSupabaseConfigError());
      return;
    }

    const formData = new FormData(e.currentTarget);
    const email = String(formData.get("email") ?? "").trim().toLowerCase();
    const password = String(formData.get("password") ?? "");

    if (!isValidEmail(email)) {
      setErrorMessage("Please enter a valid administrator email address.");
      return;
    }

    if (!password) {
      setErrorMessage("Please enter your administrator password.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error || !data.user) {
        setErrorMessage(error?.message || "Invalid administrator credentials.");
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role, is_active")
        .eq("id", data.user.id)
        .single();

      if (
        profileError ||
        !profile ||
        profile.role !== "super_admin" ||
        !profile.is_active
      ) {
        await supabase.auth.signOut();
        setErrorMessage(
          "Access denied. This portal is restricted to authorized administrators."
        );
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setErrorMessage(
        "Unable to connect to authentication service. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      badge="Authorized Personnel Only"
      title="Admin Sign In"
      subtitle="Sign in with your authorized Super Admin credentials."
    >
      <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-techroot-navy" />
        <span>
          Public administrator registration is disabled. Access is verified
          server-side.
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label
            htmlFor="admin-email"
            className="block text-sm font-medium text-slate-700"
          >
            Admin Email Address
          </label>
          <div className="relative mt-1.5">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="admin-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="admin@techroot.org"
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-techroot-blue focus:outline-none focus:ring-2 focus:ring-techroot-light-blue"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="admin-password"
            className="block text-sm font-medium text-slate-700"
          >
            Password
          </label>
          <div className="relative mt-1.5">
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="admin-password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="Enter administrator password"
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-techroot-blue focus:outline-none focus:ring-2 focus:ring-techroot-light-blue"
            />
          </div>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-techroot-navy px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-techroot-blue disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Verifying..." : "Sign In as Administrator"}
        </button>
      </form>
    </AuthShell>
  );
}
