import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const overlay=document.querySelector("#auth-overlay"),status=document.querySelector("#auth-status"),form=document.querySelector("#auth-form");
let supabase,user; const day=()=>new Date().toLocaleDateString("en-CA",{timeZone:"Asia/Kolkata"}); const say=x=>status.textContent=x;
async function sync(){if(!user||!supabase||!window.FORGE)return;await supabase.from("daily_snapshots").upsert({user_id:user.id,log_date:day(),payload:window.FORGE.getState(),updated_at:new Date().toISOString()},{onConflict:"user_id,log_date"});}
async function load(){const {data}=await supabase.from("daily_snapshots").select("payload").eq("user_id",user.id).eq("log_date",day()).maybeSingle();if(data?.payload)window.FORGE.hydrate(data.payload);}
async function coachReview(){
  const button=document.querySelector("#coach-review");
  if(!user||!supabase){say("Sign in first — the coach needs your saved training history.");return;}
  button.disabled=true;const original=button.textContent;button.textContent="Reviewing…";
  try{
    await sync();
    const {data:{session}}=await supabase.auth.getSession();
    const response=await fetch("/.netlify/functions/coach",{method:"POST",headers:{authorization:`Bearer ${session?.access_token||""}`}});
    const body=await response.json().catch(()=>({}));
    if(!response.ok)throw new Error(body.error||"Coach review could not run.");
    window.FORGE?.showCoachPlan({...body.plan,generatedAt:new Date().toLocaleString("en-IN",{timeZone:"Asia/Kolkata",dateStyle:"medium",timeStyle:"short"})});
    button.textContent="AI reviewed ✓";
    setTimeout(()=>button.textContent=original,3500);
  }catch(error){say(error.message||"Coach review could not run.");button.textContent=original;}
  finally{button.disabled=false;}
}
async function boot(){try{const cfg=await fetch("/.netlify/functions/config").then(r=>r.ok?r.json():null);if(!cfg?.configured){overlay?.remove();return;}supabase=createClient(cfg.supabaseUrl,cfg.supabaseAnonKey);const {data}=await supabase.auth.getSession();user=data.session?.user;if(user){overlay?.remove();await load();await sync();}supabase.auth.onAuthStateChange(async(_,s)=>{user=s?.user;if(user){overlay?.remove();await load();await sync();}});window.addEventListener("forge:state-changed",sync);}catch{overlay?.remove();}}
form?.addEventListener("submit",async e=>{e.preventDefault();const signup=form.dataset.mode==="signup";const r=signup?await supabase.auth.signUp({email:form.email.value,password:form.password.value}):await supabase.auth.signInWithPassword({email:form.email.value,password:form.password.value});say(r.error?r.error.message:signup?"Account created. Check email if confirmation is enabled.":"Signed in.");});
document.querySelector("#auth-mode")?.addEventListener("click",()=>{form.dataset.mode=form.dataset.mode==="signup"?"signin":"signup";document.querySelector("#auth-submit").textContent=form.dataset.mode==="signup"?"Create account":"Sign in";});
document.querySelector("#coach-review")?.addEventListener("click",coachReview);
boot();
