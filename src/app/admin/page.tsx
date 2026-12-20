import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { AdminPortal } from "@/components/admin/AdminPortal";
import { TechRootLogo } from "@/components/TechRootLogo";
import { SignOutButton } from "@/components/SignOutButton";
export default async function AdminPortalPage(){
 if(!isSupabaseConfigured()) redirect("/admin/login");
 const supabase=await createClient(); const {data:{user}}=await supabase.auth.getUser(); if(!user)redirect("/admin/login");
 const {data:profile}=await supabase.from("profiles").select("role,is_active").eq("id",user.id).single(); if(profile?.role!=="super_admin"||!profile.is_active)redirect("/dashboard");
 const [courseResult,moduleResult,lessonResult,quizResult,studentResult,enrollmentResult,supportResult,logResult]=await Promise.all([
  supabase.from("courses").select("id,title,slug,description,level,is_published").order("order_index"),
  supabase.from("course_modules").select("id,course_id,module_number,title").order("module_number"),
  supabase.from("lessons").select("id,module_id,title,lesson_type,is_published").order("order_index"),
  supabase.from("quizzes").select("id,module_id,title,pass_score,max_attempts,is_published"),
  supabase.from("profiles").select("id,first_name,last_name,email,is_active,created_at").eq("role","student").order("created_at",{ascending:false}),
  supabase.from("enrollments").select("student_id,progress_percent,completed_modules_count,courses(title)"),
  supabase.from("support_requests").select("id,name,email,subject,description,status,admin_response,created_at").order("created_at",{ascending:false}),
  supabase.from("chatbot_logs").select("id,question,answer,created_at,student_id,profiles(first_name,last_name,email)").order("created_at",{ascending:false}).limit(100)
 ]);
 return <><div className="border-b border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900"><div className="mx-auto flex max-w-7xl items-center justify-between"><TechRootLogo size="sm" showText/><SignOutButton/></div></div><AdminPortal initialCourses={(courseResult.data||[]) as any} initialModules={(moduleResult.data||[]) as any} initialLessons={(lessonResult.data||[]) as any} initialQuizzes={(quizResult.data||[]) as any} students={(studentResult.data||[]) as any} enrollments={(enrollmentResult.data||[]) as any} supportRequests={(supportResult.data||[]) as any} chatLogs={(logResult.data||[]) as any}/></>;
}
