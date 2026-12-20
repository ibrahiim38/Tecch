import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, BookOpen, CheckCircle2, Lock, PlayCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { CourseModule } from "@/types/database";

export default async function CourseDetailPage({ params }: { params: Promise<{ courseSlug: string }> }) {
  const { courseSlug } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");
  const { data: course } = await supabase.from("courses").select("id,title,slug,description,level").eq("slug", courseSlug).eq("is_published", true).maybeSingle();
  if (!course) notFound();
  const { data: enrollment } = await supabase.from("enrollments").select("id,progress_percent,completed_modules_count").eq("student_id", user.id).eq("course_id", course.id).maybeSingle();
  const { data: modules } = await supabase.from("course_modules").select("id,course_id,module_number,title,description,is_locked_by_default,pass_score,max_attempts").eq("course_id", course.id).eq("is_published", true).order("module_number");
  const { data: progress } = await supabase.from("module_progress").select("module_id,is_unlocked,is_completed").eq("student_id", user.id).eq("course_id", course.id);
  const progressById = new Map((progress || []).map((p: any) => [p.module_id, p]));
  const moduleRows = (modules || []) as CourseModule[];
  const isEnrolled = Boolean(enrollment);
  return <div className="mx-auto max-w-5xl space-y-7 animate-fade-up">
    <Link href="/dashboard/courses" className="inline-flex items-center gap-2 text-sm font-semibold text-techroot-blue hover:underline"><ArrowLeft className="h-4 w-4"/> All courses</Link>
    <section className="rounded-3xl bg-gradient-to-br from-techroot-navy via-[#064b88] to-techroot-blue p-7 text-white sm:p-9">
      <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase">{course.level}</span>
      <h1 className="mt-4 max-w-3xl font-display text-3xl font-bold">{course.title}</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-blue-50">{course.description}</p>
      <div className="mt-6 flex flex-wrap items-center gap-4 text-xs text-blue-100"><span className="flex items-center gap-1.5"><BookOpen className="h-4 w-4"/> 4 modules</span><span>100% free</span>{enrollment && <span>{enrollment.progress_percent}% complete</span>}</div>
      {!isEnrolled && <form action="/dashboard/courses" className="mt-6"><p className="text-sm text-blue-50">Start this course from the All Courses page to unlock Module 1.</p><Link href="/dashboard/courses" className="mt-3 inline-flex rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-techroot-navy">Start course</Link></form>}
    </section>
    <section className="space-y-4"><div><h2 className="font-display text-xl font-bold text-techroot-navy dark:text-white">Course modules</h2><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Complete each module to unlock the next one.</p></div>
      <div className="space-y-3">{moduleRows.map((module) => { const state: any = progressById.get(module.id); const unlocked = module.module_number === 1 ? isEnrolled : Boolean(state?.is_unlocked); const completed = Boolean(state?.is_completed); return <article key={module.id} className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-white p-5 dark:bg-slate-900 ${completed ? "border-emerald-200 dark:border-emerald-900" : "border-slate-200 dark:border-slate-800"}`}><div className="flex min-w-0 items-start gap-3"><div className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${completed ? "bg-emerald-100 text-emerald-700" : unlocked ? "bg-techroot-pale-blue text-techroot-navy" : "bg-slate-100 text-slate-400 dark:bg-slate-800"}`}>{completed ? <CheckCircle2 className="h-5 w-5"/> : unlocked ? <PlayCircle className="h-5 w-5"/> : <Lock className="h-5 w-5"/>}</div><div><p className="text-[11px] font-bold uppercase tracking-wide text-techroot-blue">Module {module.module_number}</p><h3 className="mt-1 font-display font-bold text-techroot-navy dark:text-white">{module.title}</h3><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{module.description || "Learning materials and practice activities."}</p></div></div>{unlocked ? <Link href={`/dashboard/courses/${courseSlug}/modules/${module.module_number}`} className="rounded-xl bg-techroot-navy px-4 py-2.5 text-xs font-bold text-white hover:bg-techroot-blue">{completed ? "Review module" : "Open module"}</Link> : <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-500 dark:bg-slate-800"><Lock className="h-3.5 w-3.5"/> Locked</span>}</article>; })}</div>
    </section>
  </div>;
}
