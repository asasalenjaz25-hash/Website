import type {Metadata}from"next";import{ResetPasswordForm}from"@/components/crm/ResetPasswordForm";
export const metadata:Metadata={title:"Reset password",robots:{index:false,follow:false}};
export default function ResetPage(){return <ResetPasswordForm/>}
