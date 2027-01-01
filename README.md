# Sozial aktiv

Web-App (PWA), die auf einer Karte zeigt, was man mit einem Sozialpass günstiger bekommt. Deutsch und Englisch, kostenlos, ohne Werbung.

| Ordner | Inhalt |
|---|---|
| `app/src/main/assets` | Oberfläche. Eigene Zugänge stehen in `einstellungen.js`. |
| `app/src/main/java` | Android-Teil, ruht zurzeit: Standort, Adressen, tägliche Benachrichtigung |
| `app/src/play/java` | Freiwillige Unterstützung über Google Play |
| `daten` | Pässe, Angebote, Stadtgrenzen, Postleitzahlen. `bericht.md` zeigt den letzten Sammellauf. |
| `firestore.rules` | Schutzregeln für Konto, Angebote und Meldungen |
| `werkzeuge` | Sammler, Tests und Test-Bau |

## Einrichten
1. **Web-App:** Dieses Repo bleibt privat. `node werkzeuge/web-bauen.mjs <Ordner>` baut die fertige App samt Datenschutzseite, veröffentlicht wird sie im Repo `sozial-aktiv-app`. Dort: auf öffentlich stellen, dann unter Settings → Pages den Branch `main` wählen. Damit „Web-App veröffentlichen“ neue Stände von selbst überträgt, hier unter Settings → Secrets → Actions ein Geheimnis `WEB_SCHLUESSEL` anlegen: ein Zugangsschlüssel (fine-grained token) nur für `sozial-aktiv-app` mit „Contents: Read and write“.
2. **Firebase:** neues Projekt, unter Authentication „E-Mail/Passwort“ und „Anonym“ einschalten, Firestore anlegen, den Inhalt von `firestore.rules` unter „Regeln“ einfügen. Projekt-ID und Web-API-Schlüssel in `einstellungen.js` eintragen.
3. **Play Store (nur falls später doch):** Gradle-Dateien und Bau-Ablauf aus einem anderen Android-Projekt übernehmen. Release-Schlüssel mit dem Alias `sozialaktiv` als GitHub-Geheimnis `SIGNIERUNG` im Format `passwort|schlüssel in base64`. Für freiwillige Beträge die Einmalprodukte `support_small`, `support_medium` und `support_large` anlegen.

## Genaue Stellen
„Adressen bestimmen“ läuft bei jeder Änderung an `daten/angebote.json` und trägt die genaue Stelle jeder Adresse ein (OpenStreetMap). `bericht.md` nennt Adressen, die nicht gefunden wurden.

## Prüfen
`node werkzeuge/pruefen.cjs <Bilderordner>` klickt die Oberfläche durch, `node werkzeuge/sammeln.mjs --test` prüft den Sammler.

## Quellen
Karte © OpenStreetMap-Mitwirkende (ODbL). Stadtgrenzen © GeoBasis-DE / BKG 2020 (dl-de/by-2-0), verändert. Postleitzahlen: GeoNames (CC BY 4.0). Leaflet (BSD), Leaflet.markercluster (MIT), Schrift Bricolage Grotesque (OFL).
