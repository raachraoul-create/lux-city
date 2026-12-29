# Lux City 11.5.151 — echte Modellfamilien im nahen Stadtverkehr

Die bisherige optionale Verkehrsdarstellung zeigte bei niedriger gemessener Bildrate gar keine der detaillierten Modelle und beschränkte sie sonst auf zwei beziehungsweise drei nahe Fahrzeugobjekte. Dadurch erschienen die meisten Autos in der Spielperspektive als einfache Ersatzkarosserien. Die Stadtbewohner hatten zuvor fast ausschließlich aus Kugeln, Kapseln und Quadern zusammengesetzte Körperteile.

## Fahrzeuge

Fünf echte, markenlose Karosserieformen wurden aus den bereits im Spiel vorhandenen, von Vinish.dev für kommerzielle Nutzung unter CC BY 4.0 freigegebenen Originalmodellen abgeleitet: Executive Sedan, Hot Hatchback, Luxury SUV, Grand Tourer und Electric Fastback. Der Autor und die Lizenz werden weiterhin in der Spielgrafik genannt: [Vinish.dev Realistic Cars](https://vinish.dev/free-3d-models/realistic-cars), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Die Quelle beschreibt Originaldesigns ohne Fahrzeugmarken oder Logos. Blender-Änderungen umfassen das Entfernen verdeckter Innenraumdetails, Schweißung nahezu identischer Eckpunkte, Polygonreduktion, Material-Neuordnung und neue gemeinsame PBR-Oberflächen zur Laufzeit. Radanker bleiben erhalten; die bisherigen Fahr-, Lenk-, Brems- und Blinkzustände steuern die neuen Geometrien. Die visuelle Hülle liegt innerhalb des vorhandenen Kollisionsmaßes. Die Modelle werden nicht auf die Fahrbahn oder in den Spieler hinein versetzt.

| Familie | Dreiecke vorhandene optionale Ausgangsdatei | Kompakt | Datei |
|---|---:|---:|---:|
| Limousine | 37.970 | 10.245 | 450.712 B |
| Kompaktwagen | 31.785 | 8.340 | 349.460 B |
| SUV | 44.039 | 11.714 | 526.804 B |
| Sportwagen | 35.516 | 9.756 | 415.516 B |
| Elektro | 28.625 | 7.403 | 321.980 B |

Die fünf Dateien summieren sich auf 2.064.472 Byte, gegenüber etwa 10,7 MB der fünf bisherigen LOD-Dateien; gemeinsam genutzte Position-/Normal-/Indexpuffer geschätzt 2.178.408 Byte (keine separaten Geometrien für jeden Actor). Desktop bis acht und Touch bis fünf geeignete nahe Pkw; bei niedriger gemessener Framerate fünf beziehungsweise drei, nicht null. Weiter entfernte Fahrzeuge, Lieferwagen, Pickups, Busse und Einsatzfahrzeuge behalten vorerst ihre bisherigen Modelle. Die neue Version verspricht deshalb nicht, alle Modelle oder die ganze Stadt bereits fotorealistisch gemacht zu haben.

## Stadtbewohner

Die neue nahe menschliche Familie ist eine reduzierte Ableitung des bereits vorhandenen, vollständig bekleideten Lux City-CC0 MakeHuman/MPFB-Avatars. Quelllizenz: [MPFB asset license CC0](https://github.com/makehumancommunity/mpfb2/blob/30c159e4632ce72a6c0c6ec9650987cf432608cc/LICENSE.ASSETS.md); weitere Quellen stehen in `assets/avatars/README.md`. Das aktive ursprüngliche adulte Formprofil wurde exakt aus der vorhandenen Morphologie gebacken, die gewichtsbehafteten Körper-/Stoffgeometrien wurden reduziert und Texturen auf maximal 512 Pixel begrenzt. 32.154→12.651 Dreiecke, 53 Knochen, acht sichtbare gewichtete Meshes, getrennte Skelettklone für bis zu vier nahe Desktop- bzw. zwei Touch-Personen. Die ursprüngliche Figur bestimmt vorhandene Sprache, Name, Alter-/Herkunftsdaten, Weg und Kollision weiter; diese Version implementiert eine erwachsene, kurzhaarige Freizeitkleidungs-Modellfamilie mit unterschiedlichen Haut-/Haar-/Kleidungsfarben und Körperhöhen, keine neue Aussage über individuelle reale Identität oder ein vollständig getrenntes weibliches Modellsortiment. Einsatzfiguren bleiben erhalten.

Die geteilte Human-Datei umfasst 1.671.464 Byte in fünf integritätsgeprüften Teilen. Geometrieattribut-Payload 506.986 Byte, neun Texturen zusammen geschätzt 7.864.320 Byte RGBA bzw. 10.485.760 Byte einschließlich Mipmap-Kette (keine separate Textur pro Actor). Diese Dateigrößen/Buffer-Schätzungen sind keine Messung des Prozessor- oder Gesamtsystem-RAM des Nutzers. Alle Laufwege, Spieler-/NPC-Kollisionen, Daten, Wetter, Audio, .150-Dialoge und .147-Einsätze bleiben im vorhandenen Code unverändert. Kein zusätzlicher Lizenzkauf, kein externer Dienst bei Laufzeit.

Der reproduzierbare lokale Blender-Workflow befindet sich in `tools/real-models-v151/`. Die native Prüfung nutzt normale Spielanmeldung, kontrollierte lokale Testkonten/Wetter und identische Kameras am tatsächlich vorhandenen Fahrzeug/Passanten; keine generierten Screenshot-Fakes. Software-WebGL-Messwerte können nicht auf Raouls eigene Hardware übertragen werden.

## Abschlussprüfung

138 CJS-Regressionen plus Chromium Desktop und simulierte Touch-Eingabe bestanden. Sämtliche fünf Karosserien, vier Radanker, bestehende Kollisionsgrenzen, Blinkzustand, ein tatsächlich 17,26 m fahrendes Autobahnfahrzeug (Radrotation 2,60 rad) und ein tatsächlich 2,84 m laufender Passant (Knochenbewegung 0,61 rad) geprüft. Straßen-, Kollisions- und Save-Zustand sowie 60/44 Autos und 65/63 NPCs unverändert; keine Konsolenprobleme. Die vor/nach Renderaufrufe der drei einzelnen eingefrorenen Szenen: Desktop Limousine 4140→4133, SUV 3211→3199, Person 1203→1183; Touch 3688→3671, 3243→3227, 1236→1216. Jeweils fünf gemessene JS-Render-Aufrufe pro Szene zeigten Median 68,2→64,0 ms / 57,4→54,1 ms / 34,0→28,0 ms (Desktop) bzw. 67,0→56,8 / 53,8→48,7 / 34,5→31,4 ms (Touch). Das sind keine GPU-FPS-Werte oder PC-Garantien. Dreiecke steigen lokal um 1647 bis 7555; geteilte Texturanzahl beim Human-Asset +10 im Renderer. Die beiden neuen Aktualisierungsfunktionen beanspruchten zusammen 12,1 ms (Desktop) bzw. 8,5 ms (Touch) über je 210 echte Simulationstakte; Einzelmaximum 2,8/0,5 ms. Die tatsächliche Gesamtleistung und RAM-Nutzung auf Raouls Rechner bleiben ungeprüft.
