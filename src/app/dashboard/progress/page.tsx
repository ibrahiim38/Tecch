import Link from "next/link";
import { BarChart3, BookOpen, CheckCircle2, Lock } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { Enrollment } from "@/types/database";

export default async function MyProgressPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from("enrollments")
    .select(
      "id, student_id, course_id, status, progress_percent, completed_modules_count, total_modules_count, last_activity_at, courses(id, title, slug, description, level, order_index, is_published)"
    )
    .eq("student_id", user!.id)
    .order("last_activity_at", { ascending: false });

  const enrollments = (data as unknown as Enrollment[]) || [];

  return (
    <div className="mx-auto max-w-6xl space-y-6 animate-fade-up">
      <div>
        <h1 className="font-display text-2xl font-bold text-techroot-navy dark:text-white">
          My Progress
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Track your course completion and module progression.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
        >
          Unable to load progress yet. Please run{" "}
          <code>001_techroot_complete_schema.sql</code> in Supabase.
        </div>
      )}

      {enrollments.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
          <BarChart3 className="h-10 w-10 text-techroot-blue" />
          <h2 className="mt-4 font-display text-lg font-bold text-techroot-navy dark:text-white">
            No progress recorded yet
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-400">
            Start a course from All Courses to track your module completion and
            learning progress here.
          </p>
          <Link
            href="/dashboard/courses"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-techroot-navy px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-techroot-blue"
          >
            <BookOpen className="h-4 w-4" />
            Browse All Courses
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {enrollments.map((item) => {
            const modules = [1, 2, 3, 4];
            return (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="inline-block rounded-md bg-techroot-pale-blue px-2.5 py-0.5 text-[11px] font-bold uppercase text-techroot-navy dark:bg-techroot-navy dark:text-techroot-pale-blue">
                      {item.courses?.level || "course"}
                    </span>
                    <h2 className="mt-2 font-display text-lg font-bold text-techroot-navy dark:text-white">
                      {item.courses?.title}
                    </h2>
                  </div>

                  <div className="text-right">
                    <p className="font-display text-2xl font-bold text-techroot-blue dark:text-techroot-light-blue">
                      {item.progress_percent}%
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {item.completed_modules_count} / {item.total_modules_count}{" "}
                      modules completed
                    </p>
                  </div>
                </div>

                <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-techroot-blue"
                    style={{ width: `${item.progress_percent}%` }}
                  />
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-4">
                  {modules.map((modNum) => {
                    const isCompleted = modNum <= item.completed_modules_count;
                    const isUnlocked =
                      modNum === 1 || modNum <= item.completed_modules_count + 1;

                    return (
                      <div
                        key={modNum}
                        className={`flex items-center justify-between rounded-xl border p-3 text-xs font-semibold ${
                          isCompleted
                            ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-300"
                            : isUnlocked
                            ? "border-techroot-light-blue bg-techroot-pale-blue/35 text-techroot-navy dark:border-techroot-blue/40 dark:bg-techroot-blue/15 dark:text-techroot-pale-blue"
                            : "border-slate-200 bg-slate-50 text-slate-400 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-500"
                        }`}
                      >
                        <span>Module {modNum}</span>
                        {isCompleted ? (
                          <CheckCircle2 className="h-4 w-4" />
                        ) : !isUnlocked ? (
                          <Lock className="h-3.5 w-3.5" />
                        ) : (
                          <span className="text-[10px] uppercase">Open</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
