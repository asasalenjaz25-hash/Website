import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CrmLoginForm } from "@/components/crm/CrmLoginForm";
import { crmAuthConfigured, getCrmSession } from "@/lib/crm-auth";
export const metadata: Metadata={title:"Staff sign in",robots:{index:false,follow:false}};
export default async function LoginPage(){if(await getCrmSession())redirect("/crm");return <CrmLoginForm configured={crmAuthConfigured()}/>}
