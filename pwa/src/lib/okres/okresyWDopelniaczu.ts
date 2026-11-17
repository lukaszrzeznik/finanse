import { FORMY_OKRESU } from './stale.ts';
import type { Granulacja } from './typy.ts';

/** Po "z ostatnich" zawsze dopełniacz liczby mnogiej: "3 miesięcy", "2 tygodni", "4 lat". */
export const okresyWDopelniaczu = (n: number, gran: Granulacja): string => `${n} ${FORMY_OKRESU[gran][2]}`;
