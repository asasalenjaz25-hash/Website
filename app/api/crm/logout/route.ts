import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
export const runtime="nodejs";
export async function POST(request:Request){if(request.headers.get("origin")!==new URL(request.url).origin)return NextResponse.json({error:"invalid request origin"},{status:403});try{const supabase=await createSupabaseServerClient();await supabase.auth.signOut({scope:"local"});return NextResponse.json({ok:true},{headers:{"Cache-Control":"no-store"}})}catch{return NextResponse.json({error:"Could not end the session"},{status:503})}}
