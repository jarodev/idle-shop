# Idle Shop – Vom Hofladen zum Handelskonzern

Ein entspanntes Idle-Manager-Spiel im Browser: Du startest mit einem kleinen Hofladen,
produzierst Waren, verkaufst sie automatisch an deine Kunden und baust dein Geschäft
Schritt für Schritt bis zum Handelskonzern aus – mit wachsendem Sortiment, Ladenausbau,
Personal und Filialen.

> **Status: Hofausbau & Veredelung** – Grundgerüst, Spielkern, Speichern/Offline-Fortschritt,
> Hofladen-Loop, die erste Scheibe von M2 (neue Waren, Freischaltungen über Stufen und
> Aufstiegs-Meldung), M3 (Personal mit Umsatzbeteiligung und Kundentypen mit Stoßzeiten)
> sowie M4 (Kelterei, Käserei und Backstube mit Getreidefeld, plus Qualitätsstufen) stehen.
> Die weiteren Features entstehen Schritt für Schritt (siehe [Roadmap](docs/ROADMAP.md)).

## Schnellstart

Voraussetzung: Node.js mindestens v24 (getestet mit v26) und npm. Für Deployments ist
Node.js ≥ 24 über `package.json` (`engines.node`), `.nvmrc` und `.node-version` verpflichtend.

```bash
npm install
npm run dev
```

Danach im Browser die angezeigte Adresse öffnen (standardmäßig <http://localhost:5173>).

### Deployment

Jeder Push auf `main` baut und testet das Projekt automatisch mit Node.js 24 und veröffentlicht
`dist/` über den Workflow `.github/workflows/deploy-pages.yml` auf GitHub Pages. Dafür muss in
den Repository-Einstellungen unter **Settings → Pages → Source** die Option
**GitHub Actions** gewählt sein. Die veröffentlichte Seite liegt unter
<https://jarodev.github.io/idle-shop/>.

| Befehl              | Beschreibung                                   |
| ------------------- | ---------------------------------------------- |
| `npm run dev`       | Entwicklungsserver mit Hot Reload              |
| `npm run build`     | Typprüfung + Produktions-Build nach `dist/`    |
| `npm run preview`   | Produktions-Build lokal ansehen                |
| `npm test`          | Unit-Tests (Vitest) einmal ausführen           |
| `npm run test:watch`| Unit-Tests im Watch-Modus                      |
| `npm run typecheck` | TypeScript-Prüfung ohne Build                  |
| `npm run lint`      | ESLint-Prüfung                                 |

## Was schon funktioniert

- **Hofladen** mit zehn Waren (Äpfel, Kartoffeln, Eier, Honig, Apfelsaft, Milch, Getreide,
  Käse, Brot, Gemüse), die automatisch verkauft werden, begrenzt durch Nachfrage und
  Lagerbestand.
- **Sieben Erzeuger** (Apfelbaum, Kartoffelacker, Hühnerstall, Bienenstock, Milchkuh,
  Getreidefeld, Gemüsegarten), die pro Stufe mehr Ware liefern.
- **Veredelung ab Wochenmarkt/Dorfladen:** Kelterei (Äpfel → Apfelsaft), Käserei
  (Milch → Käse) und Backstube (Getreide → Brot) wandeln Rohware aus dem Lager in edlere
  Produkte um. Die Verarbeitung hat Vorrang vor dem Verkauf; Getreide wird nur verarbeitet.
- **Qualitätsstufen ab 🏪 Dorfladen:** Jede verkäufliche Ware kann auf „Fein“ (+25 % Preis,
  −10 % Nachfrage) oder „Premium“ (+60 % Preis, −25 % Nachfrage) aufgewertet werden; die
  Kosten steigen mit jeder Stufe. Freigeschaltete Stufen lassen sich jederzeit kostenlos
  wechseln, auch zurück auf „Standard“.
- **Freischaltungen über Ausbaustufen:** Honig, Apfelsaft und Kelterei ab Wochenmarkt;
  Milch, Getreide, Käse, Brot, Käserei, Backstube und Team ab Dorfladen; Gemüse ab
  Stadtladen – gesperrte Inhalte werden mit Hinweis angezeigt.
- **Vier Ausbauten** (Verkaufstheke, Preisschild, Erntekorb, Lagerhalle) mit dauerhaften
  Boni, jeweils bis zur Maximalstufe 20 ausbaubar.
- **Team ab 🏪 Dorfladen:** Verkäufer (mehr Nachfrage), Lagerist (mehr Produktion und
  Veredelung) und Einkäufer (Rabatt auf Anschaffungskosten) verstärken dauerhaft dein
  Geschäft. Der Lohn wird als Umsatzbeteiligung abgezogen (gedeckelt bei 70 %). Ab 🏙️
  Stadtladen schützt der **Sicherheitsdienst** zusätzlich vor Ladendieben.
- **Ladendiebe & Sicherheit ab 🏙️ Stadtladen:** Alle 60 Sekunden Spielzeit versuchen Diebe,
  Lagerware oder Kassenumsatz zu stehlen – sichtbar als Live-Meldung. Die **Alarmanlage**
  (Ladenausbau) und der Sicherheitsdienst senken Risiko und Schaden; der Offline-Bericht
  zeigt Diebstähle an.
- **Kundentypen mit Vorlieben & Stoßzeiten:** Stammkunden, Marktbesucher, Genießer und
  Stadtkunden kaufen unterschiedliche Waren; im 120-Sekunden-Zyklus wechseln ruhiger
  Vormittag, Mittagsandrang und Feierabend-Andrang mit Stoßzeiten (×1,5).
- **Aktives Ernten** per Klick als Starthilfe und Beschleuniger.
- **Sechs Ausbaustufen** vom Hofladen bis zum Handelskonzern (über den Gesamtumsatz), inklusive
  Aufstiegs-Meldung mit neu freigeschalteten Waren, Betrieben, Kunden und Teamrollen.
- **Automatisches Speichern** im Browser (`localStorage`, Schema-Version 19 mit Migration),
  inklusive „Neu starten“.
- **Offline-Fortschritt** von bis zu 8 Stunden mit „Willkommen zurück“-Zusammenfassung
  (inklusive Umsatz und abgezogener Löhne).
- **Responsive Oberfläche** und Unit-Tests für Spielkern, Speichern und Formatierung.

## Projektstruktur

```text
src/
  game/              Reine Spiellogik – kein React, kein DOM
    types.ts         Datentypen (GameState, Definitionen)
    content.ts       Waren, Erzeuger, Veredelung, Ausbauten, Personal, Kunden, Phasen, Stufen
    engine.ts        Simulation, Käufe, Ernten, Stufen, Offline-Fortschritt
    save.ts          Serialisierung, Validierung, localStorage
    format.ts        Deutsche Zahlen-, Geld- und Zeitformatierung
    *.test.ts        Unit-Tests (Vitest)
  ui/
    useGame.ts       React-Hook: Laden, Tick-Schleife, Aktionen, Autosave
    components/      Oberflächen-Bausteine (TopBar, ShopPanel, …)
  App.tsx            Zusammenbau der Oberfläche
  main.tsx           Einstiegspunkt
  styles.css         Gestaltung
docs/
  KONZEPT.md         Spielidee, Kernloop, Progression, offene Fragen
  ROADMAP.md         Meilensteine und Feature-Reihenfolge
  ARCHITEKTUR.md     Technik, Formeln, Erweitern, Konventionen
```

## Dokumentation

- [Spielkonzept](docs/KONZEPT.md) – Vision, Kernloop, Wirtschaft und offene Designfragen
- [Roadmap](docs/ROADMAP.md) – Meilensteine von der Basis bis zur Politur
- [Architektur](docs/ARCHITEKTUR.md) – Aufbau, Simulationsformeln, Speichern und Erweitern

## Nächste Schritte

Wir entwickeln die Features einzeln und stimmen jeweils zuerst das Design ab. Als Nächstes
bieten sich an: weitere Scheiben von Hofausbau & Veredelung (weitere Betriebe, Zulieferer,
Veredelungsketten), Laden-Management & Team (Service, Ladenausbau, Marketing) oder
Sortiment & Ladenwirtschaft (Lagerkapazität, mehr Waren). Details und weitere Ideen stehen in
der [Roadmap](docs/ROADMAP.md).
