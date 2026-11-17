export function StanBledu({ ponow }: { ponow: () => void }) {
  return (
    <div className="pusty-stan" role="alert">
      <p><b>Nie udało się pobrać danych</b></p>
      <small>Sprawdź połączenie i spróbuj ponownie.</small>
      <button type="button" className="glowny" onClick={ponow}>Spróbuj ponownie</button>
    </div>
  );
}
