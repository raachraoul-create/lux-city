# Lux City 11.5.139 – Saubere Straßenflächen

Basis: 11.5.138, `490157a83944aa7582c52859640b757e83a40838`.

## Befund und Korrektur

Das dunkle Rechteck in der Hauptstraße war kein Fahrzeugschatten. In der realen Szene war die Pixelprobe bei eingeschaltetem und ausgeschaltetem beweglichem Kontaktschatten identisch. Der Strahltest traf das alte undurchsichtige `BoxGeometry(2.8,.025,7.2)` von `LuxVisual970` mittig bei x≈−0,318, z≈72,40, y≈.1165 (Materialfarbe 0x282d30, ohne Textur). Das damalige Modul legte acht solche Boxen an starre Koordinaten. Die neue kurvige Stadt nutzt schon die geometrisch geprüften, texturierten und bündigen Straßenreparaturen, Kanaldeckel und Abläufe in `LuxRoadWear870`.

Nur diese acht alten Rechtecke entfernt. Die sechs bestehenden runden Deckel, das neuere Straßenoberflächen-Modul und alle echten beweglichen Kontaktschatten bleiben. Keine Modifikation der Straßen, Wege, Kollisionsgrenzen, Hauspositionen, Verkehrsregeln, Autos, Spielstände, Rechte, Konten oder Multiplayer. Kein weiterer Dienst oder Kauf.

## Prüfung

- 124 vorhandene/ergänzte CJS-Prüfungen.
- Lokaler echter Browser-Spielstart mit Testkontosimulation (Three.js 0.180.0); Desktop-Tastatur und CDP-simulierte Touch-Steuerung.
- Im tatsächlichen neuen Spiel fehlen die acht alten Quader. Für die optische A/B-Kontrolle werden ausschließlich diese acht ehemaligen Quader mit exakter alter Größe, Position, Drehung und Material im selben eingefrorenen Spielzustand kurz rekonstruiert, danach entfernt. Kamera, Licht, Grafikauflösung, Straßen und Fahrzeugschatten sind gleich. Das ist keine neue Verkehrssimulation oder bearbeitetes Bild.
- Straßen-/Routen-/Kollisions-/Haus- und Schattendaten werden vor und nach den Aufnahmen exakt verglichen. Weiterhin vorhandene alte Zugangsprobleme oder tatsächliche Ruckler an Raouls eigenem PC sind nicht durch diese rein optische Änderung behoben.

## Ergebnis der zwei konkreten Kameravergleiche

Beide Browser-Modi durchliefen den tatsächlichen Einstieg und bewegten die Figur mit der jeweiligen normalen Steuerung 2,376 m. Der neue visuelle Modulbaum enthält keine der acht Altboxen. 121 geometrisch geprüfte Straßenmerkmale (49 texturierte Reparaturen, 35 Deckel, 37 Abläufe) an 11 Straßen bleiben in beiden Modi erhalten. Der vollständige Straßen-, Routen-, Kollisions-, Hindernis-, Haus-, Straßenoberflächen- und bewegliche Schattenschnappschuss ist vor/nach der Rekonstruktionsprobe gleich; im Desktop 12 und im Touch 7 sichtbare bewegliche Schattendatensätze erhalten.

Vier echte Vorher-Nachher-Bildpaare (Zentrum und Weststraße auf beiden Modi): außerhalb der projizierten alten Rechtecke **null** Pixeländerungen. Die sichtbaren Altflächen verschwinden, sonst ändert sich nichts. Desktop Zentrum 2.325, Weststraße 10.357 geänderte Bildpunkte; Touch Zentrum 1.197, Weststraße 3.892. Das bestätigt die eng begrenzte optische Korrektur, nicht eine allgemeine FPS-Steigerung.
