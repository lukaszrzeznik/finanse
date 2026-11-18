import { useSyncExternalStore } from 'react';
import { useUstawienia } from '../hooks/useUstawienia.ts';

/** Szybka zmiana motywu z uwzględnieniem aktywnego wyglądu systemowego. */
export function PrzyciskMotywu() {
  const { ustawienia, zmien } = useUstawienia();
  const systemCiemny = useSyncExternalStore(
    (powiadom) => {
      const media = window.matchMedia('(prefers-color-scheme: dark)');
      media.addEventListener('change', powiadom);
      return () => media.removeEventListener('change', powiadom);
    },
    () => window.matchMedia('(prefers-color-scheme: dark)').matches,
    () => false,
  );
  const ciemny = ustawienia.motyw === 'ciemny' || (ustawienia.motyw === 'systemowy' && systemCiemny);
  const etykieta = ciemny ? 'Włącz jasny motyw' : 'Włącz ciemny motyw';
  return (
    <button type="button" className="przycisk-ikona" aria-label={etykieta} title={etykieta} onClick={() => zmien({ motyw: ciemny ? 'jasny' : 'ciemny' })}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {ciemny ? <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" /></> : <path d="M20.5 13A8.5 8.5 0 0 1 11 3.5 8.5 8.5 0 1 0 20.5 13Z" />}
      </svg>
    </button>
  );
}
