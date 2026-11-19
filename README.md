# Malta Pubquiz · Live

Live quiz in de browser: de quizmaster presenteert op een groot scherm en de spelers antwoorden op hun telefoon.

## Zo speel je
1. Open op de laptop of tv: **https://juleshermesbot-ai.github.io/malta-quiz/#host**
2. Klik op **Nieuw spel starten**. Er verschijnt een QR-code met een spelcode.
3. Spelers scannen de QR-code, vullen hun naam in en staan meteen in de lobby.
4. Klik door met de **spatiebalk** of de knop rechtsonder. **F** zet volledig scherm aan of uit.

## Puntentelling
- **Meerkeuze en open vragen:** 1 punt per goed antwoord.
  - Open antwoorden worden automatisch nagekeken; kleine spelfouten tellen goed.
  - De quizmaster kan elk antwoord met ✓/✗ alsnog goed of fout rekenen.
- **Schatten:** wie het dichtst bij zit krijgt 3 punten, de tweede 2 en de derde 1.
- **Stand:** na vraag 10, 20, 30 en 40 komt er een top 3, na vraag 50 de eindstand.
- **Gelijke stand:** dan wint wie gemiddeld sneller antwoordde.

## Database (Firebase)
De quiz gebruikt een gratis Firebase Realtime Database.

In testmodus werkt die 30 dagen. Wil je hem langer gebruiken? Zet dan bij *Realtime Database → Regels* deze regels:

```json
{ "rules": { "games": { ".read": true, ".write": true } } }
```
