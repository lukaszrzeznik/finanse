import {walidujZapytanie} from '../../../shared/inteligencja/walidujZapytanie.ts';
import {wywolajGemini} from '../../../shared/inteligencja/wywolajGemini.ts';

Deno.serve(async(req:Request)=>{
 const allowed=(Deno.env.get('APP_ORIGINS')??'https://finanse-lukasz.vercel.app').split(',');const origin=req.headers.get('origin');
 const cors:Record<string,string>={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','Vary':'Origin'};
 if(origin&&allowed.includes(origin)){cors['Access-Control-Allow-Origin']=origin;cors['Access-Control-Allow-Headers']='authorization, apikey, content-type, x-client-info';cors['Access-Control-Allow-Methods']='POST, OPTIONS';}
 const json=(s:number,x:object)=>new Response(JSON.stringify(x),{status:s,headers:cors});
 if(origin&&!allowed.includes(origin))return json(403,{blad:'Brak dostępu.'});
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors});if(req.method!=='POST')return json(405,{blad:'Nieobsługiwana metoda.'});
 const url=Deno.env.get('SUPABASE_URL'),anon=Deno.env.get('SUPABASE_ANON_KEY'),key=Deno.env.get('GEMINI_API_KEY');if(!url||!anon||!key)return json(503,{blad:'AI nieskonfigurowane na serwerze.'});
 const jwt=req.headers.get('authorization')??'';if(!jwt.startsWith('Bearer '))return json(401,{blad:'Zaloguj się.'});
 try{
  const headers={apikey:anon,Authorization:jwt,'Content-Type':'application/json'};
  const auth=await fetch(`${url}/auth/v1/user`,{headers,signal:AbortSignal.timeout(10000)});if(!auth.ok)return json(401,{blad:'Sesja wygasła.'});
  const dostep=await fetch(`${url}/rest/v1/dostep?select=user_id&limit=1`,{headers,signal:AbortSignal.timeout(10000)});const osoby:unknown=await dostep.json();if(!dostep.ok||!Array.isArray(osoby)||osoby.length!==1)return json(403,{blad:'Brak dostępu.'});
  const reader=req.body?.getReader();if(!reader)return json(400,{blad:'Brak danych.'});let n=0;const chunks:Uint8Array[]=[];while(true){const {done,value}=await reader.read();if(done)break;n+=value.byteLength;if(n>60000){await reader.cancel();return json(413,{blad:'Zbyt duże zapytanie.'});}chunks.push(value);}const bytes=new Uint8Array(n);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length;}
  const z=walidujZapytanie(JSON.parse(new TextDecoder().decode(bytes)));
  const quota=await fetch(`${url}/rest/v1/rpc/rezerwuj_ai`,{method:'POST',headers,body:JSON.stringify({p_limit:z.limitDzienny}),signal:AbortSignal.timeout(10000)});if(!quota.ok)return json(503,{blad:'Nie można sprawdzić limitu AI.'});const ok:unknown=await quota.json();if(ok!==true)return json(429,{blad:'Osiągnięto limit AI lub zapytania są zbyt częste.'});
  const wynik=await wywolajGemini(z,key,Deno.env.get('GEMINI_MODEL')??'gemini-3.1-flash-lite');return json(200,{wynik});
 }catch{return json(502,{blad:'Analiza AI nie została zakończona. Spróbuj później.'});}
});
