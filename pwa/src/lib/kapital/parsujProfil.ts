import { jestObiekt } from '../../../../supabase/functions/_shared/guardy.ts';
import type { ProfilKapitalu, PozycjaMajatku } from './typy.ts';

export function parsujProfil(x: unknown): ProfilKapitalu {
 const s = jestObiekt(x) ? x : {};
 const kwota = (n: unknown, domyslna = 0) => typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= 1e12 ? Math.round(n*100)/100 : domyslna;
 const inwestycjeProcent = Math.min(100,kwota(s.inwestycjeProcent));
 const pozycje = Array.isArray(s.pozycje) ? s.pozycje.flatMap((p):PozycjaMajatku[]=>jestObiekt(p) && typeof p.id==='string' && typeof p.nazwa==='string' && p.nazwa.trim() && (p.rodzaj==='inwestycje'||p.rodzaj==='aktywo'||p.rodzaj==='dlug') && typeof p.wartosc==='number' && Number.isFinite(p.wartosc) && p.wartosc>=0 && p.wartosc<=1e12 ? [{id:p.id,nazwa:p.nazwa.trim().slice(0,100),rodzaj:p.rodzaj,wartosc:kwota(p.wartosc)}] : []).filter((p,i,a)=>a.findIndex(v=>v.id===p.id)===i).slice(0,100) : [];
 return {celDochodu:kwota(s.celDochodu,50000)||50000,rezerwa:kwota(s.rezerwa),inwestycjeProcent,celeProcent:Math.min(100-inwestycjeProcent,kwota(s.celeProcent)),pozycje};
}
