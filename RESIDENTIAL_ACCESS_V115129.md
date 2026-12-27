# Lux City 11.5.129 – Bodengebundene Wohnzufahrten

Die Altstadt enthielt noch 51 ursprüngliche, starre 4,2m Asphaltkästen, die zur Kante der früheren Rasterstraße führten. Dadurch endeten manche auf Rasen; ihre Unterseite lag 2,75 cm über Grund. Der reale Kamerabefund an Haus (60,60) identifizierte genau einen solchen 46,75m langen Kasten. Zur heutigen Kurvenstraße sind es dort 50,98m.

Das Update übernimmt nur 22 nachweislich freie bestehende Wohnzufahrten, insgesamt rund 816m. Es bewahrt den bisherigen Hausfrontpunkt, die Richtung und Breite. Es verwendet die identische Straßenrand-Konstruktion wie das vorhandene Kurvenstraßenmesh. Neuer Asphalt nutzt die schon vorhandene Straßentextur. Bodengestützte abgeschrägte Ränder, niedriges Asphaltprofil und flache gepflasterte Übergänge reichen an die tatsächliche Fahrbahnkante. Die genaue Zufahrtsoberfläche wird in den vorhandenen lokalen Höhenindex für Bodenkontakt übernommen. Kein neuer Kollisionskörper, keine Veränderung der öffentlichen Fahrspur, Parklogik oder Spielfigursteuerung. Die alte Geometrie wird nur bei einer tatsächlich fertig erzeugten Ersatz-Zufahrt deaktiviert.

Die übrigen 29 Altzufahrten bleiben bewusst exakt unverändert: alte Hindernisse, Parkstellen, zu schräge Anschlüsse oder nicht sicher hinreichende Geometrie. Sie werden nicht künstlich durch Häuser verlegt oder lediglich ausgeblendet. Weitere Korrekturen benötigen eine getrennte sichere Planung.

## Lokale, isolierte Regression
- 115 automatisierte CJS-Tests.
- Dieselben 22 tatsächlich montierten Zufahrten beider Browser-Modi: 44 echte Laufstrecken und 44 echte Fahrstrecken (jeweils Hin/Rück). Kein Fahrzeug-Impact; sämtliche Endpunkte innerhalb 0,12m. Die statischen Tests isolieren dynamische Akteure ausschließlich in der Testumgebung.
- 3.321 echte Boden-Raycasts je Modus an Asphalt und Übergängen ohne Aussetzer. Echte identische Kamera vor/nach Spielaufnahme auf PC und simuliertem Touch.
- Sämtliche anderen Kollisionskörper, Häuser, Straßen und Verkehrswege, Lade-/Ladenwege, Navigation, Pflanzen und private Durchgangsstraßen stimmen mit .128 überein. Alle 22 vorhandenen Park-Slots ergeben exakt dieselben tatsächlichen Wiederherstellungspositionen.
- 20 exakt erwartete Kerb-Spans angepasst (1963 → 1961); sämtliche übrigen Kerben unverändert. Eine private Wohnzufahrt nahe Polizeidienststelle liegt auf der gegenüberliegenden Straßenseite; dienstseitiger Kerb und reale Einsatzflächen unverändert.
- Ersatzgeometrie 24 räumlich gebündelte Meshes/616 Dreiecke für 22 alte Boxmeshes. Kein behaupteter FPS-Wert.
- Bestehende 66 tatsächliche Einsatzrouten und sechs Rundläufe, Ringverkehr und vier Bushaltestellen, Rathaus, Bank, Wohnungszugang und gespeicherte Innen-/Außenpositionen im lokalen Testprofil.
- Kein physisches iPhone, keine echte Online-Mehrspielersitzung, keine Änderungen an Speicherformat, Supabase oder Konten.
