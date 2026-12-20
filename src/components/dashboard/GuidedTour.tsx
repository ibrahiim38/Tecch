"use client";

import React, { useState } from "react";
import {
  Award,
  BookOpen,
  Compass,
  HelpCircle,
  LayoutDashboard,
  Sparkles,
  X,
} from "lucide-react";

interface GuidedTourProps {
  open: boolean;
  onClose: () => void;
  onComplete: () => Promise<void> | void;
}

const TOUR_STEPS = [
  {
    icon: LayoutDashboard,
    title: "Welcome to Your TechRoot Dashboard",
    description:
      "Your Overview page brings everything together: your current course, learning progress, completed modules, and recent activity.",
  },
  {
    icon: BookOpen,
    title: "Browse Free Courses & My Learning",
    description:
      "Explore all 12 free courses across Beginner, Intermediate, and Advanced levels in All Courses, and resume started courses anytime in My Learning.",
  },
  {
    icon: Compass,
    title: "Modules, Videos, Lessons & Exercises",
    description:
      "Each course is organized into 4 modules with video tutorials, written lessons, and practical exercises so you can learn step by step.",
  },
  {
    icon: Award,
    title: "Quizzes & Progress Tracking",
    description:
      "Complete module requirements and pass short quizzes (70% passing score, up to 3 attempts) to unlock the next module and track your progress.",
  },
  {
    icon: HelpCircle,
    title: "Bookmarks, Settings & Help",
    description:
      "Save favorite courses in Bookmarks, switch between Light and Dark Mode in Settings, and reach out anytime in Help & Support.",
  },
];

export function GuidedTour({ open, onClose, onComplete }: GuidedTourProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const current = TOUR_STEPS[stepIndex];
  const Icon = current.icon;
  const isLast = stepIndex === TOUR_STEPS.length - 1;

  async function handleFinishOrSkip() {
    setSaving(true);
    try {
      await onComplete();
    } finally {
      setSaving(false);
      setStepIndex(0);
      onClose();
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="guided-tour-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-lg rounded-2xl border border-techroot-light-blue/50 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-900 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-techroot-pale-blue px-3 py-1 text-xs font-semibold text-techroot-navy dark:bg-techroot-navy dark:text-techroot-pale-blue">
            <Sparkles className="h-3.5 w-3.5" />
            Guided Tour &bull; Step {stepIndex + 1} of {TOUR_STEPS.length}
          </span>
          <button
            type="button"
            onClick={handleFinishOrSkip}
            disabled={saving}
            aria-label="Skip guided tour"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-techroot-pale-blue text-techroot-navy dark:bg-techroot-blue/20 dark:text-techroot-light-blue">
            <Icon className="h-6 w-6" />
          </div>
          <div>
            <h2
              id="guided-tour-title"
              className="font-display text-xl font-bold text-techroot-navy dark:text-white"
            >
              {current.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {current.description}
            </p>
          </div>
        </div>

        {/* Step dots */}
        <div className="mt-6 flex items-center justify-center gap-2">
          {TOUR_STEPS.map((step, idx) => (
            <button
              key={step.title}
              type="button"
              onClick={() => setStepIndex(idx)}
              aria-label={`Go to step ${idx + 1}`}
              className={`h-2 rounded-full transition-all ${
                idx === stepIndex
                  ? "w-6 bg-techroot-blue"
                  : "w-2 bg-slate-200 dark:bg-slate-700"
              }`}
            />
          ))}
        </div>

        <div className="mt-7 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
          <button
            type="button"
            onClick={handleFinishOrSkip}
            disabled={saving}
            className="text-xs font-semibold text-slate-500 transition-colors hover:text-techroot-navy dark:text-slate-400 dark:hover:text-white"
          >
            Skip Tour
          </button>

          <div className="flex items-center gap-2">
            {stepIndex > 0 && (
              <button
                type="button"
                onClick={() => setStepIndex((i) => i - 1)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Previous
              </button>
            )}
            {!isLast ? (
              <button
                type="button"
                onClick={() => setStepIndex((i) => i + 1)}
                className="rounded-xl bg-techroot-navy px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-techroot-blue"
              >
                Next
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinishOrSkip}
                disabled={saving}
                className="rounded-xl bg-techroot-blue px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-techroot-navy disabled:opacity-60"
              >
                {saving ? "Saving..." : "Finish Tour"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
