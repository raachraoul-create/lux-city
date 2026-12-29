# Lux City 11.5.138 · Exakte Straßenabstände ohne Vollsuche

Basis: 11.5.137, `b506331072df5beb0682622abbfb2b78e87ff42f`. Keine neue Bibliothek, keine Serverdaten oder Kosten.

Die bisherige Suche berechnet jedes Teilstück einer Straßenmittellinie neu, selbst wenn es Hunderte Meter entfernt ist. Der neue Index speichert einmal die mathematisch unveränderten Segmente der unveränderlichen, vorhandenen Straßen und ihre Begrenzungen. Die Suche prüft zuerst die tatsächlich näheren Bereiche. Der ursprüngliche Abstand, Tangente, Index und die Reihenfolge bei gleichen Abständen bleiben erhalten. Nicht registrierte oder bearbeitbare Routen verwenden weiterhin die alte Berechnung. Die Versionsmischung im Browser-Zwischenspeicher ist rückwärtskompatibel: fehlt die neue Indexregistrierung, wird die ursprüngliche Berechnung benutzt.

Die Ausgabe ist absichtlich kein neuer Straßenverlauf: Straßen, Kollisionsregeln, Verkehr, angelegte Häuser, Grundstücke, Stadtgestaltung, Spielstände und Multiplayer-Daten bleiben unverändert. Vier ungeprüfte Grundstückszugänge bleiben offen; keine ungeprüften Wege oder Gebäudeverschiebungen.

## Prüfen

- `node tests/road-projection-v138.cjs`: 30.750 exakte Vergleiche (lange Kurven, Schleifen, gleiche Abstände, Endpunkte, Doppelpunkt, veränderbarer Rückfallweg).
- `tests/*.cjs`: vorhandene Regressionen, Three.js r180 wie bisher.
- `tests/route-benchmark-v138-browser.py`: echter Browser-Einstieg mit rein lokaler Testkontosimulation, feste Geh-/Fahrstrecke (kalt/warm), desktop und simulierte Touch-Eingabe, unveränderte Spielregeln. Zusätzlich die realen Straßenpunkte gegen den skalaren Rückfallweg und Kontakt-Schattendiagnose prüfen.

Software-WebGL und kurze Stichproben sind keine Messung von Raouls eigenem PC. Die Grafik- und GPU-Aussetzer sind nicht automatisch durch eine schnellere CPU-Teilberechnung behoben.

## Lokaler A/B-Status

Neun echte Straßenpfade, je 500 Abfragen: Desktop 64,0 → 3,8 ms; simuliertes Touch 98,2 → 13,0 ms. 9.000 exakte Ergebnisvergleiche (je 4.500 pro Gerät) und identische Summenprüfwerte. Kein Unterschied am tatsächlichen Straßenverlauf. Die CJS-Prüfung umfasst 30.750 zusätzliche exakte Vergleiche.

| Modus/Strecke | Alt p95 / p99 / Max (ms) | Neu p95 / p99 / Max (ms) | Alt >50 / >100 ms | Neu >50 / >100 ms |
|---|---:|---:|---:|---:|
| desktop walk kalt | 4616 / 4616 / 4616 | 5366 / 5366 / 5366 | 12 / 9 | 12 / 5 |
| desktop walk warm | 250 / 250 / 250 | 567 / 567 / 567 | 12 / 5 | 12 / 7 |
| desktop drive kalt | 550 / 1083 / 1083 | 733 / 733 / 733 | 22 / 9 | 17 / 6 |
| desktop drive warm | 350 / 350 / 350 | 183 / 217 / 217 | 19 / 8 | 22 / 4 |
| touch walk kalt | 4916 / 4916 / 4916 | 3166 / 3166 / 3166 | 12 / 10 | 10 / 5 |
| touch walk warm | 267 / 267 / 267 | 300 / 300 / 300 | 10 / 3 | 12 / 3 |
| touch drive kalt | 167 / 167 / 167 | 233 / 233 / 233 | 22 / 5 | 18 / 7 |
| touch drive warm | 683 / 683 / 683 | 100 / 133 / 133 | 19 / 6 | 20 / 1 |

Alle acht Strecken je Version wurden vollständig absolviert (Gehstrecke ≥9 m; Fahrstrecke ≥8 m). Endzeit und Frameabstände bleiben wegen kurzer Stichproben, variierendem Simulationsverkehr und Software-WebGL gemischt. Der kalte Desktop-Renderstillstand bleibt vorhanden. Der isolierte schnellere Straßenabstand ist keine allgemeine FPS-Steigerung.

Zwei vollständige Bildpaare bei identischer Kamera und abgeschaltetem/eingeschaltetem beweglichem Kontaktschatten beweisen: Die auffällige dunkle rechteckige Fläche bleibt pixelgleich (rechteckige Kernbereiche, keine Differenz). Sie stammt nicht vom beweglichen Fahrzeugschatten-System. Keine sensationelle, ungeprüfte Schattenänderung.
