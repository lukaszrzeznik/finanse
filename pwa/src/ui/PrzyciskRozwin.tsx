type Props = { ukryte: number; rozwinieta: boolean; przelacz: () => void };

/** „Pokaż więcej (N)” / „Pokaż mniej” pod listą; nie renderuje się, gdy nie ma co chować. */
export function PrzyciskRozwin({ ukryte, rozwinieta, przelacz }: Props) {
  if (ukryte === 0) return null;
  return (
    <button type="button" className="link rozwin-liste" aria-expanded={rozwinieta} onClick={przelacz}>
      {rozwinieta ? 'Pokaż mniej' : `Pokaż więcej (${ukryte})`}
    </button>
  );
}
