import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
export async function POST(request:Request){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)return NextResponse.json({error:"Authentication required."},{status:401});
 const {data:profile}=await supabase.from("profiles").select("role,is_active").eq("id",user.id).single();if(profile?.role!=="super_admin"||!profile.is_active)return NextResponse.json({error:"Super Admin access required."},{status:403});
 let body:{requestId?:string;response?:string};try{body=await request.json();}catch{return NextResponse.json({error:"Invalid request."},{status:400});}
 const requestId=String(body.requestId||"");const responseText=String(body.response||"").trim().slice(0,10000);if(!requestId||!responseText)return NextResponse.json({error:"A request and response are required."},{status:400});
 const {data:ticket,error}=await supabase.from("support_requests").select("id,name,email,subject").eq("id",requestId).single();if(error||!ticket)return NextResponse.json({error:"Support request not found."},{status:404});
 const {error:updateError}=await supabase.from("support_requests").update({admin_response:responseText,status:"resolved",responded_at:new Date().toISOString()}).eq("id",requestId);if(updateError)return NextResponse.json({error:updateError.message},{status:400});
 const key=process.env.RESEND_API_KEY;const from=process.env.EMAIL_FROM;let emailSent=false;
 if(key&&from){const mail=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:`Bearer ${key}`,"Content-Type":"application/json"},body:JSON.stringify({from,to:[ticket.email],subject:`TechRoot Support: ${ticket.subject}`,text:`Hello ${ticket.name},\n\n${responseText}\n\nTechRoot Support`})});emailSent=mail.ok;}
 return NextResponse.json({saved:true,emailSent,emailConfigured:Boolean(key&&from)});
}
