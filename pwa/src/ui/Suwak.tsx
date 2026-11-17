import type { CSSProperties } from 'react';

type Props = { etykieta: string; wartosc: number; max: number; zmien: (v: number) => void };

export function Suwak({ etykieta, wartosc, max, zmien }: Props) {
  const styl: CSSProperties & { '--postep': string } = { '--postep': `${Math.max(0, Math.min(100, wartosc / max * 100))}%` };
  return (
    <label className="suwak">
      <span>{etykieta}<b className="liczby">{Math.round(wartosc * 100)}%</b></span>
      <input style={styl} type="range" min={0} max={max} step={0.05} value={wartosc} onChange={(e) => zmien(Number(e.target.value))} aria-label={etykieta} />
    </label>
  );
}
