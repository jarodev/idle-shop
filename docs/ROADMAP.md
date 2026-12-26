# Roadmap – Idle Shop

Legende: ✅ fertig · 🔜 als Nächstes · 💡 geplant / noch zu besprechen

Die Reihenfolge ist ein Vorschlag. Wir entscheiden gemeinsam, welches Feature als Nächstes
entwickelt wird – jeweils mit kurzem Design-Check, dann Engine + Tests, UI und Doku.

## M0 – Projektfundament ✅

- [x] Vite + React + TypeScript, Vitest, ESLint, Build-Skripte
- [x] Spielkern getrennt von Oberfläche (`src/game/` ohne React/DOM)
- [x] Datengetriebene Inhalte (Waren, Erzeuger, Ausbauten, Ausbaustufen)
- [x] Zustandstypen, Startzustand, reine Simulationsfunktionen
- [x] Speichern/Laden mit Schema-Version, Validierung und `localStorage`
- [x] Offline-Fortschritt (Deckelung, Zusammenfassung)
- [x] Zahlen-, Geld- und Zeitformatierung (deutsch, kompakte Suffixe)
- [x] Unit-Tests für Engine, Save und Formatierung
- [x] Spielkonzept, Roadmap und Architektur dokumentiert

## M1 – Spielbare Hofladen-Basis ✅ (v0.1.0)

- [x] Drei Waren: Äpfel, Kartoffeln, Eier
- [x] Drei Erzeuger mit steigenden Kosten: Apfelbaum, Kartoffelacker, Hühnerstall
- [x] Drei Ausbauten: Verkaufstheke, Preisschild, Erntekorb
- [x] Automatischer Verkauf mit Nachfrage- und Lagerbegrenzung
- [x] Aktives Ernten pro Klick
- [x] Sechs Ausbaustufen (Hofladen → Handelskonzern) mit Fortschrittsanzeige
- [x] Kopfbereich mit Kasse, Einnahmen pro Sekunde, Stufe und Speicherstatus
- [x] Autosave (alle 10 s, beim Verlassen/Verstecken der Seite) + manuelles Speichern
- [x] „Neu starten“ mit Sicherheitsabfrage
- [x] „Willkommen zurück“-Meldung mit Offline-Übersicht
- [x] Responsive Oberfläche (Desktop & Mobil)

## M2 – Sortiment & Ladenwirtschaft 🔜

Ziel: Der Hofladen fühlt sich nach echtem Laden an und die ersten Ausbaustufen schalten
sichtbar neue Möglichkeiten frei.

**Erste Scheibe umgesetzt ✅**

- [x] Freischaltung von Waren und Erzeugern über Ausbaustufen (Bienenstock/Honig ab
      Wochenmarkt, Milchkuh/Milch ab Dorfladen, Gemüsegarten/Gemüse ab Stadtladen) inklusive
      „Gesperrt“-Hinweisen bei Erzeugern und einer Übersicht gesperrter Waren im Laden
- [x] Stufenaufstiegs-Meldung (Toast) mit den neu freigeschalteten Waren; Ausbaustufen-Liste
      zeigt die jeweiligen Neu-Freischaltungen
- [x] Fortschritt bei Freischaltungen sichtbar machen (gesperrte Erzeuger zeigen die nötige
      Stufe, neue Waren erscheinen automatisch im Laden)

**Weitere Scheiben umgesetzt ✅**

- [x] Lagerkapazität: globale Lagerplätze, aus Ausbaustufen und Lagerhallen-Ausbau
- [x] Automatische Marktpreise nach Ladenphase, zusätzlich zum Preisschild und Qualitätsbonus
- [x] Mehr Rückmeldung im UI („gleich geschafft“-Hinweise, Lageranzeige, Unlock-Animation)
- [x] Balancing-Pass für Lagerplätze, Marktpreis-Zuschläge und Ausbaukosten
- [x] Save-Schema v2 mit erster Migration (mit M3/M4 erweitert; M2-Lagerhalle auf v6)
- [x] Export/Import des Spielstands als Backup

## M3 – Laden-Management & Team 🔜

Ziel: Aus dem Automatikverkauf wird echtes Ladenmanagement.

**Erste Scheibe umgesetzt ✅ (Team + Kundentypen)**

- [x] Personal einstellen (Verkäufer, Lagerist, Einkäufer) ab Dorfladen mit
      Anschaffungskosten, Boni und Lohn als Umsatzbeteiligung (Lohnquote gedeckelt bei 70 %)
- [x] Kundentypen mit unterschiedlichen Vorlieben und Stoßzeiten (Stammkunden, Marktbesucher,
      Genießer, Stadtkunden) inklusive 120-Sekunden-Ladenphasenzyklus
- [x] Team- und Kundenwerte in Simulation, UI und Tests einbinden (TeamPanel mit Lohnquote,
      CustomerPanel mit Phase/Countdown/Stoßzeiten, Offline-Zusammenfassung mit Löhnen,
      abschnittsweise exakte Simulation für Ticks und Offline-Zeit)
- [x] Save-Schema v2 mit Migration für das Personal

**Weitere Scheiben umgesetzt ✅**

- [x] Service, Ladenatmosphäre und Kundenzufriedenheit
- [x] Marketing/Kampagnen für temporäre Nachfrage-Boosts
- [x] Sonderaufträge, Events und Belohnungen
- [x] Ladenausbau (Fläche, Regale, Kasse) mit sichtbarem Fortschritt
- [x] Warenrabatte mit frei wählbarer Stärke und Dauer; Nachfrage steigt bis ×2 bei 75 % Rabatt
- [x] Produktionspause für Erzeuger, Verarbeitungsbetriebe und Zulieferer
- [x] Ladendiebe ab Stadtladen: zufällige Diebstähle aus Lager oder Kasse alle 60 s Spielzeit,
      sichtbare Live-Meldungen, Sicherheitsdienst (Teamrolle) und Alarmanlage (Ladenausbau)
      als Schutz; Offline-Bericht weist Diebstähle aus
- [x] Save-Schema v10 mit Migrationen für Ladenmanagement, Aufträge und Warenrabatte; auf v16
      erweitert (Sicherheitsdienst, Alarmanlage)

## M4 – Hofausbau & Veredelung 🔜

Ziel: Die Produktionsseite wächst mit – vom Rohprodukt zum veredelten Hofprodukt.

**Erste Scheibe umgesetzt ✅ (Veredelung mit Kelterei, Käserei, Backstube + Getreidefeld)**

- [x] Getreidefeld als neuer Erzeuger und Getreide als reine Rohware (nur Veredelung)
- [x] Veredelung/Rezepte: Äpfel → Apfelsaft (Kelterei), Milch → Käse (Käserei),
      Getreide → Brot (Backstube)
- [x] Verarbeitungsbetriebe als eigene Ausbaustufen mit Rezept, Ausgangsmenge, Rohwarenbedarf
      und Einkäufer-Rabatt; Verarbeitung zuerst, Überschuss geht in den Laden
- [x] Neue Waren in Nachfrage der Kundentypen und Preisen eingebunden
- [x] Rezept- und Veredelungslogik in Engine, UI (`ProcessorsPanel`) und Tests inklusive
      abschnittsweiser Simulation, Tick-/Offline-Konsistenz, Löhnen und Lager-Leerlauf
- [x] Save-Schema v3 mit Migration für Verarbeitungsbetriebe; auf v4 erweitert (Qualitätsstufen)
- [x] Qualitätsstufen (Standard/Fein/Premium) für verkaufbare Waren ab Dorfladen: höherer
      Preis, geringere Nachfrage; in ShopPanel und Save-Schema v4 eingebunden

**Weitere Scheiben umgesetzt ✅**

- [x] Weitere Betriebe auf dem Hof: Gewächshaus mit Tomaten und Suppenküche
- [x] Spezialitäten mit höheren Preisen: Tomatensuppe und Gewürze
- [x] Zulieferer/Großeinkauf: Großmarkt liefert Gewürze
- [x] Veredelungsketten: Apfelsaft → Apfelessig über die Essigerei
- [x] Weitere Zulieferketten: Mühle → Konditorei (Kuchen), Kaffeehandel → Rösterei
      (Röstkaffee), Fischhandel → Räucherei (Räucherfisch), Weinhandel → Weinkellerei (Wein)
      und Kakaohandel → Schokoladenmanufaktur (Schokolade)
- [x] Save-Schema v9 mit Migration für Zulieferer; auf v15 erweitert (neue Waren, Betriebe,
      Zulieferer)

## M5 – Filialen & Handelskonzern ✅

Ziel: Vom einzelnen Laden zum Konzern.

- [x] Filialen an verschiedenen Standorten mit eigenen Märkten und Nachfragen
- [x] Filialen verkaufen direkt aus dem zentralen Lager und teilen sich den Vorrat mit dem Laden
- [x] Lagernetz-Forschung erweitert die zentrale Lagerkapazität
- [x] Verträge mit Lieferanten und Großkunden
- [x] Forschung/Technologien mit dauerhaften Verbesserungen
- [x] Prestige-Mechanik („Neugründung“ mit dauerhaften Boni)
- [x] Saisonale Ereignisse mit temporären Nachfrage-Boni

## Erweiterungsmöglichkeiten nach M5

Die folgenden Bausteine sind bewusst als Erweiterungen definiert und noch nicht umgesetzt:

- **Kartenbasierte Filialen:** Standorte auf einer Regionalkarte, unterschiedliche
  Transportzeiten, lokale Preise und Standortvorteile.
- **Vertrags-Varianz:** Qualitätsanforderungen, Laufzeiten, Mindestmengen,
  Strafzahlungen und wiederkehrende Großkundenaufträge.
- **Forschungsbaum:** Abhängigkeiten zwischen Technologien, alternative
  Forschungszweige und sichtbare langfristige Strategien.
- **Erweiterte Neugründung:** Mehrere Prestige-Währungen, wählbare Boni,
  Meilensteine und eine Option zum dauerhaften Zurücksetzen einzelner Systeme.
- **Wettbewerb & Saisons:** Rivalen mit eigener Marktanteilsentwicklung,
  saisonale Warenzyklen, Preiswettbewerb und zeitlich begrenzte Events.
- **Konzern-Management:** Abteilungen, Direktoren, Personalrotation,
  Delegation und automatische Entscheidungsregeln.
- **Online-/Community-Funktionen:** Cloud-Speicher, Ranglisten, Shared Contracts,
  Community-Ziele und optionaler Mehrspielermodus.
- **Content- und Mod-Unterstützung:** Datenpakete für neue Waren, Standorte,
  Verträge und Ereignisse mit validierten Schema-Versionen.
- **Barrierefreiheit & Präsentation:** Vollständige Tastatursteuerung,
  Screenreader-Texte, reduzierte Bewegung, alternative Farben und optionaler Sound.

## M6 – Politur & Langzeitmotivation 🔜

- [x] Erfolge und Quests/Einstiegshilfe (Tutorial-Schritte); 17 Erfolge inkl. Verkaufszahlen,
      Sortimentsqualität, Hofausbau, Team, Filiale, Liefervertrag, Forschung, 25 Mio. € Umsatz
      und „Weltherrschaft“ (alle anderen Erfolge beansprucht + alle Ausbauten auf Stufe 20)
- [x] Ausbaugrenze: Verkaufstheke, Preisschild, Erntekorb und Lagerhalle jeweils maximal Stufe 20
      (Save-Schema v18; zuvor Stufe 30 in v17)
- [x] Qualitätsstufen kostenlos zwischen freigeschalteten Stufen wechseln, inklusive zurück auf
      Standard (Save-Schema v19)
- [x] Balancing-Pass: Basispreise, Vertragsvergütungen, Filial- und Forschungskosten angepasst;
      Speedrun bis zu allen Erfolgen ca. 2–2,5 Stunden (Save-Schema v15)
- [x] Grafik/Sprites und Sound/Musik (optional, abschaltbar)
- [ ] Barrierefreiheit: Tastaturbedienung, reduzierte Bewegung, Kontraste
- [ ] Mobile-Feinschliff und Performance bei großen Zahlen
- [ ] Cloud-Speicher oder PWA-Installation
- [ ] Langzeittest mit großen Spielständen

## Arbeitsweise pro Feature

1. **Design klären:** kurzes gemeinsames Festlegen von Ziel, Regeln und offenen Fragen.
2. **Engine zuerst:** Daten/Datentypen, reine Logik, Tests (Vitest).
3. **UI:** Komponenten und Styles, im Browser prüfen (Buy/Ernten/Save/Offline).
4. **Absichern:** `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.
5. **Doku nachziehen:** Roadmap-Häkchen, ggf. Konzept/Architektur aktualisieren.

### Definition of Done

- Spielbarkeit im Browser geprüft, keine Konsolenfehler
- Typecheck, Lint, Tests und Build sind grün
- Neue Logik ist durch Tests abgedeckt
- Speicherstände bleiben gültig (Migration bedacht, Schema-Version erhöht, falls nötig)
- Doku (Konzept, Roadmap, Architektur) passt zum Stand
