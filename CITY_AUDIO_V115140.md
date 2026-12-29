# Lux City 11.5.140 · Musik und Stadtton

Basis: 11.5.139, `8881888a14e12e5d29e0e44f66f58d95b5d2e565`.

## Befund

Die bisherige Stadt-Audio-Logik erzeugte ausschließlich Geräusche. Musik existierte nur im separat gestarteten Konzert. Der Stadtton wurde erst über die Schaltfläche im Desktop-Menü aktiviert; seine Wahl wurde nach dem Neuladen nicht gespeichert. Kein Hinweis auf fehlende geschützte Audiodateien: der bisherige Stadtton war ein synthetischer AudioContext.

## Änderung

- Sichtbare deutsche Ton-an/aus-Schaltfläche und Menüpunkt »Musik & Lautstärke«. Die Lautstärken Musik und Geräusche können getrennt geregelt werden. Tonwahl und beide Pegel werden nur lokal gespeichert, nicht in Spielständen. Frische Sitzungen benötigen bewusstes Antippen. Eine frühere Zustimmung erlaubt Start erst beim nächsten echten Eingabegestus im Spiel; keine Umgehung der Autoplay-Vorgaben. Eine gespeicherte Stummschaltung bleibt stumm.
- Eigenes instrumentales 40-Sekunden-Stück »Ruhiger Stadtabend«, ein sanfter elektrischer Klavierklang, unaufdringlicher Bass, ruhige Begleitung. Originale eigene Komposition und Synthese, kein fremder Titel oder Modell-Abo. Kompakte lokale MP3-Datei (240.572 Bytes), einmal asynchron nach Freigabe geladen/decodiert; kein Download vor Aktivierung und keine Hintergrundmusik-Berechnung in jedem Frame. Lautstärke anfangs 45 %, Geräusche 100 % des bisherigen begrenzten Stadtton-Pegels. Bei Null sofort still.
- Hörbarere Fußschritte, näherer Verkehr, vorhandenes Motor-, Reifen-, Regen-, Tür-, Warn-, Signal- und Einsatzfahrzeug-Audio beibehalten. Stadtmusik verstummt beim Konzert, der Konzertpegel berücksichtigt die globale Musik/An-Aus-Wahl und seinen eigenen Slider. Stummschaltung und Tab-Hintergrund setzen die Ausgangspegel auf null, Rückkehr stellt zustimmungsgebunden wieder her.
- Keine Veränderungen an Weltgrafik, Kamera, Straßen, Fahrzeugphysik, Kollisionsregeln, Konten, Wirtschaft, Multiplayer oder Spielständen; keine Kosten.

## Prüfung und Grenzen

Die nativen Browser-Tests verwenden lokale Testkonten und echtes Chromium-WebAudio mit tatsächlichem Spielstart sowie Tastatur-/simulierter Touch-Geste. Die native Mischwellenform wird aufgenommen oder als Analyser-RMS gemessen. Keine echte Gerätelautsprecher- oder physische PC-FPS-Garantie. Die ursprüngliche Audiodatei ist über `scripts/render-city-music-v140.py` reproduzierbar; der Renderer verwendete die bestehende prozedurale Audio-Arbeitsweise und FFmpeg.

### Native Audio-Ergebnisse

Alle 125 CJS-Prüfungen im endgültigen Produktionsstand bestanden. In beiden echten Spielstarts (Desktop und simuliertes Touch) blieb der AudioContext vor dem Antippen unerstellt. Danach lief die native AudioContext-Wiedergabe. Die Figur ging mit der jeweiligen echten Eingabe 10,989 m und erzeugte jeweils drei native Fußschritt-Pufferquellen. Ein tatsächlicher Fahrzeugstart erzeugte den Motorpegel.

| Analyser-RMS | Desktop | Touch |
|---|---:|---:|
| Musik Standardpegel | .03120 | .03222 |
| Musik auf null; Geräusche | 0 / .00235 | 0 / .00155 |
| Geräusche auf null; Musik | 0 / .01785 | 0 / .04689 |
| Beide stumm beim Verlassen | 0 / 0 | 0 / 0 |
| Musik während Konzert; Konzert-RMS | 0 / .01287 | 0 / .01199 |
| Musik nach tatsächlichem Konzertausgang | .03768 | .03255 |
| Komplett stumm | 0 / 0 | 0 / 0 |

Die Werte Musik 50 % / Geräusche 80 % und Stummwahl blieben nach Neuladen exakt erhalten, ohne neuen AudioContext. Der isoliert im echten Spiel registrierte Audiocallback brauchte bei 40 Stichproben p95 .10 ms bzw. .10 ms; Max .20 ms bzw. .10 ms. Tatsächliche Browser-Rohaufnahmen im QA-Paket belegen nichtstummen Klang. Keine echte Lautsprecher- oder physische iPhone-Prüfung.

### Frame-Verhalten (separate Software-WebGL-Stichprobe)

Bei einem längeren kalten Test war der Fahrweg mit Ton nach 31 s erst 7,62 m von 8 m; einzelne Renderlücken bis 4,90 s bei insgesamt nur 1,50 ms Audiocallback-Zeit. Die bekannten großen Software-WebGL-Stillstände sind weiterhin vorhanden.

Der kürzere Desktop-Gegenversuch mit beiden Zuständen desselben Builds:

| Ton | Strecke | Erreicht | p95 / p99 / Max Frameabstand (ms) | Max Audiocallback (ms) |
|---|---|---:|---:|---:|
| an | Gehen | 4,32 m | 467 / 467 / 467 | .4 |
| an | Fahren | 4,27 m | 517 / 517 / 517 | 2.0 |
| aus | Gehen | 1,08 m (Timeout) | 4717 / 4717 / 4717 | .1 |
| aus | Fahren | 4,57 m | 3283 / 3283 / 3283 | .1 |

Die kleinen Stichproben und unterschiedlich kalten Renderzustände sind keine FPS-Vorhersage. Große Lücken treten auch ohne Ton auf; keine neue materielle Audiocallback-Last beobachtet. Die Ruckelursache auf dem physischen PC ist nicht behoben oder direkt überprüft. Die Tonfunktion ist unabhängig davon auf Desktop und simuliertem Touch nativ überprüft.
