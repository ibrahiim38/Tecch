import { createClient } from "@/lib/supabase/server";
import { BookmarksList } from "@/components/dashboard/BookmarksList";
import type { Bookmark } from "@/types/database";

export default async function BookmarksPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from("bookmarks")
    .select(
      "id, student_id, course_id, created_at, courses(id, title, slug, description, level, order_index, is_published)"
    )
    .eq("student_id", user!.id)
    .order("created_at", { ascending: false });

  return (
    <div className="mx-auto max-w-6xl space-y-6 animate-fade-up">
      <div>
        <h1 className="font-display text-2xl font-bold text-techroot-navy dark:text-white">
          Bookmarks
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Your saved courses for quick access.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
        >
          Unable to load bookmarks yet. Please run{" "}
          <code>001_techroot_complete_schema.sql</code> in Supabase.
        </div>
      )}

      <BookmarksList
        studentId={user!.id}
        initialBookmarks={(data as unknown as Bookmark[]) || []}
      />
    </div>
  );
}
