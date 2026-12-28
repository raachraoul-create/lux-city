# Lux City 11.5.136 — weniger einzelne Autobahn-Leitplanken-Aufrufe

Die bisher pro Teil separat erzeugte identische starre Box wird jetzt über eine gemeinsame Geometrie in räumlichen Abschnitten von höchstens acht Instanzen gezeichnet. Alle originalen Leitplanken (168 Desktop, 101 simuliertes Touch), ihre Lage, Ausrichtung, Maße, Material und Schattenflags sind erhalten. 21 bzw. 13 Instanzabschnitte; keine Änderungen an Straßen, Verkehrs- und Kollisionsregeln, LOD-Einstellungen oder Stadtgeometrie.

Kontrollierte A/B-Messung mit derselben eingefrorenen Szene und vier identischen Kameraposen je Layout. Alle acht Vorher/Nachher-Bildpaare waren pixelidentisch (mittlere absolute RGB-Abweichung 0/255); Geometrieübermittlung und Drawcalls:

| Blickposition | Desktop vorher → nachher | Touch vorher → nachher |
| --- | ---: | ---: |
| Zentrum | 2593 → 2563 | 2409 → 2388 |
| Autobahn West/Süd | 120 → 103 | 127 → 113 |
| Autobahn Nord/West | 469 → 434 | 742 → 717 |
| Autobahn Ost/Nord | 353 → 316 | 540 → 514 |

Die gruppierte Frustum-Grenze zeichnet teilweise wenige zusätzliche Dreiecke (max. 144 Desktop und 108 Touch je Testblick), Minderung der Anzahl einzelner Geometrien und Aufrufe ohne Sichtverlust. Software-WebGL-Dauer im Desktop-Test tendenziell besser, Touch gemischt, parallele Last auf dem Testserver; daraus keine FPS-Zusage für Raouls PC/iPhone ableiten. Vier ungeprüfte Wohnhaus-Verbindungen bleiben offen; keine Änderungen an Supabase, Benutzerkonten, Spielständen oder Steuerung.
