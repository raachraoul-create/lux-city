# Lux City 11.5.130 – Vier freie weitere Wohnzufahrten an der Hauptstraße

Die vorherige Version hatte 22 sichere alte Wohnzufahrten ausgebaut; 29 Altzufahrten blieben unverändert. Vier dieser Altzufahrten waren in ihrer vollständigen Breite nur durch öffentliche Straßenmöbel blockiert: zwei Pflanzkästen und drei Lampenfüße. Diese fünf konkret gemessenen Objekte werden jetzt jeweils rund drei bis vier Meter entlang derselben tatsächlichen Straßenseite versetzt. Es werden keine Pflanzen entfernt und keine Lampen abgeschaltet.

Die Suche verwendet die bereits vorhandenen Hausfronten und tatsächlichen Kurvenränder, nicht hypothetische Positionen. Sichere seitliche Abstände, bestehende Gehwege, Haltestellen, Straßen, Gebäude, Grundstückszufahrten, Pflanzen und ursprüngliche Ladenwege werden geprüft. Die neuen Lampenpositionen ändern gleichzeitig Sockel/Stange/Leuchtenkopf/LED, Kollisionsrechteck und die vorhandenen Lichtpools sowie nächste aktive Leuchte; keine zusätzliche dynamische Lichtquelle. Bei nicht eindeutig passendem vorhandenen Zustand oder keiner freien Ersatzstelle bleibt der alte Zustand erhalten.

Damit kann die bereits vorhandene, strikte .129 Zufahrtsplanung vier echte weitere 4,2m Zufahrten mit bodengestützten Rändern und flachen Rampen erzeugen, zusammen 134,98m. 26 Zufahrten sind nun tatsächlich geprüft montiert; die übrigen 25 ursprünglichen Altzufahrten bleiben bewusst unverändert. Kein Gebäude, Fahrweg oder Parkplatz wird verschoben. Keine falsche Erreichbarkeit durch Gebäude oder Garten.

## Lokale, isolierte Regression
- 116 CJS-Tests, inklusive sicherer Fallback bei nicht eindeutigem Weltzustand.
- Echter .129/.130 A/B auf PC und simuliertem Touch. Exakt dieselben übrigen 22 Zufahrtspläne und ebenso alle anderen Häuser, Straßen, Verkehrswege, Navigationsziele und Kollisionskörper. Nur drei Lampen und zwei Pflanzkästen samt sichtbarer Geometrie und Kollisionskörpern ändern sich. Alle 108 Lampen und 88 Pflanzen bleiben erhalten.
- 3.872 tatsächliche Oberflächen-Raycasts je Modus über alle 26 Zufahrten ohne Aussetzer. Alle 26 tatsächlich hin/zurück gelaufen und gefahren (52 Fuß- und 52 Fahrstrecken je Modus), kein Impact, maximal 0,12m Endpunktfehler mit Spielsteuerung. Die statischen Bewegungsprüfungen isolieren dynamische Akteure ausschließlich in der Testumgebung; separate Verkehrstests laufen mit realen KI-Akteuren.
- Sämtliche 29 bereits vorhandenen Innenstadt-Ladenwege weiterhin mit echten Spielschritten frei. Alle 22 alten Park-Slots exakt gleiche tatsächliche Wiederherstellungspositionen.
- Alle 108 echten Lampenmatrizen (Sockel, Stange, Kopf, LED, Lichtpool) und drei verschobene aktive Nachtlichter geprüft; unveränderte Anzahl physischer Leuchten: zwei Desktop, eine Touch. Keine zusätzlichen Lichter.
- Exakt drei weitere Wohnzufahrts-Kerbspans geändert; 1961 Gesamtspans konstant. Restliche Bordsteine unverändert. Zufahrtsgeometrie 27 gebündelte Meshes/728 Dreiecke statt 24/616. Keine zusätzlichen Raster-Texturen, keine FPS-Garantie.
- Vorgängerversion 66 tatsächliche Einsatzrouten und sechs Rundläufe, Ringverkehr und vier Bus-Haltepositionen, Rathaus/Bank/Wohnungszugang sowie alte gespeicherte Innen-/Außenpositionen im lokalen isolierten Testprofil.
- Echte gleiche Spielkamera auf PC und Touch zeigt den freigelegten Zufahrtsweg und erhaltenen Pflanzkasten außerhalb des Wegs.
- Kein physisches iPhone, keine echte Online-Mehrspielersitzung, keine Änderungen an Speicherformat, Supabase oder Konten.
