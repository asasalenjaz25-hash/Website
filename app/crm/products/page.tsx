import { redirect } from "next/navigation";
import { CrmShell, CrmUnavailable } from "@/components/crm/CrmShell";
import { ProductsManager } from "@/components/crm/ProductsManager";
import { getCrmSession, canReadProducts, canManageProducts, mfaSatisfied } from "@/lib/crm-auth";
import { getCrmDb } from "@/lib/crm-db";
export const metadata={title:"Materials catalogue",robots:{index:false,follow:false}};
export default async function CrmProducts(){const session=await getCrmSession();if(!session)redirect("/crm/login");if(!mfaSatisfied(session))redirect("/crm/security");if(!canReadProducts(session.role))redirect("/crm?denied=1");const db=getCrmDb();if(!db)return <CrmShell email={session.email} role={session.role} title="Products" subtitle="CATALOGUE MANAGEMENT"><CrmUnavailable/></CrmShell>;try{const rows=await db.query(`SELECT id,sku,name,category,unit,description,price_fils,stock_quantity,is_published,is_archived FROM crm_products ORDER BY updated_at DESC LIMIT 500`);return <CrmShell email={session.email} role={session.role} title="Products" subtitle="CATALOGUE MANAGEMENT"><ProductsManager initial={rows as never[]} canEdit={canManageProducts(session.role)}/></CrmShell>}catch{return <CrmShell email={session.email} role={session.role} title="Products" subtitle="CATALOGUE MANAGEMENT"><CrmUnavailable/></CrmShell>}}
