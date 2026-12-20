import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import type { StudentNotification, StudentProfile } from "@/types/database";

export default async function StudentDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!isSupabaseConfigured()) {
    redirect("/auth/login");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const { data: profileData } = await supabase
    .from("profiles")
    .select(
      "id, first_name, last_name, email, role, theme_preference, tour_completed, is_active, created_at"
    )
    .eq("id", user.id)
    .single();

  if (!profileData || !profileData.is_active) {
    redirect("/auth/login");
  }

  const { data: notificationsData } = await supabase
    .from("notifications")
    .select("id, student_id, title, message, is_read, created_at")
    .eq("student_id", user.id)
    .order("created_at", { ascending: false })
    .limit(10);

  return (
    <DashboardShell
      profile={profileData as StudentProfile}
      initialNotifications={(notificationsData as StudentNotification[]) || []}
    >
      {children}
    </DashboardShell>
  );
}
