import {Buffer} from 'node:buffer';
import type {Plugin} from 'vite';
import {loadEnv} from 'vite';
import {walidujZapytanie} from '../../shared/inteligencja/walidujZapytanie.ts';
import {wywolajGemini} from '../../shared/inteligencja/wywolajGemini.ts';

/** Wyłącznie dev: loopback, ten sam Origin, klucz odczytywany po stronie Node. */
export function aiPlugin():Plugin{
 const env=loadEnv('development',new URL('../../',import.meta.url).pathname,'GEMINI_');const klucz=env.GEMINI_API_KEY,model=env.GEMINI_MODEL||'gemini-3.1-flash-lite';
 let dzien='',licznik=0,ostatnie=0;const cache=new Map<string,{czas:number;wynik:unknown}>();
 return{name:'finanse-private-ai',apply:'serve',configureServer(server){server.middlewares.use('/api/inteligencja',async(req,res)=>{
  res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control','no-store');const odpowiedz=(status:number,x:object)=>{res.statusCode=status;res.end(JSON.stringify(x));};
  const host=req.headers.host??'';const origin=req.headers.origin;
  if(!/^(localhost|127\.0\.0\.1):\d+$/.test(host)||!['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress??'')||(origin&&origin!==`http://${host}`)){odpowiedz(403,{blad:'Brak dostępu.'});return;}
  const dzis=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Warsaw'}).format(new Date());if(dzis!==dzien){dzien=dzis;licznik=0;cache.clear();}
  if(req.method==='GET'){odpowiedz(200,{gotowe:Boolean(klucz),model,wykorzystano:licznik,limit:30});return;}
  if(req.method!=='POST'||!req.headers['content-type']?.startsWith('application/json')){odpowiedz(405,{blad:'Wymagane zapytanie JSON.'});return;}
  try{
   const chunks:Buffer[]=[];let rozmiar=0;for await(const chunk of req){const b=Buffer.from(chunk);rozmiar+=b.length;if(rozmiar>60000){odpowiedz(413,{blad:'Zbyt duże zapytanie.'});return;}chunks.push(b);}
   const z=walidujZapytanie(JSON.parse(Buffer.concat(chunks).toString('utf8')));
   if(!klucz){odpowiedz(503,{blad:'AI nie zostało skonfigurowane na serwerze.'});return;}
   const key=JSON.stringify(z),c=cache.get(key);if(c&&Date.now()-c.czas<15*60000){odpowiedz(200,{wynik:c.wynik,zCache:true});return;}
   if(licznik>=Math.min(30,z.limitDzienny)||Date.now()-ostatnie<3000){odpowiedz(429,{blad:'Osiągnięto limit AI. Zmień limit w ustawieniach lub spróbuj później.'});return;}
   licznik++;ostatnie=Date.now();const wynik=await wywolajGemini(z,klucz,model);cache.set(key,{czas:Date.now(),wynik});odpowiedz(200,{wynik});
  }catch(e){odpowiedz(400,{blad:e instanceof Error&&!/JSON|fetch|abort|token|key/i.test(e.message)?e.message:'Nie udało się zakończyć analizy. Spróbuj ponownie.'});}
 });}};
}
