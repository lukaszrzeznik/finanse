import { useUstawienia } from '../hooks/useUstawienia.ts';
import type { PreferencjeAI } from '../lib/inteligencja/typy.ts';

export function UstawieniaInteligencji() {
  const { ustawienia, zmien } = useUstawienia();
  const p = ustawienia.inteligencja;
  const ustaw = (x: Partial<PreferencjeAI>) => zmien({ inteligencja: { ...p, ...x } });

  const przelaczniki: [keyof PreferencjeAI, string][] = [
    ['automatycznyBrief', 'Brief raz dziennie po otwarciu aplikacji'],
    ['nazwyKontrahentow', 'Udostępniaj Gemini nazwy kontrahentów'],
    ['duplikaty', 'Możliwe powtórzenia płatności'],
    ['podwyzki', 'Zmiany stałych opłat'],
    ['nietypowe', 'Wydatki większe niż zwykle'],
  ];

  return (
    <div className="ustawienia-ai-modul">
      <div className="ustawienia-naglowek-sekcji">
        <h3 className="podtytul">Asystent Gemini i alerty</h3>
        <p className="cichy">Analiza budżetu, wykrywanie zdarzeń i inteligentne podsumowania</p>
      </div>

      <label className="ustawienia-glowny-przelacznik">
        <div className="ustawienia-glowny-tekst">
          <b>Asystent Gemini</b>
          <span className="cichy">{p.wlaczona ? 'Aktywny – bezpieczne agregaty bez opisów operacji' : 'Wyłączony – lokalne reguły działają bez AI'}</span>
        </div>
        <input type="checkbox" role="switch" checked={p.wlaczona === true} onChange={(e) => ustaw({ wlaczona: e.target.checked })} />
      </label>

      {p.wlaczona && (
        <>
          <ul className="sekcje-lista">
            {przelaczniki.map(([id, nazwa]) => (
              <li key={id}>
                <label>
                  <span>{nazwa}</span>
                  <input type="checkbox" role="switch" checked={p[id] === true} onChange={(e) => ustaw({ [id]: e.target.checked })} />
                </label>
              </li>
            ))}
          </ul>

          <details className="zaawansowane-ai">
            <summary>Zaawansowane progi i limity</summary>
            <div className="zaawansowane-ai-tresc">
              <label className="suwak">
                <span>Limit zapytań AI na dzień <b>{p.limitDzienny}</b></span>
                <input type="range" aria-label="Limit zapytań AI" min="1" max="30" step="1" value={p.limitDzienny} onChange={(e) => ustaw({ limitDzienny: Number(e.target.value) })} />
              </label>
              <label className="suwak">
                <span>Próg podwyżki <b>{p.progPodwyzki}%</b></span>
                <input type="range" aria-label="Próg podwyżki opłaty" min="5" max="100" step="5" value={p.progPodwyzki} onChange={(e) => ustaw({ progPodwyzki: Number(e.target.value) })} />
              </label>
              <label className="suwak">
                <span>Nietypowy wydatek <b>{p.mnoznikNietypowego}× mediany</b></span>
                <input type="range" aria-label="Mnożnik nietypowego wydatku" min="2" max="10" step="1" value={p.mnoznikNietypowego} onChange={(e) => ustaw({ mnoznikNietypowego: Number(e.target.value) })} />
              </label>
              <label className="suwak">
                <span>Minimalna kwota sygnału <b>{p.minimalnaKwota} zł</b></span>
                <input type="range" aria-label="Minimalna kwota sygnału" min="50" max="10000" step="50" value={p.minimalnaKwota} onChange={(e) => ustaw({ minimalnaKwota: Number(e.target.value) })} />
              </label>
              <p className="cichy">Lokalne reguły i progi zmienisz w Planie. Limit aplikacji chroni Twoje konto przed nadmiernymi wywołaniami.</p>
            </div>
          </details>
        </>
      )}
    </div>
  );
}
