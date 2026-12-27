# Lux City 11.5.122 – vorhandene Verkehrsampeln

Alle acht bereits funktionierenden Straßenampeln an den zwei bestehenden Kreuzungen behalten ihre exakten Standorte, Blickrichtung, Positionen der drei Leuchten, Skalierung, Zebrastreifen und ursprüngliche Phase. Runde Gehäusekanten, offene halbrunde Sonnenschirme, gewölbte farbige Linsen, metallische Stangen und Bodensockel verbessern die sichtbare Form. Das Objektnetz ist aus eigenen prozeduralen Formen gebaut. Die ursprünglichen Lampenobjekte und ihre bestehenden Materialinstanzen bleiben erhalten; die ursprüngliche Funktion setzt weiterhin exakt dieselben Farben und Emissionszustände. Die neuen statischen Teile sind in zwei InstancedMesh-Gruppen zusammengefasst. Kein zusätzliches Szenenlicht, keine Kollision oder Wegänderung, kein Speicherformatwechsel.

Die Aktualisierung prüft vor der sichtbaren Umschaltung sämtliche acht vorhandenen Ampeln auf tatsächliche Gehwegoberfläche. Sind Daten oder Geometrie nicht verfügbar, verbleibt die alte Darstellung.

## Reproduzierbare lokale Prüfung

- `node tests/traffic-signal-body-v122.cjs` – echte gewölbte Leuchte, Formgeometrie, Basisauflage und SHA256 der unveränderten Verkehrsfunktion.
- `tests/traffic-signal-v122-browser.py` – actual game A/B aus 11.5.121 mit dem normalen Stadtportal, kontrolliertem Testprofil, Desktop und simuliertem Touch. Acht exakte alte Signale, je neun Bodenstrahlen, alle 24 Leuchten aus Vorderansicht frei sichtbar; sechs existierende Phasen mit tatsächlichen Auto-Stoppentscheidungen und Fußgängerregeln identisch, vollständige Straßen-/Kollisionssignatur unverändert. Tag/Abend und Grün/Gelb/Rot in echten Spielbildern.
- 72 alte sichtbare Ampelmeshes → 26 (24 dynamische Leuchten, zwei statische Batches); 2.672 → 17.536 Dreiecke für das achtteilige Gesamtmodell. An der gleichen Hauptkreuzung im Desktop-Test: 3.068 → 3.022 Render-Aufrufe, 467.328 → 482.192 Dreiecke; keine physische FPS-Aussage.
- `tests/emergency-traffic-v118-route-browser.py` und die bestehende Node-Testsammlung prüfen Regressionen der bisherigen Wege, Verkehrs- und Kollisionsregeln. QA verwendet ausschließlich synthetische lokale Testkonten. Reales iPhone und echter Mehrspielerbetrieb sind nicht Teil dieses Tests.
