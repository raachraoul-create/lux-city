# 11.5.137 · Renderer-Puffer und Bedienbarkeit

Basis: 11.5.136, d6b6cc3458daf50d614b1fda92aa5d6ed9178ff4. Three.js 0.180.0 blieb unverändert. Keine neuen Assets, Bibliotheken, Kosten oder Backend-Änderungen.

## Beobachteter Engpass
Das kontrollierte Software-WebGL-Profil reproduziert große Frame-Lücken. Im kalten Desktop-Lauf gab es zusätzlich einen gemessenen Qualitätsregler-Callback um 635–660 ms. Three.js 0.180.0 setzt den Zeichnungspuffer bereits über setPixelRatio/setSize; die bisherige doppelte Größenänderung und mehrere Resize-Listener waren redundant. Der neue Renderer-Pfad ruft setDrawingBufferSize für tatsächlich geänderte Größe/Skala einmal auf und vermeidet identische Neuaufbauten; WebGL-Recovery erzwingt bewusst einen Wiederaufbau. Schatten-Maps werden nur bei geänderter Zielgröße neu erstellt.

## A/B-Profil (lokale Fixture, keine echten Geräte/Accounts)
Bei der gleichen festen Strecke ab (4,60), 9 m Gehziel bzw. 8 m Fahrziel, wurden echte RAF-Abstände gemessen. Eingaben liefen über die bestehenden Bewegungs-Keys. Die exakten Rohdaten werden mit den QA-Ergebnissen gesichert. Software-Rendering und geringe Stichproben schwanken; insbesondere die kalten Renderlücken sind weiterhin vorhanden. Keine allgemeine FPS-Steigerung oder Behebung des PC-Ruckelns abgeleitet.

| Modi | Alt p95 / p99 / Max (ms) | Neu p95 / p99 / Max (ms) | Alt >50 / >100 ms | Neu >50 / >100 ms |
|---|---:|---:|---:|---:|
| desktop walk kalt | 2600 / 2600 / 2600 | 2716 / 2716 / 2716 | 12 / 10 | 12 / 11 |
| desktop walk warm | 1000 / 1000 / 1000 | 1133 / 1133 / 1133 | 12 / 11 | 12 / 9 |
| desktop drive kalt | 667 / 1133 / 1133 | 1066 / 1066 / 1066 | 21 / 19 | 19 / 17 |
| desktop drive warm | 883 / 1017 / 1017 | 1050 / 1050 / 1050 | 21 / 20 | 19 / 16 |
| touch walk kalt | 2800 / 2800 / 2800 | 3516 / 3516 / 3516 | 11 / 10 | 12 / 10 |
| touch walk warm | 750 / 750 / 750 | 750 / 750 / 750 | 12 / 10 | 12 / 10 |
| touch drive kalt | 783 / 867 / 867 | 800 / 800 / 800 | 20 / 17 | 18 / 13 |
| touch drive warm | 817 / 933 / 933 | 667 / 900 / 900 | 22 / 18 | 21 / 20 |

Bei fünf identischen Qualitätsanforderungen wurden auf Desktop und Touch vorher 10 setSize-Aufrufe gezählt, nun 0. Bei zwei echten Stufenwechseln 4 setSize-Aufrufe → 2 atomare Pufferänderungen. Identische Endauflösung Desktop 756×460, Touch 742×343; gleicher Grafikqualitätsregler.

## Bedienung
Später hinzugefügte NPCs ohne Namen/Beruf/Mood werden bei der ersten Begegnung pseudonym und spielintern vervollständigt, ohne vorhandene Namen zu ändern. Zuvor stand »undefined« auf dem Button. Der Gesprächsbutton hat 44 CSS-Pixel Mindesthöhe, deutsche barrierearme Beschriftung sowie Abstand zur Telefon-Taste und liegt über dem Touch-Kamera-Layer. F funktioniert nicht beim Tippen in einem Eingabefeld.

## Unverändert
Weltgeometrie, Häuser, die vier ungeprüften Wohnhaus-Verbindungen, Routen, Kollisionsregeln, Verkehr, Regelwerke, Wirtschaft, Speicherstände und Multiplayer-Backend. Die weiterhin vorhandenen Renderlücken sind der nächste Profilschritt; ENTWICKLUNGS_CHECKLISTE.md dokumentiert die fünf dauerhaften Arbeitsschritte.
