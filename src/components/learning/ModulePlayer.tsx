"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  PlayCircle,
  Wrench,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { getYouTubeEmbedUrl } from "@/lib/youtube";
import type {
  CourseModule,
  Lesson,
  QuizAttempt,
  QuizQuestionResult,
  StudentQuiz,
} from "@/types/database";

interface ModulePlayerProps {
  courseSlug: string;
  courseTitle: string;
  moduleData: CourseModule;
  totalModules: number;
  lessons: Lesson[];
  initialCompletedLessonIds: string[];
  initialModuleCompleted: boolean;
  quiz: StudentQuiz | null;
  initialAttempts: QuizAttempt[];
}

interface SubmitQuizResponse {
  attempt_number: number;
  max_attempts: number;
  score_percent: number;
  pass_score: number;
  passed: boolean;
  results: QuizQuestionResult[];
  weak_areas: string[];
  module_completed: boolean;
}

export function ModulePlayer({
  courseSlug,
  courseTitle,
  moduleData,
  totalModules,
  lessons,
  initialCompletedLessonIds,
  initialModuleCompleted,
  quiz,
  initialAttempts,
}: ModulePlayerProps) {
  const router = useRouter();
  const [completedIds, setCompletedIds] = useState<string[]>(
    initialCompletedLessonIds
  );
  const [moduleCompleted, setModuleCompleted] = useState(
    initialModuleCompleted
  );
  const [busyLessonId, setBusyLessonId] = useState<string | null>(null);
  const [lessonError, setLessonError] = useState<string | null>(null);

  // Quiz state
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [attempts, setAttempts] = useState<QuizAttempt[]>(initialAttempts);
  const [submittingQuiz, setSubmittingQuiz] = useState(false);
  const [quizError, setQuizError] = useState<string | null>(null);
  const [latestResult, setLatestResult] = useState<SubmitQuizResponse | null>(
    null
  );

  const videos = lessons.filter((l) => l.lesson_type === "video");
  const writtenLessons = lessons.filter((l) => l.lesson_type === "written");
  const exercises = lessons.filter((l) => l.lesson_type === "exercise");

  const requiredLessons = lessons.filter((l) => l.is_required);
  const completedRequiredCount = requiredLessons.filter((l) =>
    completedIds.includes(l.id)
  ).length;

  const hasPassedQuiz = attempts.some((a) => a.passed);
  const attemptsUsed = attempts.length;
  const maxAttempts = quiz?.max_attempts ?? moduleData.max_attempts ?? 3;
  const canTakeQuiz =
    quiz !== null &&
    quiz.questions.length > 0 &&
    attemptsUsed < maxAttempts &&
    !hasPassedQuiz;

  async function handleCompleteLesson(lessonId: string) {
    if (completedIds.includes(lessonId)) return;
    setLessonError(null);
    setBusyLessonId(lessonId);

    try {
      const supabase = createClient();
      const { data, error } = await supabase.rpc(
        "complete_lesson_and_evaluate",
        { p_lesson_id: lessonId }
      );

      if (error) {
        setLessonError(error.message);
        return;
      }

      setCompletedIds((prev) => [...prev, lessonId]);
      if (data && typeof data === "object" && "module_completed" in data) {
        if ((data as { module_completed: boolean }).module_completed) {
          setModuleCompleted(true);
        }
      }
      router.refresh();
    } catch {
      setLessonError("Unable to save progress. Please try again.");
    } finally {
      setBusyLessonId(null);
    }
  }

  async function handleQuizSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!quiz) return;
    setQuizError(null);

    const unanswered = quiz.questions.some((q) => !answers[q.id]);
    if (unanswered) {
      setQuizError("Please answer all questions before submitting the quiz.");
      return;
    }

    setSubmittingQuiz(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.rpc("submit_quiz_attempt", {
        p_module_id: moduleData.id,
        p_answers: answers,
      });

      if (error) {
        setQuizError(error.message);
        return;
      }

      const result = data as SubmitQuizResponse;
      setLatestResult(result);
      setAttempts((prev) => [
        {
          id: `attempt-${result.attempt_number}`,
          attempt_number: result.attempt_number,
          score_percent: result.score_percent,
          passed: result.passed,
          results_json: result.results,
          weak_areas: result.weak_areas,
          created_at: new Date().toISOString(),
        },
        ...prev,
      ]);

      if (result.module_completed) {
        setModuleCompleted(true);
      }
      router.refresh();
    } catch {
      setQuizError("Unable to submit quiz right now. Please try again.");
    } finally {
      setSubmittingQuiz(false);
    }
  }

  const nextModuleNumber =
    moduleData.module_number < totalModules
      ? moduleData.module_number + 1
      : null;

  return (
    <div className="space-y-8">
      {/* Module Completion Banner */}
      {moduleCompleted && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"
        >
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600" />
            <div>
              <p className="font-display text-base font-bold">
                Module {moduleData.module_number} Completed!
              </p>
              <p className="text-xs opacity-90">
                {nextModuleNumber
                  ? `Module ${nextModuleNumber} is now unlocked for you.`
                  : "You have completed all modules in this course!"}
              </p>
            </div>
          </div>

          {nextModuleNumber && (
            <Link
              href={`/dashboard/courses/${courseSlug}/modules/${nextModuleNumber}`}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800"
            >
              Go to Module {nextModuleNumber}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      )}

      {/* Progress Summary Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
          <span>
            Required Activities: {completedRequiredCount} /{" "}
            {requiredLessons.length} completed
          </span>
          <span>
            Quiz Status:{" "}
            {quiz && quiz.questions.length > 0
              ? hasPassedQuiz
                ? "Passed (70%+)"
                : `Not passed (${attemptsUsed}/${maxAttempts} attempts)`
              : "No quiz configured yet"}
          </span>
        </div>
      </div>

      {lessonError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{lessonError}</span>
        </div>
      )}

      {/* Empty Module State (when Admin has not added content yet) */}
      {lessons.length === 0 && (!quiz || quiz.questions.length === 0) && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
          <BookOpen className="mx-auto h-9 w-9 text-techroot-blue" />
          <h2 className="mt-3 font-display text-lg font-bold text-techroot-navy dark:text-white">
            Learning Materials Coming Soon
          </h2>
          <p className="mx-auto mt-1.5 max-w-lg text-sm text-slate-600 dark:text-slate-400">
            No video tutorials, written lessons, practical exercises, or quiz
            questions have been published for{" "}
            <strong>
              {courseTitle} &mdash; Module {moduleData.module_number}
            </strong>{" "}
            yet. The Super Admin can add and publish real learning materials
            from the Admin Portal.
          </p>
        </div>
      )}

      {/* 1. Video Tutorials */}
      {videos.length > 0 && (
        <section className="space-y-4">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold text-techroot-navy dark:text-white">
            <PlayCircle className="h-5 w-5 text-techroot-blue" />
            Video Tutorials
          </h2>
          <div className="space-y-5">
            {videos.map((video) => {
              const embedUrl = getYouTubeEmbedUrl(video.youtube_url);
              const isDone = completedIds.includes(video.id);

              return (
                <div
                  key={video.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-lg font-bold text-techroot-navy dark:text-white">
                        {video.title}
                      </h3>
                      {video.video_source && (
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          Source: {video.video_source}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={isDone || busyLessonId === video.id}
                      onClick={() => handleCompleteLesson(video.id)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                        isDone
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                          : "bg-techroot-navy text-white hover:bg-techroot-blue disabled:opacity-60"
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      {isDone
                        ? "Completed"
                        : busyLessonId === video.id
                        ? "Saving..."
                        : "Mark as Completed"}
                    </button>
                  </div>

                  {embedUrl ? (
                    <div className="mt-4 aspect-video w-full overflow-hidden rounded-xl bg-slate-950">
                      <iframe
                        src={embedUrl}
                        title={video.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="h-full w-full border-0"
                      />
                    </div>
                  ) : (
                    <p className="mt-3 rounded-xl bg-slate-50 p-4 text-xs text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                      Video link unavailable or invalid YouTube URL.
                    </p>
                  )}

                  {video.content && (
                    <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {video.content}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 2. Written Lessons */}
      {writtenLessons.length > 0 && (
        <section className="space-y-4">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold text-techroot-navy dark:text-white">
            <FileText className="h-5 w-5 text-techroot-blue" />
            Written Lessons
          </h2>
          <div className="space-y-4">
            {writtenLessons.map((lesson) => {
              const isDone = completedIds.includes(lesson.id);
              return (
                <article
                  key={lesson.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <h3 className="font-display text-lg font-bold text-techroot-navy dark:text-white">
                      {lesson.title}
                    </h3>
                    <button
                      type="button"
                      disabled={isDone || busyLessonId === lesson.id}
                      onClick={() => handleCompleteLesson(lesson.id)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                        isDone
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                          : "bg-techroot-navy text-white hover:bg-techroot-blue disabled:opacity-60"
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      {isDone
                        ? "Completed"
                        : busyLessonId === lesson.id
                        ? "Saving..."
                        : "Mark as Completed"}
                    </button>
                  </div>
                  <div className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {lesson.content}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* 3. Practical Exercises */}
      {exercises.length > 0 && (
        <section className="space-y-4">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold text-techroot-navy dark:text-white">
            <Wrench className="h-5 w-5 text-techroot-cyan" />
            Practical Exercises
          </h2>
          <div className="space-y-4">
            {exercises.map((exercise) => {
              const isDone = completedIds.includes(exercise.id);
              return (
                <div
                  key={exercise.id}
                  className="rounded-2xl border border-techroot-light-blue/70 bg-techroot-pale-blue/25 p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <h3 className="font-display text-lg font-bold text-techroot-navy dark:text-white">
                      {exercise.title}
                    </h3>
                    <button
                      type="button"
                      disabled={isDone || busyLessonId === exercise.id}
                      onClick={() => handleCompleteLesson(exercise.id)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                        isDone
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                          : "bg-techroot-navy text-white hover:bg-techroot-blue disabled:opacity-60"
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      {isDone
                        ? "Exercise Completed"
                        : busyLessonId === exercise.id
                        ? "Saving..."
                        : "Mark Exercise Completed"}
                    </button>
                  </div>
                  <div className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {exercise.content}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 4. Short Quiz */}
      {quiz && quiz.questions.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
            <div>
              <h2 className="flex items-center gap-2 font-display text-xl font-bold text-techroot-navy dark:text-white">
                <ClipboardCheck className="h-5 w-5 text-techroot-blue" />
                {quiz.title}
              </h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Passing score: {quiz.pass_score}% &bull; Attempts used:{" "}
                {attemptsUsed} / {maxAttempts}
              </p>
            </div>
          </div>

          {latestResult && (
            <div
              className={`mt-5 rounded-xl border p-4 ${
                latestResult.passed
                  ? "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"
                  : "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
              }`}
            >
              <p className="font-display text-base font-bold">
                Score: {latestResult.score_percent}% &mdash;{" "}
                {latestResult.passed ? "Passed!" : "Not Passed Yet"}
              </p>
              {latestResult.weak_areas.length > 0 && (
                <p className="mt-1 text-xs">
                  <strong>Topics to practice:</strong>{" "}
                  {latestResult.weak_areas.join(", ")}
                </p>
              )}

              <div className="mt-4 space-y-2">
                {latestResult.results.map((r, idx) => (
                  <div
                    key={r.question_id}
                    className="rounded-lg bg-white/80 p-3 text-xs text-slate-800 dark:bg-slate-900/70 dark:text-slate-200"
                  >
                    <p className="font-semibold">
                      {idx + 1}. {r.question_text}
                    </p>
                    <p
                      className={`mt-1 ${
                        r.is_correct ? "text-emerald-700" : "text-red-600"
                      }`}
                    >
                      {r.is_correct ? "Correct" : "Incorrect"} &mdash; Correct
                      answer: <strong>{r.correct_option_text}</strong>
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {canTakeQuiz ? (
            <form onSubmit={handleQuizSubmit} className="mt-6 space-y-6">
              {quiz.questions.map((q, qIdx) => (
                <fieldset
                  key={q.id}
                  className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
                >
                  <legend className="px-1 font-display text-sm font-bold text-techroot-navy dark:text-white">
                    {qIdx + 1}. {q.question_text}
                  </legend>
                  <div className="mt-3 space-y-2">
                    {q.options.map((opt) => (
                      <label
                        key={opt.id}
                        className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        <input
                          type="radio"
                          name={`question-${q.id}`}
                          value={opt.id}
                          checked={answers[q.id] === opt.id}
                          onChange={() =>
                            setAnswers((prev) => ({
                              ...prev,
                              [q.id]: opt.id,
                            }))
                          }
                          className="h-4 w-4 text-techroot-blue"
                        />
                        <span>{opt.option_text}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              ))}

              {quizError && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700"
                >
                  {quizError}
                </div>
              )}

              <button
                type="submit"
                disabled={submittingQuiz}
                className="rounded-xl bg-techroot-navy px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-techroot-blue disabled:opacity-60"
              >
                {submittingQuiz ? "Grading Quiz..." : "Submit Quiz"}
              </button>
            </form>
          ) : (
            <div className="mt-5 rounded-xl bg-slate-50 p-4 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {hasPassedQuiz
                ? "You have already passed this module quiz."
                : `You have reached the maximum of ${maxAttempts} attempts for this quiz.`}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
