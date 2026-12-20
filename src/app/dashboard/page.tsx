import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  GraduationCap,
  TrendingUp,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { Enrollment, StudentActivityItem } from "@/types/database";

export default async function DashboardOverviewPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("first_name, last_name")
    .eq("id", user!.id)
    .single();

  const { data: enrollmentsData, error: enrollmentsError } = await supabase
    .from("enrollments")
    .select(
      "id, student_id, course_id, status, progress_percent, completed_modules_count, total_modules_count, last_activity_at, courses(id, title, slug, description, level, order_index, is_published)"
    )
    .eq("student_id", user!.id)
    .order("last_activity_at", { ascending: false });

  const { data: announcementData } = await supabase
    .from("announcements")
    .select("id,title,body,created_at")
    .eq("is_published", true)
    .order("created_at", { ascending: false })
    .limit(3);

  const { data: activityData } = await supabase
    .from("student_activity")
    .select("id, student_id, action, course_title, created_at")
    .eq("student_id", user!.id)
    .order("created_at", { ascending: false })
    .limit(5);

  const enrollments = (enrollmentsData as unknown as Enrollment[]) || [];
  const activities = (activityData as StudentActivityItem[]) || [];

  const currentCourse =
    enrollments.find((e) => e.status === "in_progress") || enrollments[0] || null;

  const totalCompletedModules = enrollments.reduce(
    (sum, item) => sum + (item.completed_modules_count || 0),
    0
  );

  const overallProgress =
    enrollments.length > 0
      ? Math.round(
          enrollments.reduce((sum, item) => sum + (item.progress_percent || 0), 0) /
            enrollments.length
        )
      : 0;

  return (
    <div className="mx-auto max-w-6xl space-y-6 animate-fade-up">
      {/* Personalized Welcome */}
      <section className="rounded-2xl bg-gradient-to-r from-techroot-navy to-techroot-blue p-6 text-white shadow-sm sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-techroot-pale-blue">
          Student Dashboard
        </p>
        <h1 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
          Welcome back, {profile?.first_name || "Student"}!
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-techroot-pale-blue/90">
          Start from the Root. Grow with Technology. Track your courses,
          continue where you left off, and build your computer skills step by
          step.
        </p>
      </section>

      {enrollmentsError && (
        <div
          role="alert"
          className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
        >
          Unable to load course progress tables yet. Please ensure the Phase 4
          SQL migration (<code>001_techroot_complete_schema.sql</code>)
          has been run in Supabase.
        </div>
      )}

      {/* Key Metrics */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Current Course
            </span>
            <GraduationCap className="h-5 w-5 text-techroot-blue" />
          </div>
          <p className="mt-3 font-display text-lg font-bold text-techroot-navy dark:text-white">
            {currentCourse?.courses?.title || "No course started yet"}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {currentCourse
              ? `${currentCourse.progress_percent}% completed`
              : "Choose a free course to begin"}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Learning Progress
            </span>
            <TrendingUp className="h-5 w-5 text-techroot-cyan" />
          </div>
          <p className="mt-3 font-display text-2xl font-bold text-techroot-navy dark:text-white">
            {overallProgress}%
          </p>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-techroot-blue transition-all"
              style={{ width: `${overallProgress}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Completed Modules
            </span>
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-3 font-display text-2xl font-bold text-techroot-navy dark:text-white">
            {totalCompletedModules}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Across {enrollments.length} started{" "}
            {enrollments.length === 1 ? "course" : "courses"}
          </p>
        </div>
      </section>

      {/* Continue Learning & Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-techroot-navy dark:text-white">
              Continue Learning
            </h2>
            <Link
              href="/dashboard/my-learning"
              className="text-xs font-semibold text-techroot-blue hover:underline"
            >
              View My Learning
            </Link>
          </div>

          {currentCourse && currentCourse.courses ? (
            <div className="mt-5 rounded-xl border border-techroot-light-blue/70 bg-techroot-pale-blue/30 p-5 dark:border-slate-700 dark:bg-slate-800/60">
              <span className="inline-block rounded-md bg-techroot-pale-blue px-2.5 py-0.5 text-[11px] font-bold uppercase text-techroot-navy dark:bg-techroot-navy dark:text-techroot-pale-blue">
                {currentCourse.courses.level}
              </span>
              <h3 className="mt-2 font-display text-xl font-bold text-techroot-navy dark:text-white">
                {currentCourse.courses.title}
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
                {currentCourse.courses.description}
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  {currentCourse.completed_modules_count} of{" "}
                  {currentCourse.total_modules_count} modules completed
                </span>
                <Link
                  href={currentCourse.courses.slug ? `/dashboard/courses/${currentCourse.courses.slug}` : "/dashboard/my-learning"}
                  className="inline-flex items-center gap-2 rounded-xl bg-techroot-navy px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-techroot-blue"
                >
                  Continue Learning
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="mt-5 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 p-8 text-center dark:border-slate-700">
              <BookOpen className="h-8 w-8 text-techroot-blue" />
              <h3 className="mt-3 font-display text-base font-bold text-techroot-navy dark:text-white">
                Ready to start your first course?
              </h3>
              <p className="mt-1 max-w-md text-xs text-slate-600 dark:text-slate-400">
                Browse our 12 free courses from Beginner to Advanced and pick a
                topic to begin.
              </p>
              <Link
                href="/dashboard/courses"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-techroot-navy px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-techroot-blue"
              >
                Browse All Courses
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-lg font-bold text-techroot-navy dark:text-white">
            Recent Activity
          </h2>

          {activities.length === 0 ? (
            <div className="mt-5 flex flex-col items-center justify-center rounded-xl bg-slate-50 p-6 text-center dark:bg-slate-800/60">
              <Clock className="h-6 w-6 text-slate-400" />
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                Your recent learning activity will appear here as you start
                courses.
              </p>
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {activities.map((item) => (
                <li
                  key={item.id}
                  className="rounded-xl border border-slate-100 bg-slate-50/80 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/50"
                >
                  <p className="font-semibold text-slate-800 dark:text-slate-200">
                    {item.action}
                  </p>
                  {item.course_title && (
                    <p className="mt-0.5 text-techroot-blue dark:text-techroot-light-blue">
                      {item.course_title}
                    </p>
                  )}
                  <p className="mt-1 text-[11px] text-slate-400">
                    {new Date(item.created_at).toLocaleDateString()}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {(announcementData || []).length > 0 && (
        <section className="rounded-2xl border border-techroot-light-blue/70 bg-techroot-pale-blue/25 p-5 dark:border-slate-700 dark:bg-slate-900">
          <h2 className="font-display text-base font-bold text-techroot-navy dark:text-white">TechRoot Announcements</h2>
          <div className="mt-3 grid gap-3 md:grid-cols-3">
            {(announcementData || []).map((item: any) => (
              <article key={item.id} className="rounded-xl bg-white p-4 dark:bg-slate-800">
                <h3 className="text-sm font-bold text-techroot-navy dark:text-white">{item.title}</h3>
                <p className="mt-1 whitespace-pre-wrap text-xs leading-5 text-slate-600 dark:text-slate-300">{item.body}</p>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
