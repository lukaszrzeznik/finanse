import { useState } from 'react';

/** Zdjęcie w tle logowania (plik `public/tlo-logowania.jpg`); gdy go nie ma, zostaje gradient z CSS. Dekoracja, więc bez opisu. */
export function TloLogowania() {
  const [gotowe, ustawGotowe] = useState(false);
  const [brak, ustawBrak] = useState(false);
  return (
    <div className="logowanie-tlo" aria-hidden="true">
      {!brak && <img className={gotowe ? 'logowanie-foto gotowe' : 'logowanie-foto'} src="/tlo-logowania.jpg" alt="" decoding="async" fetchPriority="high" onLoad={() => ustawGotowe(true)} onError={() => ustawBrak(true)} />}
      <div className="logowanie-nakladka" />
    </div>
  );
}
