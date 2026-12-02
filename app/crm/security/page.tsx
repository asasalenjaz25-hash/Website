import{redirect}from"next/navigation";import{CrmShell}from"@/components/crm/CrmShell";import{MfaSetup}from"@/components/crm/MfaSetup";import{getCrmSession,requiresMfa}from"@/lib/crm-auth";
export const metadata={title:"Account security",robots:{index:false,follow:false}};
export default async function CrmSecurity(){const session=await getCrmSession();if(!session)redirect("/crm/login");if(!requiresMfa(session.role))redirect("/crm");return <CrmShell email={session.email} role={session.role} title="Account security" subtitle="MULTI-FACTOR AUTHENTICATION"><MfaSetup/></CrmShell>}
