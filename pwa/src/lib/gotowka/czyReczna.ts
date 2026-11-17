import type { Transakcja } from '../dane/typy.ts';
import { KONTO_GOTOWKI_UID } from './stale.ts';

export const czyReczna = (t: Transakcja): boolean => t.kontoUid === KONTO_GOTOWKI_UID;
