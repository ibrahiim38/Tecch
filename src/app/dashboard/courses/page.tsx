import { createClient } from "@/lib/supabase/server";
import { CoursesExplorer } from "@/components/dashboard/CoursesExplorer";
import type { Course } from "@/types/database";

export default async function AllCoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: coursesData, error } = await supabase
    .from("courses")
    .select("id, title, slug, description, level, order_index, is_published")
    .eq("is_published", true)
    .order("order_index", { ascending: true });

  const { data: bookmarksData } = await supabase
    .from("bookmarks")
    .select("course_id")
    .eq("student_id", user!.id);

  const { data: enrollmentsData } = await supabase
    .from("enrollments")
    .select("course_id")
    .eq("student_id", user!.id);

  return (
    <div className="mx-auto max-w-6xl space-y-6 animate-fade-up">
      <div>
        <h1 className="font-display text-2xl font-bold text-techroot-navy dark:text-white">
          All Courses
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Browse all 12 free TechRoot courses from Beginner to Advanced.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
        >
          Unable to load courses yet. Please run{" "}
          <code>001_techroot_complete_schema.sql</code> in Supabase.
        </div>
      )}

      <CoursesExplorer
        studentId={user!.id}
        courses={(coursesData as Course[]) || []}
        initialBookmarkedIds={
          (bookmarksData || []).map((b) => b.course_id as string)
        }
        initialEnrolledIds={
          (enrollmentsData || []).map((e) => e.course_id as string)
        }
        initialQuery={q || ""}
      />
    </div>
  );
}
