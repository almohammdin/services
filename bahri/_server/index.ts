// Supabase Edge entrypoint. No client-supplied role, payout, or actor ID is trusted.
import {createClient} from "npm:@supabase/supabase-js@2.57.4";
const site = "https://almohammdin.github.io";
const headers = {
  "Access-Control-Allow-Origin":site, "Access-Control-Allow-Headers":"authorization,apikey,content-type",
  "Access-Control-Allow-Methods":"POST,OPTIONS", "Cache-Control":"no-store", "Content-Type":"application/json",
  "Vary":"Origin", "X-Content-Type-Options":"nosniff"
};
const reply = (body:unknown,status=200) => new Response(JSON.stringify(body),{status,headers});
const url=Deno.env.get("SUPABASE_URL")!;
const adminKey=JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS")||"{}").default||Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
const pubKey=JSON.parse(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS")||"{}").default||Deno.env.get("SUPABASE_ANON_KEY");
const options={auth:{autoRefreshToken:false,persistSession:false,detectSessionInUrl:false}};
const service=createClient(url,adminKey,options);
const hex=(v:Uint8Array)=>Array.from(v,b=>b.toString(16).padStart(2,"0")).join("");
const digest=async (code:string)=>hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(code))));
const emailOf=(value:unknown)=>typeof value==="string"?value.trim().toLowerCase():"";
const validEmail=(v:string)=>v.length<=254 && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v);
const allowed=new Set(["invalid_invite","duplicate_email","invalid_period","forbidden","locked","year_locked","invalid_operation","conflict","invalid_rules","invalid_weights","invalid_results","incomplete","months_incomplete","invalid_request","existing_account","activation_failed"]);
async function rpc(name:string,args:Record<string,unknown>){
  const {data,error}=await service.rpc("bahri_"+name,args);
  if(error)throw new Error(error.message);
  return data;
}
Deno.serve(async (req:Request)=>{
  if(req.headers.get("origin") && req.headers.get("origin")!==site)return reply({error:"forbidden"},403);
  if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
  if(req.method!=="POST"||!req.headers.get("content-type")?.startsWith("application/json"))return reply({error:"invalid_request"},400);
  try{
    if(Number(req.headers.get("content-length"))>260000)return reply({error:"invalid_request"},413);
    const raw=await req.text();
    if(raw.length>200000)return reply({error:"invalid_request"},413);
    let b;
    try{b=JSON.parse(raw)}catch{return reply({error:"invalid_request"},400)}
    if(!b||typeof b!=="object"||Array.isArray(b))return reply({error:"invalid_request"},400);
    if(b.action==="activate"){
      const email=emailOf(b.email);
      if(!validEmail(email)||typeof b.code!=="string"||!/^[a-f0-9]{64}$/.test(b.code)||
        typeof b.password!=="string"||b.password.length<12||new TextEncoder().encode(b.password).length>72)
        return reply({error:"invalid_invite"},400);
      const args={p_email:email,p_digest:await digest(b.code)};
      if(await rpc("invitation",args)!==true)return reply({error:"invalid_invite"},403);
      // The invite is delivered privately to the specified person. Never reset a pre-existing account.
      const {data,error}=await service.auth.admin.createUser({email,password:b.password,email_confirm:true});
      let user=data?.user;
      if(error){
        if(!["email_exists","user_already_exists"].includes(error.code||"") && error.status!==422)
          return reply({error:"activation_failed"},400);
        const existing=createClient(url,pubKey,options);
        const prior=await existing.auth.signInWithPassword({email,password:b.password});
        if(prior.error||!prior.data.user?.email_confirmed_at)return reply({error:"existing_account"},409);
        user=prior.data.user;
        await existing.auth.signOut({scope:"others"});
        await existing.auth.signOut({scope:"local"});
      }
      if(!user||emailOf(user.email)!==email)return reply({error:"activation_failed"},400);
      await rpc("accept",{...args,p_uid:user.id});
      return reply({activated:true});
    }
    const auth=req.headers.get("authorization")||"";
    if(!/^Bearer [^\s]+$/i.test(auth))return reply({error:"session"},401);
    const {data:actor,error}=await service.auth.getUser(auth.slice(7));
    if(error||!actor?.user?.email_confirmed_at)return reply({error:"session"},401);
    const p_actor=actor.user.id;
    const profile=await rpc("profile",{p_actor});
    if(!profile?.email||profile.email!==emailOf(actor.user.email))return reply({error:"forbidden"},403);
    if(b.action==="snapshot"){
      const snap=profile.canRead?await rpc("snapshot",{p_actor}):{records:{},history:[]};
      return reply({...profile,...snap});
    }
    if(b.action==="save"){
      if(!Number.isSafeInteger(b.version)||b.version<0||typeof b.period!=="string"||typeof b.op!=="string")return reply({error:"invalid_request"},400);
      return reply({record:await rpc("save",{p_actor,p_period:b.period,p_op:b.op,p_version:b.version,p_body:b.body??{}})});
    }
    if(b.action==="invite"||b.action==="remove"||b.action==="access"){
      const inviting=b.action==="invite";
      const email=inviting?emailOf(b.email):null;
      if(inviting&&(!email||!validEmail(email)))return reply({error:"invalid_invite"},400);
      const code=inviting?hex(crypto.getRandomValues(new Uint8Array(32))):null;
      await rpc("membership",{p_actor,p_op:b.action,p_target:b.action==="remove"?"manager":b.action==="access"?"host":b.role,
       p_email:email,p_digest:code?await digest(code):null,p_allow:typeof b.allow==="boolean"?b.allow:null});
      return reply({ok:true,code,profile:await rpc("profile",{p_actor})});
    }
    return reply({error:"invalid_request"},400);
  }catch(e){
    const msg=e instanceof Error?e.message:"";
    return reply({error:allowed.has(msg)?msg:"service"},msg==="forbidden"?403:msg==="conflict"?409:allowed.has(msg)?400:503);
  }
});
