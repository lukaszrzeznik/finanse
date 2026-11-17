# Wzorce z Appllama (finanse, wallet, budżet)

Przejrzane: Copilot, Monarch, YNAB, Fleur, Buddy, Spendee, EveryDollar (metryki i flow), Jupiter, Zengo (ekran główny). Obrazów nie trzymamy w repo.

## Co robią wszyscy zwycięzcy (table stakes)
- Jedna wielka liczba na górze (saldo), wycentrowana, tabular nums, reszta ekranu cicha.
- Dwa główne działania jako pigułki pod saldem: jedno z akcentem, drugie neutralne (Jupiter: Deposit / Send).
- Transakcje grupowane po dniu z nagłówkiem dnia, kwota po prawej, wydatki i wpływy odróżnione kolorem i znakiem.
- Nawigacja miesiącem (< sierpień 2026 >) w nagłówku zamiast filtrów w menu (Fleur).
- Pływający przycisk dodawania (+), jeden na całą aplikację.
- Podsumowanie trzech liczb: bilans, wpływy, wydatki (Fleur).
- Pasek postępu budżetu jako jedna czytelna kreska ("8 zł przekroczono").

## Co robią tylko najlepsi (przewaga)
- Komponowane puste stany: ilustracja, jedno zdanie, co zrobić (Jupiter "No transactions yet").
- Ciemne, tonowane karty o jednym promieniu, jeden kolor akcentu (limonka na Jupiter).
- Duża typografia cyfr, reszta w skali systemowej.

## Czego wszyscy nie robią dobrze (nasza luka)
- Brak płynności: skoki liczby przy zmianie miesiąca, brak przejść między kontem a listą.
- Nadmiar ozdobników (Fleur ma pismo odręczne i akwarele: ładne, ale nie "natywne").

## Kierunek dla finanse
Ciemny, spokojny, natywny iOS. Jeden akcent (limonka), jedna rodzina szarości (chłodna), promienie: karty 20, pigułki pełne, pola 12 (borderCurve continuous). Cyfry: tabular-nums, liczba salda animowana licznikiem tylko przy pierwszym załadowaniu i zmianie konta, nigdy przy przewijaniu.
