export type StatusNaDzis = 'ok' | 'ciasno' | 'przekroczone' | 'zamkniety';

export type WynikNaDzis = {
  /** Przychód, z którego liczymy: większy z wpływów do dziś i średniej z poprzednich miesięcy. */
  przychod: number;
  oszczednosci: number;
  /** Płatności stałe, które jeszcze przed Tobą w tym miesiącu. */
  stalePozostale: number;
  wydano: number;
  /** Ile zostało na resztę miesiąca po oszczędnościach i stałych. */
  pozostalo: number;
  dni: number;
  /** Dzienny limit na dziś (z uwzględnieniem tego, co wydano dziś). */
  naDzien: number;
  wydanoDzis: number;
  zostaloDzis: number;
  status: StatusNaDzis;
  /** Bilans zamkniętego miesiąca (wpływy + wydatki). */
  bilans: number;
};
