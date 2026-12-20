import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
export async function POST(request:Request){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)return NextResponse.json({error:"Authentication required."},{status:401});
 const {data:profile}=await supabase.from("profiles").select("role,is_active").eq("id",user.id).single();if(profile?.role!=="super_admin"||!profile.is_active)return NextResponse.json({error:"Super Admin access required."},{status:403});
 const key=process.env.RESEND_API_KEY;const from=process.env.EMAIL_FROM;if(!key||!from)return NextResponse.json({error:"Email delivery is not configured. Add RESEND_API_KEY and EMAIL_FROM to the server environment."},{status:503});
 let body:{subject?:string;text?:string;recipientIds?:string[];all?:boolean};try{body=await request.json();}catch{return NextResponse.json({error:"Invalid request."},{status:400});}
 const subject=String(body.subject||"").trim().slice(0,180);const text=String(body.text||"").trim().slice(0,10000);if(!subject||!text)return NextResponse.json({error:"Subject and message are required."},{status:400});
 let query=supabase.from("profiles").select("id,email,first_name").eq("role","student").eq("is_active",true);if(!body.all){const ids=Array.isArray(body.recipientIds)?body.recipientIds.filter(x=>typeof x==="string").slice(0,200):[];if(!ids.length)return NextResponse.json({error:"Choose at least one student or select all students."},{status:400});query=query.in("id",ids);}
 const {data:recipients,error}=await query;if(error)return NextResponse.json({error:error.message},{status:400});if(!recipients?.length)return NextResponse.json({error:"No active recipients found."},{status:404});
 const results=await Promise.allSettled(recipients.map(async recipient=>{const response=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:`Bearer ${key}`,"Content-Type":"application/json"},body:JSON.stringify({from,to:[recipient.email],subject,text:`Hello ${recipient.first_name||"Student"},\n\n${text}\n\nTechRoot Support`})});if(!response.ok)throw new Error(`Email failed for ${recipient.email}: ${response.status}`);}));
 const sent=results.filter(r=>r.status==="fulfilled").length;const failed=results.length-sent;return NextResponse.json({sent,failed,total:recipients.length});
}
