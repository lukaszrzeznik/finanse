export type Rodzaj = 'wydatek' | 'wplyw';
export type Szkic = { rodzaj: Rodzaj; kwota: string; data: string; kontrahent: string; opis: string };
export type NowaPozycja = { data: string; kwota: number; kontrahent: string; opis: string };
export type WynikSzkicu = { ok: true; pozycja: NowaPozycja } | { ok: false; blad: string };
