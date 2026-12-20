import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { HelpSupportCenter } from "@/components/support/HelpSupportCenter";
export default async function HelpAndSupportPage() {
 const supabase=await createClient(); const {data:{user}}=await supabase.auth.getUser(); if(!user) redirect("/auth/login");
 const {data:profile}=await supabase.from("profiles").select("first_name,last_name,email").eq("id",user.id).single();
 return <HelpSupportCenter studentId={user.id} studentName={`${profile?.first_name||""} ${profile?.last_name||""}`.trim()} email={profile?.email||user.email||""}/>;
}
