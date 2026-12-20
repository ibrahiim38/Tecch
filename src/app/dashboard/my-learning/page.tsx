import Link from "next/link";
import { ArrowRight, BookOpen, GraduationCap } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { Enrollment } from "@/types/database";

export default async function MyLearningPage() {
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
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-techroot-navy dark:text-white">
            My Learning
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Courses you have started and your current progress.
          </p>
        </div>
        <Link
          href="/dashboard/courses"
          className="inline-flex items-center gap-2 rounded-xl bg-techroot-navy px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-techroot-blue"
        >
          Browse All Courses
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
        >
          Unable to load your courses yet. Please run{" "}
          <code>001_techroot_complete_schema.sql</code> in Supabase.
        </div>
      )}

      {enrollments.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
          <GraduationCap className="h-10 w-10 text-techroot-blue" />
          <h2 className="mt-4 font-display text-lg font-bold text-techroot-navy dark:text-white">
            You haven&apos;t started any courses yet
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-400">
            Explore our free Beginner, Intermediate, and Advanced courses and
            click &ldquo;Start Course&rdquo; to begin.
          </p>
          <Link
            href="/dashboard/courses"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-techroot-navy px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-techroot-blue"
          >
            <BookOpen className="h-4 w-4" />
            Explore All Courses
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {enrollments.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-block rounded-md bg-techroot-pale-blue px-2.5 py-1 text-[11px] font-bold uppercase text-techroot-navy dark:bg-techroot-navy dark:text-techroot-pale-blue">
                    {item.courses?.level || "course"}
                  </span>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {item.status === "completed" ? "Completed" : "In Progress"}
                  </span>
                </div>

                <h2 className="mt-3 font-display text-lg font-bold text-techroot-navy dark:text-white">
                  {item.courses?.title}
                </h2>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
                  {item.courses?.description}
                </p>
              </div>

              <div className="mt-5">
                <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                  <span>
                    {item.completed_modules_count} / {item.total_modules_count}{" "}
                    modules
                  </span>
                  <span className="font-semibold text-techroot-navy dark:text-white">
                    {item.progress_percent}%
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-techroot-blue"
                    style={{ width: `${item.progress_percent}%` }}
                  />
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <Link
                    href={item.courses?.slug ? `/dashboard/courses/${item.courses.slug}` : "/dashboard/courses"}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-techroot-navy px-4 py-2.5 text-xs font-semibold text-white hover:bg-techroot-blue"
                  >
                    Continue learning
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
