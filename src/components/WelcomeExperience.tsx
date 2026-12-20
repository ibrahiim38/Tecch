"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Compass,
  GraduationCap,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { TechRootLogo } from "./TechRootLogo";
import { SiteFooter } from "./SiteFooter";

export function WelcomeExperience() {
  const [revealComplete, setRevealComplete] = useState(false);

  useEffect(() => {
    if (revealComplete) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      setRevealComplete(true);
      return;
    }

    const timer = window.setTimeout(() => {
      setRevealComplete(true);
    }, 1450);

    return () => window.clearTimeout(timer);
  }, [revealComplete]);

  if (!revealComplete) {
    return (
      <main
        aria-label="TechRoot logo reveal"
        className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-techroot-navy px-4 text-white"
      >
        {/* Subtle ambient brand glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute h-80 w-80 rounded-full bg-techroot-blue/35 blur-3xl"
        />

        <div className="relative z-10 flex flex-col items-center text-center">
          <TechRootLogo
            size="lg"
            showText={true}
            showTagline={true}
            animated={true}
            variant="dark"
          />

          <div className="mt-8 h-1 w-48 overflow-hidden rounded-full bg-white/15">
            <div className="animate-reveal-progress h-full w-full origin-left rounded-full bg-gradient-to-r from-techroot-cyan to-techroot-light-blue" />
          </div>

          <button
            type="button"
            onClick={() => setRevealComplete(true)}
            className="mt-6 rounded-lg px-3 py-1.5 text-xs font-medium text-techroot-pale-blue/80 transition-colors hover:bg-white/10 hover:text-white"
          >
            Skip intro
          </button>
        </div>
      </main>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-techroot-pale-blue/40 via-white to-white">
      {/* Minimal Header */}
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link href="/" aria-label="TechRoot Home">
            <TechRootLogo size="sm" showText={true} />
          </Link>

          <nav
            aria-label="Primary actions"
            className="flex items-center gap-2 sm:gap-3"
          >
            <button
              type="button"
              onClick={() => setRevealComplete(false)}
              className="hidden items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-techroot-navy sm:inline-flex"
              title="Replay logo reveal animation"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Replay Intro
            </button>
            <Link
              href="/auth/login"
              className="rounded-lg px-3 py-2 text-sm font-medium text-techroot-navy transition-colors hover:bg-techroot-pale-blue/60"
            >
              Student Sign In
            </Link>
            <Link
              href="/admin/login"
              className="rounded-lg border border-techroot-navy/20 bg-white px-3 py-2 text-sm font-semibold text-techroot-navy transition-colors hover:border-techroot-navy hover:bg-techroot-navy hover:text-white"
            >
              Admin
            </Link>
          </nav>
        </div>
      </header>

      {/* Welcome Hero Section */}
      <main className="flex-1">
        <section className="mx-auto max-w-5xl px-4 pb-16 pt-12 sm:px-6 sm:pt-20">
          <div className="mx-auto max-w-3xl text-center animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-techroot-light-blue bg-techroot-pale-blue/70 px-4 py-1.5 text-xs font-semibold tracking-wide text-techroot-navy">
              <Sparkles className="h-3.5 w-3.5 text-techroot-blue" />
              Start from the Root. Grow with Technology.
            </span>

            <h1 className="mt-6 font-display text-4xl font-bold tracking-tight text-techroot-navy sm:text-5xl md:text-6xl">
              Welcome to TechRoot
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              TechRoot is a free online computer-skills learning platform built
              for everyone—from complete beginners taking their first steps
              with a computer to learners advancing their digital productivity.
            </p>
          </div>

          {/* Primary Role Entry Cards */}
          <div className="mx-auto mt-12 grid max-w-4xl gap-6 md:grid-cols-2">
            {/* Student Entry */}
            <div className="group flex flex-col justify-between rounded-2xl border border-techroot-light-blue/80 bg-white p-7 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-techroot-blue hover:shadow-md">
              <div>
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-techroot-pale-blue text-techroot-navy">
                  <GraduationCap className="h-6 w-6" />
                </div>
                <h2 className="mt-5 font-display text-2xl font-bold text-techroot-navy">
                  Sign in as Student
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                  Access free step-by-step computer courses, watch video
                  tutorials, complete practical exercises, and track your
                  learning progress at your own pace.
                </p>
              </div>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/auth/login"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-techroot-navy px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-techroot-blue"
                >
                  Sign in as Student
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/auth/register"
                  className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition-colors hover:border-techroot-blue hover:text-techroot-navy"
                >
                  Create Account
                </Link>
              </div>
            </div>

            {/* Admin Entry */}
            <div className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-techroot-navy/50 hover:shadow-md">
              <div>
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-techroot-navy">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <h2 className="mt-5 font-display text-2xl font-bold text-techroot-navy">
                  Sign in as Admin
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                  Authorized administrator portal for managing courses, modules,
                  lessons, quizzes, student support requests, and platform
                  settings.
                </p>
              </div>

              <div className="mt-7">
                <Link
                  href="/admin/login"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border-2 border-techroot-navy bg-white px-5 py-3 text-sm font-semibold text-techroot-navy transition-colors hover:bg-techroot-navy hover:text-white"
                >
                  Sign in as Admin
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>

          {/* Minimal Platform Highlights */}
          <div className="mx-auto mt-14 grid max-w-4xl gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200/80 bg-white/80 p-5">
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-techroot-pale-blue/80 text-techroot-blue">
                <BookOpen className="h-4 w-4" />
              </div>
              <h3 className="mt-3 font-display text-sm font-bold text-techroot-navy">
                100% Free Learning
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Every course is completely free for registered students with no
                paid subscriptions.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-white/80 p-5">
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-techroot-pale-blue/80 text-techroot-blue">
                <Compass className="h-4 w-4" />
              </div>
              <h3 className="mt-3 font-display text-sm font-bold text-techroot-navy">
                Beginner to Advanced
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Clear, guided progression designed for learners with little or no
                prior computer experience.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-white/80 p-5">
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-techroot-pale-blue/80 text-techroot-blue">
                <Sparkles className="h-4 w-4" />
              </div>
              <h3 className="mt-3 font-display text-sm font-bold text-techroot-navy">
                Guided Support
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Clean, accessible interface with built-in help and progress
                tracking as you learn.
              </p>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
