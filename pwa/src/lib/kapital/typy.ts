export type PozycjaMajatku = { id: string; nazwa: string; rodzaj: 'inwestycje' | 'aktywo' | 'dlug'; wartosc: number };
export type ProfilKapitalu = { celDochodu: number; rezerwa: number; inwestycjeProcent: number; celeProcent: number; pozycje: PozycjaMajatku[] };
export type Kapital = { netto: number; plynne: number; aktywa: number; dlugi: number; nieprzeliczoneKonta: number; wplywy: number; wydatki: number; nadwyzka: number; stopa: number | null; postepCelu: number; inwestycjePlan: number; celePlan: number; poAlokacji: number; zrodla: { nazwa: string; kwota: number }[] };
