"use client";
import { useEffect, useRef } from "react";
declare global { interface Window { turnstile?: { render: (element: HTMLElement, options: { sitekey: string; callback: (token: string) => void; "expired-callback"?: () => void; "error-callback"?: () => void; theme?: "light" | "dark" }) => string; remove?: (id: string) => void } } }
export function TurnstileWidget({siteKey,onToken}:{siteKey:string;onToken:(token:string)=>void}) {
 const container=useRef<HTMLDivElement>(null), callback=useRef(onToken);
 callback.current=onToken;
 useEffect(()=>{let widget:string|undefined,cancelled=false;const render=()=>{if(cancelled||!container.current||!window.turnstile)return;container.current.innerHTML="";widget=window.turnstile.render(container.current,{sitekey:siteKey,theme:"light",callback:(t)=>callback.current(t),"expired-callback":()=>callback.current(""),"error-callback":()=>callback.current("")})};if(window.turnstile)render();else{let script=document.querySelector<HTMLScriptElement>('script[data-asas-turnstile="true"]');if(!script){script=document.createElement("script");script.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";script.async=true;script.defer=true;script.dataset.asasTurnstile="true";script.nonce=document.querySelector<HTMLScriptElement>("script[nonce]")?.nonce??"";document.head.appendChild(script)}script.addEventListener("load",render,{once:true})}return()=>{cancelled=true;if(widget)window.turnstile?.remove?.(widget)}},[siteKey]);
 return <div ref={container} aria-label="Human verification"/>;
}
