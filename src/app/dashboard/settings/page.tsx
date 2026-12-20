import { createClient } from "@/lib/supabase/server";
import { SettingsPanel } from "@/components/dashboard/SettingsPanel";

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("theme_preference")
    .eq("id", user!.id)
    .single();

  return (
    <div className="mx-auto max-w-6xl space-y-6 animate-fade-up">
      <div>
        <h1 className="font-display text-2xl font-bold text-techroot-navy dark:text-white">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Customize your TechRoot experience and account preferences.
        </p>
      </div>

      <SettingsPanel
        studentId={user!.id}
        initialTheme={
          (profile?.theme_preference as "light" | "dark") || "light"
        }
      />
    </div>
  );
}
