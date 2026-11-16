import { dataIso } from '../analiza/dataIso.ts';

export const dataMiesiaca = (dzis: Date, wstecz: number, dzien: number): string => dataIso(new Date(dzis.getFullYear(), dzis.getMonth() - wstecz, dzien));
