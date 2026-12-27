# Lux City 11.5.128 – Freie Laden-Zugänge

Die ältere Straßenbegrünung prüfte Straßen, Wohnzufahrten, öffentliche Gehwege, Haltestellen, Lampen, Gärten und Kollisionen, aber nicht die 29 bereits geplanten Innenstadt-Ladenwege. Drei der Wege waren mit dem üblichen Spieler-Kollisionsradius (0,65 m) im tatsächlichen Spiel nicht vollständig durchgängig.

Die Korrektur prüft die tatsächliche 1,65 m breite Wegfläche gegen die gedrehte sichtbare Pflanzkasten-Grundfläche einschließlich der Begrünungsreserve. Sie versetzt nur überlappende Kästen: deterministische Suche in beide Richtungen derselben vorhandenen Straßenseite, bisheriger seitlicher Abstand zur Fahrbahn und bisherige Größe. Alle bisherigen Geometrie-, Grundstück-, Haltestellen-, Lampen-, Hindernis- und Abstandsregeln gelten weiterhin; die Kandidaten werden dichter abgetastet. Falls einmal kein freier Platz existiert, entfallen der fragliche Kasten und seine Kollision gemeinsam. Für die bestehende Stadt fanden sich fünf sichere Ersatzstellen; kein Kasten entfällt. Drei blockierten die Mitte, zwei überlappten den Wegrand.

## Lokale, isolierte Regression
- 114 automatisierte CJS-Tests.
- Exakt dieselbe reale Stadt in .127 und .128 auf Desktop sowie simuliertem Touch: 29 bestehende Wege durch echte Spielschritte. Vorher 26 vollständige Durchgänge; nachher 29 vollständige Durchgänge. Keine Änderung der Wege selbst. Sämtliche 88 Kästen samt Kollision vorhanden.
- Alle anderen statischen Kollisionskörper, Gebäude, Straßen, 44 Navigationsziele und 28 neuere Ladenwege stimmen in beiden Modi mit der Basis überein. Kein neues Geschäft und kein neuer Zugang erfunden.
- Unveränderte gesamte Streetscape-Geometrie: Desktop 90 Batches und 34.842 Dreiecke; Touch 90 und 34.106. Kein behaupteter FPS-Wert.
- Bestehende 66 Einsatzrouten, sechs vollständige Aus-/Rückfahrten, Fahrzeug-/Fußgänger-Sicherheitsprüfungen, Ringverkehr und vier Bus-Haltepositionen in beiden Browser-Modi.
- Rathaus, Bank, Wohnungszugang und alte gespeicherte Außen-/Wohnpositionen mit lokaler Auth-Testumgebung in beiden Modi.
- Reale Bilder aus derselben Spielkamera belegen den freien Weg. Kein physisches iPhone, keine echte Online-Mehrspielersitzung, keine Änderungen an Speicherformat, Supabase oder Konten. Separate alte dunkle Plattform bleibt unverändert und ist nicht Teil dieses Fixes.
