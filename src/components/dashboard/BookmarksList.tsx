"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bookmark, BookOpen, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Bookmark as BookmarkType } from "@/types/database";

interface BookmarksListProps {
  studentId: string;
  initialBookmarks: BookmarkType[];
}

export function BookmarksList({
  studentId,
  initialBookmarks,
}: BookmarksListProps) {
  const router = useRouter();
  const [bookmarks, setBookmarks] = useState<BookmarkType[]>(initialBookmarks);
  const [removingId, setRemovingId] = useState<string | null>(null);

  async function removeBookmark(courseId: string) {
    setRemovingId(courseId);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("bookmarks")
        .delete()
        .eq("student_id", studentId)
        .eq("course_id", courseId);

      if (!error) {
        setBookmarks((prev) => prev.filter((b) => b.course_id !== courseId));
        router.refresh();
      }
    } finally {
      setRemovingId(null);
    }
  }

  if (bookmarks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
        <Bookmark className="h-10 w-10 text-techroot-blue" />
        <h2 className="mt-4 font-display text-lg font-bold text-techroot-navy dark:text-white">
          No bookmarked courses yet
        </h2>
        <p className="mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-400">
          Save courses you want to revisit later by clicking &ldquo;Save&rdquo;
          on any course card.
        </p>
        <Link
          href="/dashboard/courses"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-techroot-navy px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-techroot-blue"
        >
          <BookOpen className="h-4 w-4" />
          Browse Courses
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-5 md:grid-cols-2">
      {bookmarks.map((item) => (
        <div
          key={item.id}
          className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
        >
          <div>
            <span className="inline-block rounded-md bg-techroot-pale-blue px-2.5 py-1 text-[11px] font-bold uppercase text-techroot-navy dark:bg-techroot-navy dark:text-techroot-pale-blue">
              {item.courses?.level || "course"}
            </span>
            <h2 className="mt-3 font-display text-lg font-bold text-techroot-navy dark:text-white">
              {item.courses?.title}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
              {item.courses?.description}
            </p>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
            <Link
              href="/dashboard/courses"
              className="text-xs font-semibold text-techroot-blue hover:underline"
            >
              Open in All Courses
            </Link>

            <button
              type="button"
              onClick={() => removeBookmark(item.course_id)}
              disabled={removingId === item.course_id}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-60 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/40"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
