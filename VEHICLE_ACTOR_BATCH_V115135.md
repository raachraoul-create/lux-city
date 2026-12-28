# Lux City 11.5.135 — Fahrzeuge, ohne weniger Grafik
Die öffentlich gemeldeten Ruckler priorisieren wir vor rein dekorativen Änderungen. Im unveränderten 11.5.134-Hauptstraßen-Szenario beanspruchten die Autos etwa 850 von 2563 Draw-Calls; davon 529 in überwiegend Radgruppen. Die KI-Innenräume trugen 46 bei. Wir bündeln nur gleichartige starre Speichen pro rotierendem Basisrad und identische statische Sitz-/Lenkradteile pro KI-Innenraum; alle Materialien, Geometrie, Radachsen und Animationen bleiben erhalten. Die Spieler-Fahreransicht, Fahrzeugkollision, Licht-/Bremsfunktionen und nahe detaillierte Bestandsfahrzeuge bleiben separat. Kein neuer Backend- oder Kontozugriff.

Kontrolliertes A/B mit derselben eingefrorenen Hauptstraßenszene:
- Desktop: 2541 -> 2180 gesamte Draw-Calls, 845 -> 484 nur Autos. Ohne Autos exakt 1696 auf beiden Seiten. Software-Renderzeit-Median 38,5 -> 34,0 ms.
- Simulierter Touch: 2014 -> 1829 gesamte Draw-Calls, 440 -> 255 nur Autos. Ohne Autos exakt 1574. Software-Renderzeit-Median 38,95 -> 33,25 ms.
- Neun wirkliche Basisrad-Varianten jeweils 8–12 -> 4 Draw-Calls, alle Pixel identisch in separaten, gleich beleuchteten Three.js-Szenen; vier Desktop-/ein Touch-KI-Innenraum 16–24 -> 7 Aufrufe, maximale mittlere Pixelabweichung 0,000008/255. Identische Material-Dreiecke und präzise Grenzen. Der Desktop-Welt-Renderer zeichnet durch die neue gemeinsame Frustum-Grenze 12 Dreiecke zusätzlich; Touch-Dreiecke unverändert.
- Gemessen in Chromium/Software-WebGL auf unserer Testumgebung, nicht auf Raouls eigenem PC oder physischem iPhone; keine FPS-Zusage.
- Häuser und Wege aus 11.5.134 unverändert: Basis-IDs 10, 13, 14 und 17 bleiben ohne geprüfte Verbindung. Kein riskanter Zwangsweg.
