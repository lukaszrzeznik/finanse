type Props = {
  edycja: boolean;
  przelacz: () => void;
  wlasny: () => void;
};

/** Pasek nad kafelkami Startu: przełącznik edycji układu i dodawanie własnego kafelka. */
export function PasekAkcjiStartu({ edycja, przelacz, wlasny }: Props) {
  return (
    <div className="kokpit-pasek-akcji" data-edycja={edycja}>
      {edycja && <span className="cichy">Przesuń lub ukryj kafelki</span>}
      <div className="kokpit-akcje-prawa">
        {edycja && <button type="button" className="link drobny" onClick={wlasny}>+ Własny kafelek</button>}
        <button type="button" className="link drobny" onClick={przelacz}>{edycja ? 'Gotowe' : 'Edytuj układ'}</button>
      </div>
    </div>
  );
}
