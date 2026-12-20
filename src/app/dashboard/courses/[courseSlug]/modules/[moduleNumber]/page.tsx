import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Lock } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { ModulePlayer } from "@/components/learning/ModulePlayer";
import type { CourseModule, Lesson, QuizAttempt, StudentQuiz } from "@/types/database";

export default async function ModulePage({ params }: { params: Promise<{ courseSlug: string; moduleNumber: string }> }) {
  const { courseSlug, moduleNumber: rawNumber } = await params;
  const moduleNumber = Number(rawNumber);
  if (!Number.isInteger(moduleNumber) || moduleNumber < 1 || moduleNumber > 4) notFound();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");
  const { data: course } = await supabase.from("courses").select("id,title,slug").eq("slug", courseSlug).eq("is_published", true).maybeSingle();
  if (!course) notFound();
  const { data: enrollment } = await supabase.from("enrollments").select("id").eq("student_id", user.id).eq("course_id", course.id).maybeSingle();
  if (!enrollment) redirect(`/dashboard/courses/${courseSlug}`);
  const { data: moduleData } = await supabase.from("course_modules").select("id,course_id,module_number,title,description,is_locked_by_default,pass_score,max_attempts").eq("course_id", course.id).eq("module_number", moduleNumber).eq("is_published", true).maybeSingle();
  if (!moduleData) notFound();
  const { data: moduleProgress } = await supabase.from("module_progress").select("is_unlocked,is_completed").eq("student_id", user.id).eq("module_id", moduleData.id).maybeSingle();
  const unlocked = moduleNumber === 1 || Boolean(moduleProgress?.is_unlocked);
  if (!unlocked) return <div className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900"><Lock className="mx-auto h-10 w-10 text-slate-400"/><h1 className="mt-4 font-display text-2xl font-bold text-techroot-navy dark:text-white">This module is locked</h1><p className="mt-2 text-sm text-slate-500">Complete the previous module to unlock this one.</p><Link href={`/dashboard/courses/${courseSlug}`} className="mt-5 inline-flex rounded-xl bg-techroot-navy px-4 py-2.5 text-sm font-semibold text-white">Back to course</Link></div>;
  const { data: lessons } = await supabase.from("lessons").select("id,module_id,title,lesson_type,youtube_url,video_source,content,order_index,is_required,is_published").eq("module_id", moduleData.id).eq("is_published", true).order("order_index");
  const { data: quizData } = await supabase.from("quizzes").select("id,title,description,pass_score,max_attempts").eq("module_id", moduleData.id).eq("is_published", true).maybeSingle();
  let quiz: StudentQuiz | null = null;
  if (quizData) {
    const { data: questions } = await supabase.from("quiz_questions").select("id,question_text,topic_area,order_index").eq("quiz_id", quizData.id).order("order_index");
    const questionIds = (questions || []).map((q: any) => q.id);
    const { data: options } = questionIds.length ? await supabase.from("quiz_options").select("id,question_id,option_text,order_index").in("question_id", questionIds).order("order_index") : { data: [] };
    quiz = { ...quizData, questions: (questions || []).map((q: any) => ({ ...q, options: (options || []).filter((o: any) => o.question_id === q.id) })) } as StudentQuiz;
  }
  const lessonIds = (lessons || []).map((l: any) => l.id);
  const { data: completed } = lessonIds.length ? await supabase.from("lesson_progress").select("lesson_id").eq("student_id", user.id).in("lesson_id", lessonIds) : { data: [] };
  const { data: attempts } = await supabase.from("quiz_attempts").select("id,attempt_number,score_percent,passed,results_json,weak_areas,created_at").eq("student_id", user.id).eq("module_id", moduleData.id).order("attempt_number", { ascending: false });
  return <div className="mx-auto max-w-5xl space-y-6 animate-fade-up"><Link href={`/dashboard/courses/${courseSlug}`} className="inline-flex items-center gap-2 text-sm font-semibold text-techroot-blue hover:underline"><ArrowLeft className="h-4 w-4"/> {course.title}</Link><div><p className="text-xs font-bold uppercase tracking-wide text-techroot-blue">{course.title}</p><h1 className="mt-1 font-display text-2xl font-bold text-techroot-navy dark:text-white">Module {moduleNumber}: {moduleData.title}</h1><p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{moduleData.description}</p></div><ModulePlayer courseSlug={courseSlug} courseTitle={course.title} moduleData={moduleData as CourseModule} totalModules={4} lessons={(lessons || []) as Lesson[]} initialCompletedLessonIds={(completed || []).map((r: any) => r.lesson_id)} initialModuleCompleted={Boolean(moduleProgress?.is_completed)} quiz={quiz} initialAttempts={(attempts || []) as QuizAttempt[]}/></div>;
}
