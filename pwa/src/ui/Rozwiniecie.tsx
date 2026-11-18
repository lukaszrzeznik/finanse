import type { ReactNode } from 'react';

type Props = { otwarte: boolean; bezRuchu: boolean; children: ReactNode };

/** Zamknięte podkategorie nie przyjmują fokusu; wysokość wynika z treści. */
export function Rozwiniecie({ otwarte, bezRuchu, children }: Props) {
  return (
    <div className="rozwiniecie" data-otwarte={otwarte} data-bez-ruchu={bezRuchu} aria-hidden={!otwarte}>
      <div className="rozwiniecie-wnetrze" inert={!otwarte}>{children}</div>
    </div>
  );
}
