import { createClient } from "@/lib/supabase/server";
import { ProfileForm } from "@/components/dashboard/ProfileForm";
import type { StudentProfile } from "@/types/database";

export default async function MyProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select(
      "id, first_name, last_name, email, role, theme_preference, tour_completed, is_active, created_at"
    )
    .eq("id", user!.id)
    .single();

  return (
    <div className="mx-auto max-w-6xl space-y-6 animate-fade-up">
      <div>
        <h1 className="font-display text-2xl font-bold text-techroot-navy dark:text-white">
          My Profile
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          View and update your personal information.
        </p>
      </div>

      {profile && <ProfileForm profile={profile as StudentProfile} />}
    </div>
  );
}
