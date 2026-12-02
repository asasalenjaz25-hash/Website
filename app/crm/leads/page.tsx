import { redirect } from "next/navigation";
import { CrmShell, CrmUnavailable } from "@/components/crm/CrmShell";
import { LeadsManager } from "@/components/crm/LeadsManager";
import { getCrmSession, canReadLeads, canManageLeads, mfaSatisfied } from "@/lib/crm-auth";
import { getCrmDb } from "@/lib/crm-db";
export const metadata={title:"Project enquiries",robots:{index:false,follow:false}};
export default async function CrmLeads(){const session=await getCrmSession();if(!session)redirect("/crm/login");if(!mfaSatisfied(session))redirect("/crm/security");if(!canReadLeads(session.role))redirect("/crm?denied=1");const db=getCrmDb();if(!db)return <CrmShell email={session.email} role={session.role} title="Enquiries" subtitle="LEAD MANAGEMENT"><CrmUnavailable/></CrmShell>;try{const rows=await db.query(`SELECT id,name,phone,email,service_slug,location,message,status,created_at FROM crm_leads ORDER BY created_at DESC LIMIT 500`);return <CrmShell email={session.email} role={session.role} title="Enquiries" subtitle="LEAD MANAGEMENT"><LeadsManager initial={rows as never[]} canEdit={canManageLeads(session.role)}/></CrmShell>}catch{return <CrmShell email={session.email} role={session.role} title="Enquiries" subtitle="LEAD MANAGEMENT"><CrmUnavailable/></CrmShell>}}
