"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bookmark,
  BookOpen,
  Check,
  Search,
  Sparkles,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Course, CourseLevel } from "@/types/database";

interface CoursesExplorerProps {
  studentId: string;
  courses: Course[];
  initialBookmarkedIds: string[];
  initialEnrolledIds: string[];
  initialQuery?: string;
}

const LEVEL_FILTERS: Array<{ value: "all" | CourseLevel; label: string }> = [
  { value: "all", label: "All Levels" },
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
];

export function CoursesExplorer({
  studentId,
  courses,
  initialBookmarkedIds,
  initialEnrolledIds,
  initialQuery = "",
}: CoursesExplorerProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [level, setLevel] = useState<"all" | CourseLevel>("all");
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(
    initialBookmarkedIds
  );
  const [enrolledIds, setEnrolledIds] = useState<string[]>(initialEnrolledIds);
  const [busyCourseId, setBusyCourseId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const filteredCourses = useMemo(() => {
    const q = query.trim().toLowerCase();
    return courses.filter((c) => {
      const matchesLevel = level === "all" || c.level === level;
      const matchesQuery =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q);
      return matchesLevel && matchesQuery;
    });
  }, [courses, level, query]);

  async function toggleBookmark(course: Course) {
    setFeedback(null);
    setBusyCourseId(course.id);
    const isBookmarked = bookmarkedIds.includes(course.id);

    try {
      const supabase = createClient();
      if (isBookmarked) {
        const { error } = await supabase
          .from("bookmarks")
          .delete()
          .eq("student_id", studentId)
          .eq("course_id", course.id);
        if (error) throw error;
        setBookmarkedIds((prev) => prev.filter((id) => id !== course.id));
        setFeedback(`Removed "${course.title}" from Bookmarks.`);
      } else {
        const { error } = await supabase.from("bookmarks").insert({
          student_id: studentId,
          course_id: course.id,
        });
        if (error) throw error;
        setBookmarkedIds((prev) => [...prev, course.id]);
        setFeedback(`Saved "${course.title}" to Bookmarks.`);
      }
      router.refresh();
    } catch {
      setFeedback("Unable to update bookmark right now. Please try again.");
    } finally {
      setBusyCourseId(null);
    }
  }

  async function handleStartCourse(course: Course) {
    setFeedback(null);
    setBusyCourseId(course.id);

    try {
      const supabase = createClient();
      const { error: enrollError } = await supabase.rpc("enroll_in_course", {
        p_course_id: course.id,
      });
      if (enrollError) throw enrollError;
      if (!enrolledIds.includes(course.id)) {
        await supabase.from("student_activity").insert({
          student_id: studentId,
          action: "Started course",
          course_title: course.title,
        });
        setEnrolledIds((prev) => [...prev, course.id]);
      }
      router.push(`/dashboard/courses/${course.slug}`);
      router.refresh();
    } catch {
      setFeedback("Unable to start course right now. Please try again.");
    } finally {
      setBusyCourseId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Search & Category Filter */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search courses by title or topic..."
            aria-label="Search all courses"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-techroot-blue focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
        </div>

        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Course levels">
          {LEVEL_FILTERS.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setLevel(item.value)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                level === item.value
                  ? "bg-techroot-navy text-white dark:bg-techroot-blue"
                  : "bg-slate-100 text-slate-700 hover:bg-techroot-pale-blue/60 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          className="rounded-xl border border-techroot-light-blue bg-techroot-pale-blue/50 px-4 py-3 text-xs font-medium text-techroot-navy dark:border-techroot-blue/40 dark:bg-techroot-blue/15 dark:text-techroot-pale-blue"
        >
          {feedback}
        </div>
      )}

      {/* Course Grid */}
      {filteredCourses.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
          <BookOpen className="h-8 w-8 text-slate-400" />
          <p className="mt-3 font-display text-base font-bold text-techroot-navy dark:text-white">
            No matching courses found
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Try clearing your search or selecting &ldquo;All Levels&rdquo;.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredCourses.map((course) => {
            const isBookmarked = bookmarkedIds.includes(course.id);
            const isEnrolled = enrolledIds.includes(course.id);
            const isBusy = busyCourseId === course.id;

            return (
              <article
                key={course.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:border-techroot-blue/60 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-block rounded-md bg-techroot-pale-blue px-2.5 py-1 text-[11px] font-bold uppercase text-techroot-navy dark:bg-techroot-navy dark:text-techroot-pale-blue">
                      {course.level}
                    </span>

                    <button
                      type="button"
                      onClick={() => toggleBookmark(course)}
                      disabled={isBusy}
                      aria-label={
                        isBookmarked
                          ? `Remove ${course.title} from bookmarks`
                          : `Bookmark ${course.title}`
                      }
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                        isBookmarked
                          ? "bg-techroot-pale-blue text-techroot-navy dark:bg-techroot-blue/25 dark:text-techroot-pale-blue"
                          : "text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                      }`}
                    >
                      <Bookmark
                        className={`h-3.5 w-3.5 ${
                          isBookmarked ? "fill-current" : ""
                        }`}
                      />
                      {isBookmarked ? "Saved" : "Save"}
                    </button>
                  </div>

                  <h2 className="mt-4 font-display text-lg font-bold text-techroot-navy dark:text-white">
                    {course.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {course.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    <Sparkles className="h-3.5 w-3.5" />
                    Free
                  </span>

                  <button
                    type="button"
                    onClick={() => handleStartCourse(course)}
                    disabled={isBusy}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors disabled:opacity-60 ${
                      isEnrolled
                        ? "border border-techroot-blue bg-techroot-pale-blue/40 text-techroot-navy hover:bg-techroot-pale-blue dark:border-techroot-cyan/40 dark:bg-techroot-blue/20 dark:text-white"
                        : "bg-techroot-navy text-white hover:bg-techroot-blue"
                    }`}
                  >
                    {isEnrolled ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        In My Learning
                      </>
                    ) : (
                      "Start Course"
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
