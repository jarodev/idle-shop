# Spielkonzept – Idle Shop

## Vision

**Vom kleinen Hofladen zum großen Handelskonzern.** Ein entspanntes Idle-Manager-Spiel
(Shop-Management) im Browser: Du produzierst Waren auf deinem Hof, verkaufst sie in deinem
Laden, baust Sortiment und Laden aus und wächst über Personal und Filialen bis zum
Handelskonzern. Kluge Ausbauentscheidungen und ein wachsendes Sortiment sorgen für stetigen
Fortschritt.

## Elevator Pitch

> Du erbst einen kleinen Hofladen mit einem Apfelbaum. Mit jedem Klick erntest du die ersten
> Äpfel, bald übernehmen Bäume, Äcker und Hühnerställe die Arbeit. Du baust dein Sortiment aus,
> richtest deinen Laden ein, stellst Personal ein und eröffnest Filialen – bis aus dem Hofladen
> ein Handelskonzern wird, der die ganze Region beliefert.

## Kernloop

```text
   ┌──────────────┐     Waren     ┌───────────────┐    Umsatz   ┌───────────────┐
   │  Produktion  │ ────────────▶ │     Laden     │ ──────────▶ │  Investition  │
   │     Hof      │               │ Nachfrage,    │             │ Erzeuger,     │
   │              │ ◀──────────── │ Preis, Service│ ◀────────── │ Ausbau, Stufen│
   └──────────────┘   Ausbau      └───────────────┘   Budget    └───────────────┘
```

1. **Produzieren:** Erzeuger auf dem Hof liefern fortlaufend Waren ins Lager – auch ohne dein Zutun.
2. **Verkaufen:** Der Laden verkauft automatisch, was Lagermenge, Nachfrage und Preis zulassen.
3. **Investieren:** Mit dem Umsatz kaufst du neue Erzeuger, Ausbauten, Personal, Veredelung
   und (später) Filialen.
4. **Aufsteigen:** Steigender Gesamtumsatz schaltet neue Ausbaustufen und Inhalte frei.

### Zwei Säulen

| Säule | Rolle | Aktuell | Geplant |
| --- | --- | --- | --- |
| **Produktion** (Hof & Veredelung) | Liefert Waren | Erzeuger inkl. Getreidefeld; Kelterei (Apfelsaft), Käserei (Käse), Backstube (Brot) | Weitere Felder, Ställe, Gewächshäuser, Veredelungsketten und Zulieferer |
| **Laden** (Management) | Macht aus Waren Umsatz | Automatikverkauf, Nachfrage, phasenabhängige Marktpreise, Lagerplätze, Ausbauten, Kundentypen mit Stoßzeiten, Personal mit Umsatzbeteiligung | Service und weitere Managementsysteme |
| **Konzern** (M5) | Skaliert den Umsatz über Standorte | Filialen, Lieferverträge, Forschung, saisonale Events und Neugründung | Kartenstandorte, Rivalen, Cloud und Community |

### Aktives vs. passives Spiel

- **Passiv:** Alles läuft weiter, auch offline (in der Basisversion bis zu 8 Stunden).
- **Aktiv:** Ernten per Klick gibt früh einen Schub und bleibt als kleiner Booster nützlich.
  Später sollen weitere aktive Elemente dazukommen (z. B. Sonderaufträge, Aktionen rund um
  den Laden), ohne dass aktives Spielen Pflicht wird.

## Progression: Die Ausbaustufen

Die Stufe ergibt sich aus dem Gesamtumsatz (`totalEarned`, nicht aus dem aktuellen Bargeld).
Die Schwellen sind erste Platzhalter und werden im Balancing angepasst.

| Stufe | Name | Ab Gesamtumsatz | Idee / geplanter Inhalt |
| --- | --- | --- | --- |
| 0 | 🏡 Hofladen | 0 € | Start: Hofwaren, erstes Ernten, erste Erzeuger |
| 1 | 🎪 Wochenmarkt | 1.000 € | Schaltet 🍯 Honig, 🧃 Apfelsaft, den Bienenstock, die 🥤 Kelterei und 🎪 Marktbesucher frei |
| 2 | 🏪 Dorfladen | 25.000 € | Schaltet 🥛 Milch, 🌾 Getreide, 🍚 Mehl, 🧀 Käse, 🍞 Brot, 🍰 Kuchen, Milchkuh, 🚜 Getreidefeld, 🌾 Mühle, 🧈 Käserei, 🥖 Backstube, 🧁 Konditorei, 🍽️ Genießer und das Team (Verkäufer, Lagerist, Einkäufer) frei |
| 3 | 🏬 Stadtladen | 500.000 € | Schaltet 🥕 Gemüse, 🍅 Tomate, 🍾 Apfelessig, 🥣 Tomatensuppe, 🧂 Gewürze, 🫘 Kaffeebohnen, ☕ Röstkaffee, Gemüsegarten, Gewächshaus, Essigerei, Suppenküche, Rösterei, Großmarkt, Kaffeehandel und 🏙️ Stadtkunden frei |
| 4 | 🏢 Handelskette | 10 Mio. € | Filialen, Lagernetz-Forschung und Lieferverträge; dazu 🐟 Fisch, 🍣 Räucherfisch, 🍇 Trauben, 🍷 Wein, Fischhandel, Weinhandel, Räucherei und Weinkellerei |
| 5 | 🌍 Handelskonzern | 250 Mio. € | Verträge, Forschung und Neugründung; dazu 🌰 Kakaobohnen, 🍫 Schokolade, Kakaohandel und Schokoladenmanufaktur |

Beim Erreichen einer neuen Stufe erscheint eine Aufstiegs-Meldung mit den neu freigeschalteten
Waren, Betrieben, Kundentypen und Teamrollen. Weitere Belohnungen pro Stufe folgen mit den
nächsten Features (siehe [Roadmap](ROADMAP.md)).

## Wirtschaft (aktueller Stand)

Alle Werte stehen zentral in `src/game/content.ts`.

### Waren

| Ware | Basispreis | Grundnachfrage | Ab Stufe | Notiz |
| --- | --- | --- | --- | --- |
| 🍎 Äpfel | 1,50 € | 2 /s | Hofladen | Startware, auch per Ernten |
| 🥔 Kartoffeln | 3 € | 1,5 /s | Hofladen | Solides Mittelfeld |
| 🥚 Eier | 7,10 € | 1 /s | Hofladen | Hochwertigere Ware |
| 🍯 Honig | 10,20 € | 0,8 /s | 🎪 Wochenmarkt | Süßer Luxus mit Aufpreis |
| 🧃 Apfelsaft | 13,20 € | 0,12 /s | 🎪 Wochenmarkt | Veredelung: 3 🍎 → 1 🧃 (Kelterei) |
| 🥛 Milch | 22,30 € | 0,6 /s | 🏪 Dorfladen | Hochwertiger Ladenklassiker |
| 🌾 Getreide | 4,10 € | – | 🏪 Dorfladen | Reine Rohware für die Backstube |
| 🧀 Käse | 66 € | 0,18 /s | 🏪 Dorfladen | Veredelung: 2 🥛 → 1 🧀 (Käserei) |
| 🍞 Brot | 18,30 € | 0,3 /s | 🏪 Dorfladen | Veredelung: 2 🌾 → 1 🍞 (Backstube) |
| 🥕 Gemüse | 49 € | 0,5 /s | 🏬 Stadtladen | Erntefrische Spezialität |
| 🍾 Apfelessig | 42,50 € | 0,15 /s | 🏬 Stadtladen | Veredelung: 2 🧃 → 1 🍾 (Essigerei) |
| 🍅 Tomate | 9,20 € | 0,25 /s | 🏬 Stadtladen | Grundlage für Tomatensuppe |
| 🥣 Tomatensuppe | 35,50 € | 0,20 /s | 🏬 Stadtladen | Veredelung: 2 🍅 → 1 🥣 (Suppenküche) |
| 🧂 Gewürze | 33,50 € | 0,12 /s | 🏬 Stadtladen | Zulieferung über den Großmarkt |
| 🍚 Mehl | 8 € | – | 🏪 Dorfladen | Zulieferung über die Mühle, reine Rohware für die Konditorei |
| 🍰 Kuchen | 58 € | 0,24 /s | 🏪 Dorfladen | Veredelung: 2 🍚 Mehl → 1 🍰 (Konditorei) |
| 🫘 Kaffeebohnen | 12 € | – | 🏬 Stadtladen | Zulieferung über den Kaffeehandel, Rohware für die Rösterei |
| ☕ Röstkaffee | 84 € | 0,36 /s | 🏬 Stadtladen | Veredelung: 2 🫘 → 1 ☕ (Rösterei) |
| 🐟 Fisch | 20 € | – | 🏢 Handelskette | Zulieferung über den Fischhandel, Rohware für die Räucherei |
| 🍣 Räucherfisch | 135 € | 0,30 /s | 🏢 Handelskette | Veredelung: 2 🐟 → 1 🍣 (Räucherei) |
| 🍇 Trauben | 24 € | – | 🏢 Handelskette | Zulieferung über den Weinhandel, Rohware für die Weinkellerei |
| 🍷 Wein | 165 € | 0,28 /s | 🏢 Handelskette | Veredelung: 3 🍇 → 1 🍷 (Weinkellerei) |
| 🌰 Kakaobohnen | 35 € | – | 🌍 Handelskonzern | Zulieferung über den Kakaohandel, Rohware für die Manufaktur |
| 🍫 Schokolade | 280 € | 0,24 /s | 🌍 Handelskonzern | Veredelung: 3 🌰 → 1 🍫 (Schokoladenmanufaktur) |

Die Grundnachfrage ist der Ausgangswert des jeweiligen Hauptkundentyps; die tatsächliche
Nachfrage ergibt sich aus der Summe aller freigeschalteten Kundentypen (siehe unten) inklusive
Stoßzeiten. Gesperrte Waren werden weder produziert noch verkauft; im Laden erscheint ein
Hinweis, ab welcher Stufe sie verfügbar sind. Der Laden verkauft pro Ware höchstens die
Nachfrage pro Sekunde und nie mehr, als Produktion und Lager hergeben. Überschuss sammelt sich
im Lager an.

**Balancing-Ziel:** Ein Speedrun mit aktivem Ernten (ca. 5 Klicks/s) bis zu allen 16 Erfolgen
dauert für den bisherigen Umfang etwa 2 bis 2,5 Stunden; rein passives Spielen liegt in
derselben Größenordnung. Die Basispreise, Vertragsvergütungen sowie Filial- und
Forschungskosten sind darauf abgestimmt; die Veredelungskette Apfelsaft → Apfelessig bleibt
durch den angehobenen Essigpreis rentabel. Neue Inhalte dürfen den Speedrun verlängern – das
Richtziel ist keine Obergrenze.

**Verarbeitung zuerst:** Verarbeitungsbetriebe decken ihren Rohwarenbedarf zuerst aus der
laufenden Produktion und – solange nötig – aus dem Lager. Reicht die Produktion nicht, wird
das Lager vorrangig von den Betrieben geleert und der Laden erhält von dieser Rohware nichts.
Übersteigt die Produktion den Bedarf der Betriebe, geht der Überschuss wie gewohnt in den
Laden. Getreide ist reine Rohware und wird nur in der Backstube verarbeitet.

### Erzeuger

| Erzeuger | Ware | Ab Stufe | Startkosten | Kostenfaktor/Stufe | Menge/Stufe | Umsatz/Stufe (Start) |
| --- | --- | --- | --- | --- | --- | --- |
| 🌳 Apfelbaum | Äpfel | Hofladen | 15 € | ×1,15 | 0,5 /s | 0,75 €/s |
| 🌾 Kartoffelacker | Kartoffeln | Hofladen | 120 € | ×1,16 | 0,4 /s | 1,20 €/s |
| 🐔 Hühnerstall | Eier | Hofladen | 600 € | ×1,17 | 0,25 /s | 1,78 €/s |
| 🐝 Bienenstock | Honig | 🎪 Wochenmarkt | 1.200 € | ×1,18 | 0,22 /s | 2,24 €/s |
| 🐄 Milchkuh | Milch | 🏪 Dorfladen | 15.000 € | ×1,19 | 0,2 /s | 4,46 €/s |
| 🚜 Getreidefeld | Getreide | 🏪 Dorfladen | 1.200 € | ×1,18 | 0,4 /s | 1,64 €/s (Rohwert) |
| 🥬 Gemüsegarten | Gemüse | 🏬 Stadtladen | 120.000 € | ×1,2 | 0,15 /s | 7,35 €/s |

Kosten der nächsten Stufe: `Startkosten × Kostenfaktor^Stufe`. Die Stufe eines Erzeugers
richtet sich nach der Freischaltung seiner Ware.

### Veredelung (Verarbeitungsbetriebe)

| Betrieb | Rezept | Ab Stufe | Startkosten | Kostenfaktor/Stufe | Ausgang/Stufe | Rohwarenbedarf/Stufe |
| --- | --- | --- | --- | --- | --- | --- |
| 🥤 Kelterei | 3 🍎 → 1 🧃 | 🎪 Wochenmarkt | 2.000 € | ×1,75 | 0,2 🧃/s | 0,6 🍎/s |
| 🧈 Käserei | 2 🥛 → 1 🧀 | 🏪 Dorfladen | 12.000 € | ×1,85 | 0,15 🧀/s | 0,3 🥛/s |
| 🥖 Backstube | 2 🌾 → 1 🍞 | 🏪 Dorfladen | 3.000 € | ×1,80 | 0,3 🍞/s | 0,6 🌾/s |
| 🧁 Konditorei | 2 🍚 Mehl → 1 🍰 | 🏪 Dorfladen | 10.000 € | ×1,85 | 0,12 🍰/s | 0,24 Mehl/s |
| 🍶 Essigerei | 2 🧃 → 1 🍾 | 🏬 Stadtladen | 25.000 € | ×1,90 | 0,1 🍾/s | 0,2 🧃/s |
| 🍲 Suppenküche | 3 🍅 → 1 🥣 | 🏬 Stadtladen | 35.000 € | ×1,90 | 0,18 🥣/s | 0,54 🍅/s |
| 🔥 Rösterei | 2 🫘 → 1 ☕ | 🏬 Stadtladen | 32.000 € | ×1,85 | 0,16 ☕/s | 0,32 🫘/s |
| 🐟 Räucherei | 2 🐟 → 1 🍣 | 🏢 Handelskette | 180.000 € | ×1,85 | 0,18 🍣/s | 0,36 🐟/s |
| 🍷 Weinkellerei | 3 🍇 → 1 🍷 | 🏢 Handelskette | 250.000 € | ×1,85 | 0,16 🍷/s | 0,48 🍇/s |
| 🍫 Schokoladenmanufaktur | 3 🌰 → 1 🍫 | 🌍 Handelskonzern | 350.000 € | ×1,90 | 0,12 🍫/s | 0,36 🌰/s |

- Betriebe laufen mit voller Auslastung, solange Rohware aus Produktion und Lager verfügbar
  ist; sonst sinkt ihre Auslastung entsprechend (bzw. das Lager wird zuerst geleert).
- Der **Lagerist**-Bonus (+10 % Produktion) wirkt auch auf den Ausgang der Betriebe.
- Der **Einkäufer**-Rabatt gilt auch für die Bau- und Ausbaukosten der Betriebe.

### Zulieferer

Zulieferer liefern Waren, die nicht auf dem eigenen Hof erzeugt werden. Ihre Stufe erhöht die
Liefermenge; die Rohwaren der neuen Veredelungsketten sind mit `processingOnly` und
`supplierOnly` markiert und landen direkt in den Betrieben.

| Zulieferer | Ware | Ab Stufe | Startkosten | Kostenfaktor/Stufe | Menge/Stufe |
| --- | --- | --- | --- | --- | --- |
| 🏬 Großmarkt | 🧂 Gewürze | 🏬 Stadtladen | 40.000 € | ×1,85 | 0,12 /s |
| 🌾 Mühle | 🍚 Mehl | 🏪 Dorfladen | 8.000 € | ×1,85 | 0,24 /s |
| 🚢 Kaffeehandel | 🫘 Kaffeebohnen | 🏬 Stadtladen | 28.000 € | ×1,85 | 0,32 /s |
| ⚓ Fischhandel | 🐟 Fisch | 🏢 Handelskette | 150.000 € | ×1,85 | 0,36 /s |
| 🍇 Weinhandel | 🍇 Trauben | 🏢 Handelskette | 180.000 € | ×1,85 | 0,48 /s |
| 🌰 Kakaohandel | 🌰 Kakaobohnen | 🌍 Handelskonzern | 300.000 € | ×1,90 | 0,36 /s |

### Ausbauten

| Ausbau | Startkosten | Kostenfaktor/Stufe | Wirkung pro Stufe |
| --- | --- | --- | --- |
| 🛒 Verkaufstheke | 60 € | ×1,6 | +20 % Nachfrage (alle Waren) |
| 🏷️ Preisschild | 100 € | ×1,9 | +10 % Verkaufspreis (alle Waren) |
| 🧺 Erntekorb | 40 € | ×1,8 | +1 Apfel pro Ernte |
| 🏚️ Lagerhalle | 500 € | ×1,8 | +100 Lagerplätze |

Jeder Ausbau ist auf **Stufe 20** begrenzt; danach ist er vollständig ausgebaut und nicht mehr
kaufbar. Die Lagerkapazität beträgt 50 Plätze zu Beginn, plus 50 je Ausbaustufe und 100 je
Lagerhallen-Stufe. Die Forschung **Lagernetz** erhöht die zentrale Lagerkapazität um 10 % je
Stufe. Die Produktion stoppt nicht vollständig, wenn das Lager voll ist: Überschuss
wird verworfen, während Verkauf und vorrangige Veredelung weiterlaufen.

### Marktpreise

Der Verkaufspreis reagiert automatisch auf die Ladenphase: Vormittag 1×, Mittagsandrang 1,1×,
Feierabend-Andrang 1,2×. Preisschild und Qualitätsstufen wirken zusätzlich. Qualitätsstufen
werden je Ware freigeschaltet und lassen sich danach kostenlos wechseln (auch zurück auf
Standard), um Preis und Nachfrage zu steuern. Damit bleibt die Preiskurve nachvollziehbar und
synchron mit den Kundenstoßzeiten.

### Personal (Team)

Mitarbeiter werden ab dem 🏪 Dorfladen eingestellt; der Sicherheitsdienst kommt ab dem
🏙️ Stadtladen dazu. Sie kosten einmalig Geld und erhalten zusätzlich einen Anteil am Umsatz
als Lohn (Umsatzbeteiligung) – so bleibt die Kasse auch langfristig im Plus.

| Rolle | Ab Stufe | Startkosten | Kostenfaktor/Stufe | Wirkung pro Stufe | Lohn pro Stufe |
| --- | --- | --- | --- | --- | --- |
| 🧑‍💼 Verkäufer | 🏪 Dorfladen | 2.500 € | ×1,75 | +12 % Nachfrage | 5 % vom Umsatz |
| 📦 Lagerist | 🏪 Dorfladen | 3.000 € | ×1,80 | +10 % Produktion & Veredelung | 4 % vom Umsatz |
| 🧾 Einkäufer | 🏪 Dorfladen | 2.000 € | ×1,70 | −5 % Anschaffungskosten | 3 % vom Umsatz |
| 🛡️ Sicherheitsdienst | 🏙️ Stadtladen | 9.000 € | ×1,80 | +8 % Diebstahlschutz | 4 % vom Umsatz |

- Die **Lohnquote** ist die Summe der Lohnanteile aller Mitarbeiter und ist bei **70 %** des
  Umsatzes gedeckelt. `totalEarned` zählt weiterhin den Bruttoumsatz; die Kasse erhält den
  Umsatz abzüglich Löhne.
- Der **Einkäufer-Rabatt** wirkt auf Erzeuger, Verarbeitungsbetriebe, Ausbauten und weitere
  Einstellungen und ist bei **60 %** gedeckelt (mindestens 40 % der Kosten bleiben).
- Boni wirken dauerhaft und linear mit der Anzahl der Mitarbeiter.

### Ladendiebe & Sicherheit

Ab dem **🏙️ Stadtladen** (Stufe 3) versuchen Ladendiebe alle 60 Sekunden Spielzeit ihr Glück:

- **Risiko:** 40 % Basiswahrscheinlichkeit je Prüfung, gesenkt durch Diebstahlschutz.
- **Ziel:** Bei einem Diebstahl wird zufällig Lagerware **oder** Kassenumsatz gewählt
  (Fallback auf die andere Art, wenn nichts verfügbar ist).
- **Lagerdiebstahl:** 6–14 % des Bestands einer zufälligen verkaufbaren Ware mit Bestand.
- **Kassendiebstahl:** 12–24 Sekunden des aktuellen Bruttoumsatzes, begrenzt auf das
  vorhandene Geld.
- **Schutz:** `Schutz = min(85 %, 8 % × Sicherheitsdienst + 10 % × Alarmanlage)`. Risiko und
  Schaden werden mit `(1 − Schutz)` multipliziert.
- **Alarmanlage:** Ladenausbau ab Stadtladen (18.000 €, ×1,80, +10 % Schutz pro Stufe).
- **Sichtbarkeit:** Jeder Diebstahl erscheint als Live-Meldung; im Offline-Bericht werden
  Anzahl der Diebstähle, gestohlenes Geld und gestohlene Waren ausgewiesen. Beim Aufstieg zum
  Stadtladen weist die Aufstiegs-Meldung auf Ladendiebe und Sicherheitsmaßnahmen hin.

### Kundentypen & Stoßzeiten

Jeder Kundentyp kauft nur bestimmte Waren und hat eine bevorzugte Ladenphase (Stoßzeit), in
der er ×1,5 nachfragt. Der Kundenzyklus dauert 120 Sekunden und läuft kontinuierlich über die
Spielzeit:

| Phase | Zeitfenster im Zyklus | Stoßzeit für |
| --- | --- | --- |
| 🌤️ Ruhiger Vormittag | 0–40 s | – |
| 🌞 Mittagsandrang | 40–80 s | 🎪 Marktbesucher, 🏙️ Stadtkunden |
| 🌆 Feierabend-Andrang | 80–120 s | 🧑‍🌾 Stammkunden, 🍽️ Genießer |

| Kundentyp | Ab Stufe | Vorlieben (Basisnachfrage) | Stoßzeit |
| --- | --- | --- | --- |
| 🧑‍🌾 Stammkunden | Hofladen | 🍎 2/s, 🥔 1,5/s, 🥚 1/s, 🍞 0,3/s | 🌆 Feierabend ×1,5 |
| 🎪 Marktbesucher | 🎪 Wochenmarkt | 🍯 0,8/s, 🍎 0,4/s, 🥚 0,2/s, 🧃 0,12/s | 🌞 Mittag ×1,5 |
| 🍽️ Genießer | 🏪 Dorfladen | 🥛 0,6/s, 🍯 0,25/s, 🥚 0,2/s, 🍎 0,15/s, 🧃 0,15/s, 🧀 0,18/s, 🍞 0,12/s | 🌆 Feierabend ×1,5 |
| 🏙️ Stadtkunden | 🏬 Stadtladen | 🥕 0,5/s, 🥔 0,3/s, 🥛 0,25/s, 🍯 0,15/s, 🧃 0,2/s, 🧀 0,3/s, 🍞 0,25/s | 🌞 Mittag ×1,5 |

Die Nachfrage einer Ware ist die Summe über alle freigeschalteten Kundentypen; in deren
Stoßzeit wird ihr Beitrag mit dem Faktor multipliziert. Zusätzlich wirken die Nachfrage-Boni
aus Verkaufstheke und Verkäufer.

### Formeln

```text
Preis(Ware)          = Basispreis × (1 + 0,10 × Stufe Preisschild)
                       × Marktpreisphase × Qualitätsmultiplikator
Nachfrage(Ware)      = Σ Kundentyp-Nachfrage × Stoßzeitfaktor
                       × (1 + 0,20 × Stufe Verkaufstheke + 0,12 × Verkäufer)
Produktion(Ware)     = Σ (Stufe Erzeuger × Menge pro Stufe) × (1 + 0,10 × Lagerist)
                       (0 solange Ware gesperrt)
Ausgang(Betrieb)     = Stufe Betrieb × Ausgang pro Stufe × (1 + 0,10 × Lagerist)
Rohwarenbedarf       = Ausgang × Einsatz pro Ausgang
Auslastung(Betrieb)  = min(1, verfügbare Rohware / Rohwarenbedarf)
                       (zuerst Produktion, dann Lager; siehe „Verarbeitung zuerst“)
Lohnquote            = min(70 %, 0,05 × Verkäufer + 0,04 × Lagerist + 0,03 × Einkäufer)
Netto-Einnahmen      = Bruttoumsatz × (1 − Lohnquote)
Ernte pro Klick      = 1 + Stufe Erntekorb
Kosten(Stufe n)      = Startkosten × Kostenfaktor^n
                       × max(40 %, 1 − 0,05 × Einkäufer)
Freigeschaltet       = aktuelle Ausbaustufe ≥ unlockLevel
                       (Ware, Erzeuger, Betrieb, Teamrolle, Kundentyp)
Lagerkapazität       = (50 + 50 × Ausbaustufe + 100 × Stufe Lagerhalle
                        + 25 × Stufe Regale) × (1 + 0,1 × Forschung Lagernetz)
```

### Offline-Prinzip

- Beim Laden wird die Zeit seit dem letzten Speichern angerechnet, höchstens 8 Stunden.
- Die Simulation rechnet die Offline-Zeit in einem Schritt exakt aus (siehe
  [Architektur](ARCHITEKTUR.md)).
- Ab 5 Sekunden Abwesenheit mit Aktivität erscheint eine Zusammenfassung ("Willkommen zurück!")
  mit Netto-Verdienst, Umsatz, abgezogenen Löhnen sowie Diebstählen (Geld und Ware).
- Später kann die Offline-Dauer über Ausbauten (z. B. Lagerleiter, Nachtschicht) wachsen.

### Backup

- Über „Backup exportieren“ wird der aktuelle Spielstand als JSON-Datei heruntergeladen.
- Über „Backup importieren“ kann eine solche Datei eingelesen werden; ungültige oder
  beschädigte Dateien werden abgewiesen.

## Geplante Feature-Bausteine

Die Reihenfolge und Details stehen in der [Roadmap](ROADMAP.md). Kurzfassung:

1. **Sortiment & Ladenwirtschaft:** Waren über Stufen freischalten (erste Scheibe umgesetzt),
   Lagerkapazität und Regale, mehr Waren und Erzeuger, Rundungs- und Fortschrittsfeedback.
2. **Laden-Management & Team:** Personal mit Löhnen und Boni sowie Kundentypen mit Vorlieben und
   Stoßzeiten (erste Scheibe umgesetzt); als Nächstes Service und Atmosphäre, Ladenausbau,
   Marketing, Sonderaufträge und Events.
3. **Hofausbau & Veredelung:** Veredelung von Rohwaren zu höherwertigen Produkten (erste
   Scheibe umgesetzt: Apfelsaft, Käse, Brot in Kelterei, Käserei und Backstube inkl.
   Getreidefeld); als Nächstes Qualitätsstufen, weitere Betriebe, Veredelungsketten und
   Zulieferer.

### M4 – Erweiterte Hofproduktion

- **Gewächshaus:** Liefert ganzjährig Tomaten und erweitert die Hofproduktion.
- **Suppenküche:** Verarbeitet Tomaten zu Tomatensuppe als höherwertige Spezialität.
- **Großmarkt:** Liefert Gewürze als Ware, die nicht selbst auf dem Hof erzeugt wird.
- **Spezialitäten:** Tomatensuppe und Gewürze haben höhere Basispreise und eigene Nachfrage.
- **Veredelungsketten:** Apfelsaft wird über die Essigerei zu Apfelessig weiterverarbeitet.
- **Weitere Zulieferketten:** Mühle → Konditorei (Kuchen), Kaffeehandel → Rösterei
  (Röstkaffee), Fischhandel → Räucherei (Räucherfisch), Weinhandel → Weinkellerei (Wein)
  und Kakaohandel → Schokoladenmanufaktur (Schokolade).
4. **Filialen & Handelskonzern:** Filialen an verschiedenen Standorten,
   Lieferverträge, Forschung, saisonale Events und Neugründung.
5. **Langzeitmotivation & Politur:** Erfolge, Quests/Einstiegshilfe, Grafik und Sound,
   Barrierefreiheit, Mobile-Feinschliff, Export/Import.

### M3 – Ladenmanagement

- **Service & Atmosphäre:** Zwei ausbaubare Stufen verbessern die Kundenzufriedenheit.
  Zufriedenheit wirkt als Nachfrage-Multiplikator und ist auf 120 % gedeckelt.
- **Ladenausbau:** Fläche erhöht die Nachfrage, Regale erweitern die Lagerkapazität,
  eine moderne Kasse verbessert die Verkaufspreise und eine Alarmanlage schützt ab dem
  Stadtladen vor Ladendieben.
- **Ladendiebe:** Ab dem Stadtladen stehlen Ladendiebe zufällig Lagerware oder Kassenumsatz;
  Sicherheitsdienst und Alarmanlage senken Risiko und Schaden (siehe oben).
- **Marketingkampagnen:** Eine bezahlte Kampagne erhöht die Nachfrage für 120 Spielsekunden.
- **Warenrabatte:** Für jede verkäufliche Ware können Stärke und Dauer frei gewählt werden.
  Die Nachfrage steigt linear mit dem Rabatt und ist bei 75 % auf ×2 gedeckelt.
- **Produktionspause:** Erzeuger, Verarbeitungsbetriebe und Zulieferer können einzeln
  pausiert und wieder gestartet werden, ohne ihre Ausbaustufe zu verlieren.
- **Sonderaufträge:** Wiederholbare Aufträge verbrauchen Waren aus dem Lager, zahlen eine
  Vergütung und werden mit jeder Erfüllung größer und wertvoller.
- **Laden-Events:** Markttag und Dorffahrmarkt laufen in einem festen Zyklus und verbessern
  Nachfrage sowie Zufriedenheit ab Stadtladen.

### M5 – Konzernmechaniken

- **Filialen:** Jeder Standort besitzt eigene Nachfrage und einen Marktpreis-Multiplikator.
  Filialen verkaufen direkt aus dem zentralen Lager und teilen sich den Vorrat mit dem Laden;
  der Laden wird zuerst bedient.
- **Lieferverträge:** Wiederholbare Großkundenaufträge verbrauchen Waren aus dem zentralen
  Lager und zahlen eine feste Vergütung. Spätere Lieferungen werden größer und wertvoller.
- **Forschung:** Vier Technologien verbessern die zentrale Lagerkapazität (Lagernetz),
  den Filialumsatz, die Vertragsvergütung oder den Neugründungsbonus.
- **Saisonale Ereignisse:** Ein 600-Sekunden-Zyklus aktiviert Jahrmarkt oder Stadtfest und
  erhöht die Nachfrage. Ereignisse beginnen erst ab der Handelskette.
- **Neugründung:** Ab 250 Mio. € Gesamtumsatz kann der Fortschritt zurückgesetzt werden.
  Dabei bleiben Neugründungspunkte und ein dauerhafter Umsatzbonus erhalten.

### M6 – Quests, Erfolge & Präsentation

- **Einstiegshilfe:** Vier kurze Tutorial-Schritte führen von der ersten Ernte über den
  Erzeuger und Verkauf bis zum ersten Ausbau.
- **Quests:** Fortschrittsziele können nach Erfüllung Belohnungen holen.
- **Erfolge:** 17 langfristige Meilensteine werden separat freigeschaltet und belohnt – von
  Verkaufszahlen (100 bis 10.000 Waren) und Sortimentsqualität über Hofausbau, Team und
  Filialgründung bis zu Lieferverträgen, Forschung und 25 Mio. € Gesamtumsatz. Die
  abschließende Errungenschaft **Weltherrschaft** (1 Mio. €) setzt alle anderen Erfolge sowie
  alle Ausbauten auf Maximalstufe 20 voraus.
- **Präsentation:** Grafik/Sprites lassen sich ausblenden. Soundeffekte und Musik sind
  getrennt abschaltbar; Musik wird lokal mit Web Audio erzeugt und benötigt keine Dateien.

Weitere mögliche Erweiterungen stehen in der [Roadmap](ROADMAP.md) unter
„Erweiterungsmöglichkeiten nach M5“.

## Offene Designfragen

Diese Fragen entscheiden wir gemeinsam, bevor wir den jeweiligen Baustein umsetzen:

- **Tiefe der Produktion:** Soll der Schwerpunkt auf dem Laden-Management liegen, mit einer
  kompakten Hofproduktion als Zulieferer? Oder sollen Hofausbau und Veredelung (Saft, Käse,
  Brot) ein großer eigener Zweig werden?
- **Titel & Ton:** Working Title ist „Idle Shop“. Soll der Name bleiben? Ton: gemütlich-realistisch,
  humorvoll oder eher sachlich? Währung: Euro behalten?
- **Aktive Elemente:** Reicht Ernten als Klick-Booster, oder sollen aktive Aufgaben
  (Kundenwünsche, Aufträge, kleine Entscheidungen) dazukommen?
- **Lager & Preise:** Bekommt das Lager eine Kapazität? Sollen Spieler Preise selbst setzen
  können (mehr Tiefe) oder bleibt der Preis automatisch (entspannter)?
- **Optik:** Zunächst Emojis + CSS. Später eigene Illustrationen/Sprites, oder bleibt der
  reduzierte Stil?
- **Zahlenwachstum:** Klassisch exponentiell mit Kostensteigerung, oder zusätzlich weiche
  Bremsen (Nachfragegrenzen, Sättigung), damit die Kurve länger spannend bleibt?

## Leitplanken

- Jederzeit offline spielbar, kein Pay-to-Win, keine Werbung.
- Fortschritt ist auch in kurzen Sitzungen sichtbar; aktives Spielen beschleunigt, ist aber
  keine Pflicht.
- Spielstände überleben Updates (Versionierung und Migration von Anfang an).
- Inhalte werden datengetrieben gepflegt, damit neue Waren und Ausbauten schnell dazukommen.
