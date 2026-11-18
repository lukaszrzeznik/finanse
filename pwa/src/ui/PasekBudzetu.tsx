type Props = { wykorzystanie: number; tempo: number; przekroczony: boolean };

/** Wypełnienie skaluje się bez przebudowy układu; odczyt wskaźnika zawsze jest aktualny. */
export function PasekBudzetu({ wykorzystanie, tempo, przekroczony }: Props) {
  const procent = Math.max(0, Math.min(100, Math.round(wykorzystanie * 100)));
  return (
    <div className={przekroczony ? 'budzet przekroczony' : 'budzet'} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={procent} aria-label="Wykorzystanie budżetu">
      <i style={{ transform: `scaleX(${procent / 100})` }} />
      {tempo > 0 && tempo < 1 && <b className="tempo" style={{ left: `${tempo * 100}%` }} aria-hidden="true" />}
    </div>
  );
}
