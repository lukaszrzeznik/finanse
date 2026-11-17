export type TrybAI = 'brief' | 'kategorie' | 'scenariusz' | 'regula';
export type RegulaAutomatyzacji = { id:string; nazwa:string; wlaczona:boolean; warunek:'wplyw'|'wydatek'|'kontrahent'; prog:number; kontrahent:string; akcja:'przypomnij'|'kategoria'|'alokacja'; kategoria:string; inwestycje:number; cele:number };
export type Dowod = { id:string; tytul:string; opis:string; transakcje:string[]; poziom:'info'|'uwaga' };
export type PropozycjaKategorii = { id:string; kategoria:string; pewnosc:number };
export type ScenariuszAI = { wplywy:number; koszty:number; zakup:number; miesiace:number };
export type OdpowiedzAI = { podsumowanie:string; wnioski:{tytul:string;opis:string;dowody:string[]}[]; kategorie:PropozycjaKategorii[]; scenariusz:ScenariuszAI|null; regula:RegulaAutomatyzacji|null };
export type KontekstAI = { miesiac:string; wplywy:number; wydatki:number; kapital:number; celWplywow:number; kategorie:{id:string;nazwa:string;suma:number}[]; dowody:Dowod[]; pozycje:{id:string;kontrahent:string;kwota:number;data:string}[] };
export type ZapytanieAI = { tryb:TrybAI; pytanie:string; kontekst:KontekstAI; limitDzienny:number };
