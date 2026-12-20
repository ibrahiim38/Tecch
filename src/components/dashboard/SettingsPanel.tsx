"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Compass, KeyRound, Moon, Sun } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface SettingsPanelProps {
  studentId: string;
  initialTheme: "light" | "dark";
}

export function SettingsPanel({
  studentId,
  initialTheme,
}: SettingsPanelProps) {
  const router = useRouter();
  const [theme, setTheme] = useState<"light" | "dark">(initialTheme);
  const [savingTheme, setSavingTheme] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  async function selectTheme(nextTheme: "light" | "dark") {
    setTheme(nextTheme);
    setSavingTheme(true);
    setStatusMessage(null);

    window.dispatchEvent(
      new CustomEvent("techroot-theme-change", { detail: nextTheme })
    );

    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("profiles")
        .update({ theme_preference: nextTheme })
        .eq("id", studentId);

      if (error) throw error;
      setStatusMessage(
        `Saved ${nextTheme === "dark" ? "Dark Mode" : "Light Mode"} preference.`
      );
      router.refresh();
    } catch {
      setStatusMessage(
        "Theme applied in browser, but could not be saved to database."
      );
    } finally {
      setSavingTheme(false);
    }
  }

  function replayTour() {
    window.dispatchEvent(new Event("techroot-replay-tour"));
  }

  return (
    <div className="max-w-2xl space-y-6">
      {/* Appearance */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="font-display text-lg font-bold text-techroot-navy dark:text-white">
          Appearance
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Choose Light Mode or Dark Mode. Your preference is saved to your
          account.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            disabled={savingTheme}
            onClick={() => selectTheme("light")}
            className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-colors ${
              theme === "light"
                ? "border-techroot-blue bg-techroot-pale-blue/50 text-techroot-navy dark:bg-techroot-blue/20 dark:text-white"
                : "border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
            }`}
          >
            <Sun className="h-5 w-5 text-techroot-blue" />
            <div>
              <p className="text-sm font-semibold">Light Mode</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Bright, clean interface
              </p>
            </div>
          </button>

          <button
            type="button"
            disabled={savingTheme}
            onClick={() => selectTheme("dark")}
            className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-colors ${
              theme === "dark"
                ? "border-techroot-cyan bg-techroot-navy text-white"
                : "border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
            }`}
          >
            <Moon className="h-5 w-5 text-techroot-cyan" />
            <div>
              <p className="text-sm font-semibold">Dark Mode</p>
              <p className="text-xs opacity-75">
                Comfortable low-light viewing
              </p>
            </div>
          </button>
        </div>

        {statusMessage && (
          <div
            role="status"
            className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}
      </section>

      {/* Guided Tour */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="font-display text-lg font-bold text-techroot-navy dark:text-white">
          Dashboard Guided Tour
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Replay the interactive walkthrough of the dashboard, courses,
          exercises, quizzes, and progress tracking.
        </p>
        <button
          type="button"
          onClick={replayTour}
          className="mt-4 inline-flex items-center gap-2 rounded-xl border border-techroot-navy px-4 py-2 text-xs font-semibold text-techroot-navy transition-colors hover:bg-techroot-navy hover:text-white dark:border-techroot-light-blue dark:text-techroot-light-blue dark:hover:bg-techroot-blue dark:hover:text-white"
        >
          <Compass className="h-4 w-4" />
          Replay Guided Tour
        </button>
      </section>

      {/* Account Settings */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="font-display text-lg font-bold text-techroot-navy dark:text-white">
          Account Settings
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Manage your password and account security.
        </p>

        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/auth/forgot-password"
            className="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <KeyRound className="h-4 w-4" />
            Change / Reset Password
          </Link>
        </div>
      </section>
    </div>
  );
}
