import type { Cykliczna } from '../lib/analiza/typy.ts';
import type { WierszBudzetu } from '../lib/budzety/typy.ts';
import { kwota } from '../lib/format/kwota.ts';
import { Kategorie } from './Kategorie.tsx';
import { Nadchodzace } from './Nadchodzace.tsx';

type Props = { budzety: WierszBudzetu[]; tempo: number; cykliczne: Cykliczna[]; edytuj: (id: string | null) => void };
export function EkranPlanu({ budzety, tempo, cykliczne, edytuj }: Props) {
 const ustawione = budzety.filter(b=>b.limit !== null);
 const limit = ustawione.reduce((s,b)=>s+(b.limit ?? 0),0);
 const wydano = ustawione.reduce((s,b)=>s+b.suma,0);
 return <>
  <section className="panel podsumowanie-planu"><p className="nadtytul">Twój plan miesięczny</p><h2 className="kwota-planu liczby">{kwota(limit)}</h2><p className="cichy">Łączny limit w zaplanowanych kategoriach</p><div className="plan-podzial"><span>Wydano <b className="liczby">{kwota(wydano)}</b></span><span>{wydano > limit ? 'Przekroczono o' : 'Pozostało'} <b className={wydano > limit ? 'minus liczby' : 'plus liczby'}>{kwota(Math.abs(limit-wydano))}</b></span></div></section>
  <div className="tytul-sekcji"><h2>Budżety kategorii</h2><p className="cichy">Limity są stałe co miesiąc. Dotknij kategorii, by je zmienić.</p></div>
  {ustawione.length === 0 && <p className="uwaga-danych">Zacznij od jednego limitu, np. na jedzenie. Możesz go później zmienić.</p>}
  <Kategorie wiersze={budzety} tempo={tempo} edytuj={edytuj}/>
  <div className="tytul-sekcji"><h2>Przewidywane opłaty</h2><p className="cichy">Szacunek na podstawie historii, nie lista zobowiązań. Potwierdź daty i kwoty.</p></div>
  {cykliczne.length ? <Nadchodzace lista={cykliczne}/> : <p className="pusto">Brak wykrytych płatności w wybranym horyzoncie.</p>}
 </>;
}
