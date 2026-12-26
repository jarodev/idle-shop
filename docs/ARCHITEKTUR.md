# Architektur – Idle Shop

## Ziele

- **Reine Spiellogik:** `src/game/` kennt weder React noch das DOM und ist vollständig testbar.
- **Datengetrieben:** Waren, Erzeuger, Verarbeitungsbetriebe (Veredelung), Qualitätsstufen,
  Ausbauten, Personal, Kundentypen, Ladenphasen und Stufen stehen als Daten in `content.ts`.
- **Deterministisch & exakt:** Die Simulation rechnet Zeitschritte abschnittsweise exakt aus –
  an Ereignisgrenzen (Phasenwechsel, Stufenschwelle, leeres Lager durch Verkauf oder vorrangige
  Verarbeitung) wird der Abschnitt geteilt. Dadurch liefern 100-ms-Ticks und Offline-Zeit
  dasselbe Ergebnis.
- **Robuste Spielstände:** Versioniertes Schema, Validierung beim Laden, Offline-Anrechnung.
- **Einfach erweiterbar:** Neue Inhalte und Features kommen über Typen + Inhaltsdaten + Logik dazu.

## Überblick

```text
┌─────────────────────────────── React-Oberfläche ───────────────────────────────┐
│  App.tsx  ──liest abgeleitete Werte──▶  TopBar / ShopPanel / ProducersPanel …  │
│     │                                                                         │
│     └── nutzt useGame()                                                       │
│            │  Aktionen: harvest(), buyProducer(), buyProcessor(),            │
│            │            buyUpgrade(), buyStaff(), resetGame()                │
│            │  Tick: alle 100 ms advance(state, dt)                            │
│            │  Autosave: alle 10 s + pagehide + visibilitychange               │
└────────────┼──────────────────────────────────────────────┬───────────────────┘
             ▼                                              ▼
      game/engine.ts (rein)                          game/save.ts
   advance, buy*, harvest, Stufen, Offline     serialize, parse, sanitize,
             │                                   loadGame/saveGame/clearGame
             ▼                                              │
      GameState (unveränderlich ersetzt)                    ▼
                                                  localStorage (Browser)
```

- Der Spielzustand lebt in `useGame` als React-State und wird bei jeder Änderung durch ein
  neues Objekt ersetzt (keine Mutation).
- Die UI liest den Zustand und berechnet Anzeigewerte über Hilfsfunktionen aus `engine.ts`
  (z. B. `priceOf`, `productionRate`, `totalIncomePerSecond`, `getStage`).
- `save.ts` ist ebenfalls browserfern testbar: `Storage` kann als Parameter übergeben werden.

## Verzeichnisse und Zuständigkeiten

| Datei / Ordner | Aufgabe |
| --- | --- |
| `src/game/types.ts` | ID-Typen, Definitions-Interfaces, `GameState` |
| `src/game/content.ts` | Alle Spielinhalte und Balance-Werte (inkl. Veredelung, Qualitätsstufen, Personal, Kunden, Phasen, Deckel), Konstanten |
| `src/game/engine.ts` | Startzustand, abgeleitete Werte, Flussberechnung, `advance`, Offline, Aktionen, Stufen |
| `src/game/save.ts` | `serializeSave`, `parseSave`, `sanitizeState`, Speicherfunktionen |
| `src/game/format.ts` | `formatNumber`, `formatMoney`, `formatDuration` … (deutsches Format) |
| `src/ui/useGame.ts` | Laden beim Start, Tick-Schleife, Autosave, Aktionen für React |
| `src/ui/components/` | `TopBar`, `ShopPanel`, `ProducersPanel`, `ProcessorsPanel`, `TeamPanel`, `ManagementPanel`, `UpgradesPanel`, `JourneyPanel`, `CustomerPanel`, `StageUpToast`, `TheftToast`, `OfflineModal` |
| `src/App.tsx` | Layout und Verdrahtung |
| `src/styles.css` | Komplettes Styling inkl. Responsive und `prefers-reduced-motion` |

## Spielzustand

```ts
interface GameState {
  money: number;                                // aktuelle Kasse
  totalEarned: number;                          // Brutto-Lebenszeit-Umsatz → Ausbaustufe
  stock: Record<GoodId, number>;                // Lagerbestand je Ware
  producers: Record<ProducerId, number>;        // Stufe je Erzeuger
  processors: Record<ProcessorId, number>;      // Stufe je Verarbeitungsbetrieb
  quality: Record<GoodId, number>;              // freigeschaltete Qualitätsstufe je Ware (0 = Standard)
  qualityActive: Record<GoodId, number>;        // aktuell gewählte Qualitätsstufe (0..quality)
  discounts: Record<GoodId, { percent: number; until: number }>;
  upgrades: Record<UpgradeId, number>;          // Stufe je Ausbau
  staff: Record<StaffId, number>;               // eingestellte Mitarbeiter je Rolle
  suppliers: Record<SupplierId, number>;        // Stufe je Zulieferer
  pausedProducers: Record<ProducerId, boolean>;
  pausedProcessors: Record<ProcessorId, boolean>;
  pausedSuppliers: Record<SupplierId, boolean>;
  management: Record<ShopManagementId, number>; // Service & Ladenausbau
  campaignUntil: number;                         // Ablaufzeit der Marketingkampagne
  activeOrder: { id: OrderId; deadline: number } | null;
  ordersCompleted: Record<OrderId, number>;
  branches: Record<BranchId, number>;           // Stufe je Filiale
  contracts: Record<ContractId, number>;        // erfüllte Lieferungen je Vertrag
  research: Record<ResearchId, number>;         // Stufe je Forschung
  prestige: { runs: number; points: number };   // Neugründungsfortschritt
  m6: {
    tutorialDismissed: boolean;
    claimedQuests: Record<QuestId, boolean>;
    claimedAchievements: Record<AchievementId, boolean>;
    settings: {
      graphicsEnabled: boolean;
      soundEnabled: boolean;
      musicEnabled: boolean;
    };
  };
  stats: { playTime: number; clicks: number; totalSold: number };
}
```

Abgeleitete Werte (Preis, Nachfrage, Produktion, Stufe, Fortschritt) werden **nicht**
gespeichert, sondern jederzeit aus Zustand + `content.ts` berechnet. Das verhindert
inkonsistente Spielstände.

## Simulation

### Laufender Tick

`useGame` ruft alle 100 ms `advance(prev, dt)` mit der vergangenen Echtzeit auf (gedeckelt
auf 8 Stunden, falls der Rechner z. B. im Ruhezustand war). Die Anzeige aktualisiert sich
dadurch flüssig, ohne dass die Simulation selbst zeitbasiert wäre.

### Abschnittsweise exakte Lösung in `advance`

Die zentrale Hilfsfunktion `computeFlows(state, stageLevel, phaseId, stock)` bestimmt für einen
Abschnitt die Flüsse aller freigeschalteten Waren. **Verarbeitung zuerst:** Jeder
Verarbeitungsbetrieb hat einen gewünschten Ausgang `O` und einen Rohwarenbedarf
`C = O × inputPerOutput`.

- **`Produktion ≥ C`:** Betriebe laufen voll und verbrauchen nur den laufenden Zufluss; der
  Überschuss `Produktion − C` steht dem Laden zur Verfügung.
- **`Produktion < C` und Lager > 0:** Betriebe laufen voll und zehren zusätzlich am Lager
  (`(C − Produktion)/s`). Der Laden erhält von dieser Rohware nichts, solange das Lager
  reicht.
- **`Produktion < C` und Lager = 0:** Auslastung `Produktion / C`; Betriebe und Laden
  verbrauchen die laufende Produktion, der Laden erhält nichts.

Danach gilt für jede Ware mit Zufluss `A` (Produktion + Veredelungsausgang bzw. Überschuss der
Rohware) und Gesamtnachfrage `D`: Die Nachfrage setzt sich aus Laden und Filialen zusammen.
Bedient wird zuerst der Laden, danach die Filialen in Definitionsreihenfolge. Reicht der
Zufluss bei leerem Lager nicht für die gesamte Nachfrage, wird er in dieser Reihenfolge verteilt.

```text
Lageränderung = A − Verkauf
Verkauf       = min(Nachfrage, A + verfügbares Lager)
```

Mit `A` = Zufluss/s, `D` = Nachfrage/s, `S` = Lager zu Beginn, `T` = Abschnittslänge:

- **Fall `A ≥ D`:** Die Nachfrage wird voll bedient, Überschuss landet im Lager:
  `Verkauf = D·T`, `Lager' = S + (A − D)·T`.
- **Fall `A < D`:** Das Lager füllt die Lücke, bis es leer ist (`t_leer = S / (D − A)`):
  - `T ≤ t_leer`: `Verkauf = D·T`, `Lager' = S − (D − A)·T`.
  - `T > t_leer`: `Verkauf = D·t_leer + A·(T − t_leer)`, `Lager' = 0`.

Waren mit `processingOnly: true` (Getreide) haben keine Laden-Nachfrage (`D = 0`) und werden
nur verarbeitet.

**Qualitätsstufen:** Jede verkäufliche Ware hat eine freigeschaltete Qualitätsstufe
(`quality`: 0 = Standard, 1 = Fein, 2 = Premium) und eine aktuell gewählte Stufe
(`qualityActive`, nie höher als die freigeschaltete Stufe). Jede aktive Stufe ändert Preis
(`priceMultiplier`) und Nachfrage (`demandMultiplier`) der Ware. `computeFlows` bezieht beide
Faktoren in die Berechnung von `price` und `demand` ein. Freigeschaltete Stufen lassen sich
kostenlos wechseln (`setQuality`), ohne Fortschritt oder bereits bezahlte Stufen zu verlieren.
Getreide (`processingOnly`) hat keine Qualitätsstufe.

Innerhalb eines Abschnitts sind Produktion, Veredelung, Nachfrage und Preis konstant.
`advance` teilt den Zeitschritt an folgenden **Ereignisgrenzen** in Abschnitte:

- Wechsel der Ladenphase (Stoßzeit ändert die Nachfrage),
- Erreichen der nächsten Ausbaustufe (neue Kunden/Waren/Betriebe),
- Leerlaufen des Lagers einer Ware durch Verkauf oder vorrangige Verarbeitung (`t_leer`),
- Auffüllen der globalen Lagerkapazität (danach wird Überschuss verworfen),
- Ende des Zeitschritts.

Jeder Abschnitt wird mit den obigen Gleichungen exakt berechnet; der Umsatz ist
`Verkauf × Preis`. Davon werden die Löhne als Anteil `wageShare` abgezogen: Die Kasse erhält
`Umsatz × (1 − Lohnquote)`, `totalEarned` steigt um den Bruttoumsatz. `SimulationSummary`
weist `moneyEarned` (netto) und `wagesPaid` getrennt aus; `goodsProduced` enthält auch die
Ausgangsmenge der Veredelung. Die Gleichungen und die Tick-/Offline-Konsistenz sind in
`engine.test.ts` abgedeckt.

### Veredelung

- `PROCESSORS` definiert je Betrieb `inputGoodId`, `outputGoodId`, `inputPerOutput`,
  `baseOutputRate`, Kosten und `unlockLevel`.
- `processorOutputRate` liefert die maximale Ausgangsmenge (Stufe × `baseOutputRate` ×
  Produktions-Multiplikator inkl. Lagerist), `processorInputRate` den zugehörigen
  Rohwarenbedarf, `processorActualOutput` den tatsächlich möglichen Ausgang (durch Rohware
  begrenzt), `processedOutputRate`/`supplyRate` die laufende Erzeugung einer Ware.
- `processorCost`, `canBuyProcessor` und `buyProcessor` behandeln Bau und Ausbau; der
  Einkäufer-Rabatt wirkt über `costMultiplier`.
- `getreide`, `mehl`, `kaffeebohnen`, `fisch`, `trauben` und `kakaobohnen` sind mit
  `processingOnly` markiert und erscheinen im Laden als „Nur Veredelung“.
- `SUPPLIERS` liefert Waren ohne eigenen Erzeuger. `supplierRate` wird in
  `rawProductionRate` als laufender Zufluss berücksichtigt; `supplierOnly` kennzeichnet
  solche Waren, damit sie nicht fälschlich als Hofproduktion erscheinen. Zulieferer können
  eigenständige Verkaufswaren (z. B. Gewürze) oder Rohwaren für eine Veredelungskette
  liefern (`muehle` → `mehl` → `konditorei` → `kuchen`, `kaffeehandel` → `roestkaffee`,
  `fischhandel` → `raeucherfisch`, `weinhandel` → `wein`, `kakaohandel` → `schokolade`).
- `toggleProducerPause`, `toggleProcessorPause` und `toggleSupplierPause` wechseln
  die Pause einzelner Produktionswege. Pausierte Einheiten liefern 0, behalten aber
  ihre Stufe und können jederzeit wieder gestartet werden.
- Das Gewächshaus erzeugt Tomaten, die Suppenküche verarbeitet sie zu Tomatensuppe.
  Apfelsaft → Apfelessig bleibt ein Beispiel für eine mehrstufige Veredelungskette.

### Ladenphasen & Kundentypen

- `SHOP_PHASES` definiert drei Phasen in einem 120-Sekunden-Zyklus (`CUSTOMER_CYCLE_SECONDS`):
  Ruhiger Vormittag (0–40 s), Mittagsandrang (40–80 s), Feierabend-Andrang (80–120 s).
- `getShopPhase(playTime)` und `getTimeUntilNextPhase(playTime)` werten `stats.playTime` aus;
  die aktuelle Phase wird also nicht gespeichert.
- `CUSTOMER_TYPES` enthält je Kundentyp `unlockLevel`, `demand` je Ware und optional `peak`
  (Phase + Multiplikator). `baseCustomerDemand` summiert alle freigeschalteten Kundentypen für
  eine Ware im aktuellen Zeitfenster, `demandRate` multipliziert mit dem Nachfrage-Bonus.
- `activeCustomerPeaks` liefert die Kundentypen, die gerade Stoßzeit haben (für `CustomerPanel`).

### M3 – Ladenmanagement

- `SHOP_MANAGEMENT` definiert Service, Atmosphäre, Fläche, Regale und Kasse.
  `buyShopManagement` prüft Freischaltung, Geld und Kosten; `shopManagementCost`
  berücksichtigt den Einkäufer-Rabatt.
- `customerSatisfaction` kombiniert Service und Atmosphäre und ist auf 120 % gedeckelt.
- `managementDemandMultiplier` kombiniert Zufriedenheit, Fläche, aktive Kampagne und
  Laden-Events. `demandRate` und `computeFlows` verwenden diesen Faktor.
- `startCampaign` setzt `campaignUntil` auf Spielzeit + 120 Sekunden und kostet 500 €.
- `startDiscount(state, goodId, percent, durationSeconds)` startet einen Rabatt.
  Prozent ist auf 75 % und die Dauer auf 3600 Spielsekunden begrenzt.
  `discountPriceMultiplier` senkt den Preis entsprechend, `discountDemandMultiplier`
  steigt linear auf ×2 bei 75 % Rabatt. `advance` teilt den Zeitschritt am Ablaufdatum.
- `ORDERS` definiert Sonderaufträge mit Ware, Menge, Vergütung und Frist.
  `acceptOrder` startet einen Auftrag, `completeOrder` verbraucht die Ware und vergütet ihn.
  Abgelaufene Aufträge werden beim Fortschreiten der Simulation entfernt.
- `MANAGEMENT_EVENTS` läuft in einem festen 600-Sekunden-Zyklus und wirkt ab Stadtladen.

### M5 – Konzern

- `BRANCHES` definiert Standort, Freischaltung, Kosten, Nachfrageprofil und Marktpreis.
- Filialen verkaufen direkt aus dem zentralen Lager und konkurrieren mit dem Laden um Vorrat;
  `computeFlows` bedient zuerst den Laden und verteilt den Rest auf die Filialen.
  `branchIncomeRate` weist das theoretische Filialumsatz-Potenzial bei voller Bedienung aus.
- `CONTRACTS` definiert wiederholbare Lieferungen. `deliverContract` verbraucht die
  Grundmenge aus dem zentralen Lager und zahlt die Vertragsvergütung.
- `RESEARCH` enthält vier lineare Technologien: Lagernetz (zentrale Lagerkapazität),
  Filialumsatz, Vertragsvergütung und Neugründungsbonus.
- `prestigeReset` setzt den Spielstand zurück und erhält Neugründungspunkte; der
  dauerhafte Bonus steigt pro Punkt um 5 %.
- `MARKET_EVENTS` läuft in einem 600-Sekunden-Zyklus. Ereignisse wirken erst ab der
  Handelskette und erhöhen die zentrale sowie die Filialnachfrage.

### M6 – Quests, Erfolge & Präsentation

- `QUESTS`, `ACHIEVEMENTS` und `TUTORIAL_STEPS` stehen datengetrieben in `content.ts`.
- `questProgress`, `achievementProgress` und `tutorialStep` berechnen Fortschritt aus
  `GameState` und geben Werte zwischen 0 und 1 zurück. `ProgressTarget` umfasst `clicks`,
  `totalSold`, `totalEarned`, `producerLevels`, `upgradeLevels`, `qualityLevels`,
  `staffLevels`, `branchLevels`, `contractDeliveries` und `researchLevels`.
- `ACHIEVEMENTS` enthält 17 Ziele von der ersten Ernte bis zu 25 Mio. € Gesamtumsatz sowie
  **Weltherrschaft** (1 Mio. € Belohnung); `claimQuest` und `claimAchievement` prüfen
  Erfüllung, schreiben nur einmal eine Belohnung gut und verändern den Zustand
  unveränderlich. `achievementProgress` hat für `weltherrschaft` eine Sonderlogik: Der
  Fortschritt ist `min(Anteil beanspruchter anderer Erfolge, Ausbaustufen / (Ausbauten ×
  MAX_UPGRADE_LEVEL))` und erreicht 1 erst, wenn alle anderen Erfolge beansprucht und alle
  Ausbauten auf Stufe 20 sind.
- Ausbauten sind auf `MAX_UPGRADE_LEVEL = 20` begrenzt (`content.ts`). `upgradeCost` liefert
  auf Maximalstufe `Infinity`; `isUpgradeMaxed`, `canBuyUpgrade` und `buyUpgrade` blockieren
  weitere Käufe. `UpgradesPanel` zeigt „Stufe x / 20“ und „Maximalstufe erreicht“.
- `M6Panel` zeigt Tutorial, Quests, Erfolge und Präsentationseinstellungen.
- `presentationAudio` erzeugt Soundeffekte und eine kleine Ambient-Melodie über Web Audio.
  Sound und Musik sind getrennt abschaltbar. Grafik/Sprites werden über
  `app--graphics-off` deaktiviert.

### Abgeleitete Formeln

```text
Preis(Ware)        = Basispreis × (1 + Σ effectPerLevel der Ausbauten mit Effekt priceMultiplier)
                    × Marktpreisphase (1× / 1,1× / 1,2×)
                    × Qualitätsmultiplikator
                    × Warenrabatt (80 % während des Rabatts)
Nachfrage(Ware)    = baseCustomerDemand(Ware, playTime)
                     × (1 + Σ effectPerLevel Ausbauten mit Effekt demandMultiplier
                          + Σ effectPerLevel Personal mit Effekt demandMultiplier)
                     × Warenrabatt (1,5× während des Rabatts)
                     × Kundenzufriedenheit × Kampagnenfaktor × Laden-Event
                     × (1 + Ladenfläche)
Produktion(Ware)   = Σ Stufe(Erzeuger) × baseRate
                     × (1 + Σ effectPerLevel Personal mit Effekt productionMultiplier)
                     (0 wenn gesperrt)
Ausgang(Betrieb)   = Stufe(Betrieb) × baseOutputRate
                     × (1 + Σ effectPerLevel Personal mit Effekt productionMultiplier)
Rohwarenbedarf     = Ausgang(Betrieb) × inputPerOutput
Auslastung(Betrieb)= min(1, verfügbare Rohware / Rohwarenbedarf)  (siehe oben)
Lohnquote          = min(MAX_WAGE_SHARE, Σ Mitarbeiter × wageSharePerLevel)
Kosten(Stufe n)    = baseCost × costGrowth^n
                     × max(1 − MAX_COST_DISCOUNT, 1 − Σ effectPerLevel Personal mit Effekt costDiscount)
Netto-Einnahmen/s  = Bruttoumsatz/s × (1 − Lohnquote)
Ernte              = BASE_CLICK_YIELD + Σ effectPerLevel der Ausbauten mit Effekt clickYield
Lagerkapazität     = (50 + 50 × Ausbaustufe + 100 × Stufe Lagerhalle
                      + 25 × Stufe Regale)
                     × (1 + Σ Forschung effectPerLevel storageCapacityMultiplier)
Filialumsatz-Potenzial/s
                   = Σ Filialstufe × Nachfrageprofil(Ware) × Marktpreis(Ware)
                     × Marktpreis-Multiplikator(Filiale)
                     × (1 + Forschung branchIncomeMultiplier)
                     × Neugründungsbonus
                     (tatsächlich verfügbar begrenzt durch das zentrale Lager)
Vertragsvergütung  = Grundvergütung × (1 + erfüllte Lieferungen)
                     × (1 + Forschung contractRewardMultiplier)
Neugründungsbonus  = 1 + 0,05 × Punkte + Forschung prestigeMultiplier
Zufriedenheit      = min(120 %, 100 % + 5 % × Service + 3 % × Atmosphäre)
Kampagne           = 150 % Nachfrage für 120 Spielsekunden nach Start
Stufe              = höchste Ausbaustufe mit threshold ≤ totalEarned
Freigeschaltet     = Stufe ≥ unlockLevel (Ware, Betrieb, Teamrolle, Kundentyp)
```

### Freischaltungen

- Jede Ware hat in `content.ts` ein `unlockLevel` (Ausbaustufe, ab der sie verfügbar ist).
- `isGoodUnlocked(state, goodId)` und `isProducerUnlocked(state, producerId)` leiten daraus
  ab, was verfügbar ist; ein Erzeuger ist frei, sobald seine Ware frei ist.
- `advance` überspringt gesperrte Waren (weder Produktion noch Verkauf), `productionRate`,
  `incomeRate` und `producerOutput` liefern für gesperrte Waren 0.
- `buyProducer` verweigert Käufe gesperrter Erzeuger und gibt den Zustand unverändert zurück.
- Verarbeitungsbetriebe haben ein `unlockLevel` (Kelterei ab Wochenmarkt; Käserei,
  Backstube und Konditorei ab Dorfladen; Essigerei, Suppenküche und Rösterei ab Stadtladen;
  Räucherei und Weinkellerei ab Handelskette; Schokoladenmanufaktur ab Handelskonzern);
  `isProcessorUnlocked` und `processorsUnlockedAt(level)` steuern Freischaltung und Anzeige.
  Ein Betrieb läuft nur, wenn zusätzlich seine Rohware frei ist.
- Qualitätsstufen (Standard/Fein/Premium) werden ab Dorfladen für verkäufliche Waren freigeschaltet;
  `isQualityUnlocked`, `qualityLevel`, `qualityTier`, `qualityCost` und `buyQuality` steuern sie.
  Qualitätsstufen beeinflussen Preis und Nachfrage der Waren.
- Personalrollen haben ein `unlockLevel` (Verkäufer, Lagerist und Einkäufer ab Dorfladen;
  Sicherheitsdienst ab Stadtladen); `isStaffUnlocked` und `staffUnlockedAt(level)` steuern
  Freischaltung und Anzeige.
- Ladenausbauten (`SHOP_MANAGEMENT`) haben ein `unlockLevel`; die Alarmanlage ist ab
  Stadtladen verfügbar.
- Kundentypen haben ein `unlockLevel`; `isCustomerTypeUnlocked` und
  `customersUnlockedAt(level)` steuern, wer mitspielt.
- `goodsUnlockedAt(level)`, `processorsUnlockedAt(level)`, `staffUnlockedAt(level)` und
  `customersUnlockedAt(level)` liefern die Neuigkeiten einer Stufe – genutzt von
  `JourneyPanel` und `StageUpToast`.
- Der Stufenaufstieg wird im `useGame`-Reducer erkannt: Steigt `getStage(game).level` nach
  einem Tick, wird die neue Stufe als `stageUp` gesetzt und der Toast angezeigt.
- Bestehende Spielstände älterer Versionen bleiben gültig: `migrateState` ergänzt `staff`
  (v1 → v2) und `processors` (v2 → v3); `sanitizeState` füllt fehlende Waren, Erzeuger,
  Betriebe, Ausbauten und Mitarbeiter mit 0 auf.

`effectPerLevel` ist ein Faktor-Zuschlag (0,1 = +10 %). Ausbau-Effektarten stehen in
`UpgradeEffect` (`priceMultiplier`, `demandMultiplier`, `clickYield`), Personal-Effektarten in
`StaffEffect` (`demandMultiplier`, `productionMultiplier`, `costDiscount`). Neue Effektarten
werden in `totalUpgradeEffect`/`totalStaffEffect`, in den Formeln und in der UI ergänzt.

### Aktionen

- `harvest(state)` legt `clickYield(state)` Äpfel ins Lager und erhöht den Klick-Zähler.
- `buyProducer(state, id)`, `buyProcessor(state, id)`, `buyQuality(state, goodId)`,
  `setQuality(state, goodId, level)`, `buyUpgrade(state, id)` und `buyStaff(state, id)` prüfen
  Freischaltung und Kosten und geben bei ungültiger Aktion **denselben** Zustand zurück.
- `canBuyProducer`/`canBuyProcessor`/`canBuyQuality`/`canSetQuality`/`canBuyUpgrade`/`canBuyStaff`
  kapseln die Prüfung für die UI; die Kosten berücksichtigen den Einkäufer-Rabatt.
- Alle Aktionen liefern ein neues `GameState`-Objekt; Eingaben werden nie mutiert.

### Offline-Fortschritt

`simulateOffline(state, elapsedSeconds)`:

1. `elapsed` auf ≥ 0 und endliche Zahl bereinigen (sonst 0).
2. `applied = min(elapsed, OFFLINE_CAP_SECONDS)` (8 Stunden).
3. `advance(state, applied)` liefert neuen Zustand + Zusammenfassung
   (`moneyEarned` netto, `wagesPaid`, `goodsProduced` inkl. Veredelung, `goodsSold` je Ware,
   `thefts`, `stolenMoney`, `stolenGoods`, `theftEvents`); Löhne, Ladenphasen, vorrangige
   Verarbeitung, Qualitätsstufen (Preis-/Nachfragefaktor) und Diebstähle laufen dabei genauso
   wie im laufenden Tick.
4. `capped = elapsed > applied`.

Beim Laden gilt `elapsed = max(0, (now − savedAt) / 1000)`. Eine „Willkommen zurück“-Meldung
wird nur angezeigt, wenn `elapsed ≥ OFFLINE_REPORT_THRESHOLD_SECONDS` (5 s) **und** in der
Abwesenheit etwas verdient oder produziert wurde.

## Speicherung

Schlüssel: `idle-shop.save` in `localStorage`. Format:

```json
{
  "schemaVersion": 16,
  "savedAt": 1797927914370,
  "state": {
    "money": 12.5,
    "totalEarned": 30,
    "stock": {
      "apfel": 2, "kartoffel": 0, "ei": 0, "honig": 0, "apfelsaft": 0,
      "milch": 0, "getreide": 0, "kaese": 0, "brot": 0, "apfelessig": 0, "gemuese": 0
    },
    "quality": { "apfel": 0, "kartoffel": 0, "ei": 0, "honig": 0, "apfelsaft": 0, "milch": 0, "getreide": 0, "kaese": 0, "brot": 0, "gemuese": 0 },
    "producers": {
      "apfelbaum": 1, "acker": 0, "huehnerstall": 0, "bienenstock": 0,
      "milchkuh": 0, "getreidefeld": 0, "gemuesegarten": 0
    },
    "processors": { "kelterei": 0, "kaeserei": 0, "backstube": 0, "essigerei": 0, "konditorei": 0, "roesterei": 0 },
    "upgrades": { "verkaufstheke": 0, "preisschild": 0, "erntekorb": 0, "lagerhalle": 0 },
    "staff": { "verkaeufer": 0, "lagerist": 0, "einkaeufer": 0, "sicherheitsdienst": 0 },
    "suppliers": { "grossmarkt": 0, "muehle": 0, "kaffeehandel": 0, "fischhandel": 0, "weinhandel": 0, "kakaohandel": 0 },
    "management": {
      "service": 0, "atmosphere": 0, "area": 0, "shelves": 0, "cashRegister": 0, "alarmSystem": 0
    },
    "campaignUntil": 0,
    "activeOrder": null,
    "ordersCompleted": { "dorffest": 0, "bistro": 0, "feinkost": 0 },
    "branches": { "regionalmarkt": 0, "hafenstadt": 0, "hauptstadt": 0 },
    "contracts": {
      "apfelgrosskunde": 0, "hofkaesevertrag": 0, "edelwarenvertrag": 0
    },
    "research": {
      "logistik": 0, "marketing": 0, "vertragswesen": 0, "unternehmenswissen": 0
    },
    "prestige": { "runs": 0, "points": 0 },
    "stats": { "playTime": 42.1, "clicks": 8, "totalSold": 15 }
  }
}
```

- Gespeichert wird alle 10 Sekunden, beim Verstecken des Tabs (`visibilitychange`), beim
  Verlassen der Seite (`pagehide`) und über den Button „Speichern“.
- `sanitizeState` baut aus beliebigen Daten einen gültigen Zustand: fehlende Felder werden mit
  Startwerten aufgefüllt, negative/ungültige Zahlen bereinigt, Stufen auf ganze Zahlen ≥ 0
  gebracht, unbekannte Felder ignoriert.
- `parseSave` weist kaputtes JSON, Nicht-Objekte, fehlende Zustände und Schemaversionen aus der
  Zukunft (`> SAVE_SCHEMA_VERSION`) ab. `savedAt` aus der Zukunft wird auf `now` begrenzt.
- `saveGame` fängt Speicherfehler ab und meldet sie als `false` (UI: „Speichern nicht möglich“).

### Schema-Migration

Aktuell ist `SAVE_SCHEMA_VERSION = 19`. `migrateState` ergänzt schrittweise das Personal-Feld
(`staff`, v1 → v2), die Verarbeitungsbetriebe (`processors`, v2 → v3) und die
Qualitätsstufen (`quality`, v3 → v4), Apfelessig/Essigerei (v4 → v5) und die Lagerhalle
(v5 → v6), die Konzernfelder (v6 → v7), Ladenmanagement/Aufträge (v7 → v8),
Zulieferer (v8 → v9), Warenrabatte (v9 → v10), Produktionspausen (v10 → v11),
M6-Quests/Erfolge/Einstellungen (v11 → v12), das Entfernen von Filiallager und
Handelsrouten (v12 → v13), die zusätzlichen Erfolge (v13 → v14) sowie die neuen
Zulieferketten (v14 → v15; neue Waren, Betriebe und Zulieferer), Sicherheitsdienst und
Alarmanlage (v15 → v16), den Erfolg „Weltherrschaft“ und die Ausbaugrenze (v16 → v17;
begrenzt bestehende Ausbaustufen) sowie die Absenkung der Ausbaugrenze von 30 auf 20
(v17 → v18; begrenzt bestehende Ausbaustufen erneut) und die frei wählbare aktive
Qualitätsstufe (`qualityActive`, v18 → v19; übernimmt die bisher gekaufte Stufe) mit
Startwerten; danach füllt `sanitizeState` alle
fehlenden Einzelwerte (Waren, Erzeuger, Betriebe, Qualitätsstufen, Ausbauten, Mitarbeiter,
Filialen, Verträge, Forschung, Neugründung, Quests, Erfolge und Einstellungen)
auf. Für künftige Versionen:

1. `SAVE_SCHEMA_VERSION` in `save.ts` erhöhen.
2. In `migrateState` (aufgerufen von `parseSave` vor `sanitizeState`) ältere Versionen
   schrittweise auf die neue Struktur umbauen.
3. Neue Felder in `createInitialState`, `GameState`, `sanitizeState` und Tests ergänzen.
4. Test mit einem alten Spielstand als Fixture ergänzen.

## Neue Inhalte hinzufügen

Beispiel: neue Ware + Erzeuger.

1. `types.ts`: ID zur passenden Union ergänzen (`GoodId`, `ProducerId`, …).
2. `content.ts`: Definition in `GOODS` / `PRODUCERS` / `PROCESSORS` / `QUALITY_TIERS` /
   `UPGRADES` / `STAFF` / `CUSTOMER_TYPES` / `SHOP_PHASES` / `BRANCHES` /
   `CONTRACTS` / `RESEARCH` / `STAGES` eintragen; bei
   freischaltbaren Inhalten das `unlockLevel` setzen (0 = ab Start). Reine Rohwaren erhalten
   `processingOnly: true`.
3. `engine.ts`: Startwert in `zeroGoodsRecord()`/`zeroProcessorRecord()`/`zeroQualityRecord()` /
   `zeroStaffRecord()` und `createInitialState()` ergänzen; bei neuen Effekten die Formeln und
   `totalStaffEffect` / `totalUpgradeEffect` erweitern. Neue Veredelungsrezepte werden über
   `PROCESSORS` automatisch in `computeFlows` berücksichtigt.
4. Tests anpassen/ergänzen (`engine.test.ts`, `save.test.ts` erwartet volle Records).
5. UI prüfen: Die Panels rendern automatisch über die Inhaltslisten; Freischaltungen,
   „Gesperrt“-Hinweise und Stufenaufstiegs-Meldung greifen auf `unlockLevel` zurück.
6. `sanitizeState` iteriert bereits über `GOODS`, `PRODUCERS`, `PROCESSORS`, `QUALITY_TIERS`,
   `UPGRADES`, `STAFF` – neue Felder werden automatisch mit Startwerten aufgefüllt. Bei neuen
   State-Feldern zusätzlich die Schema-Version erhöhen und `migrateState` ergänzen.

Neue Ausbau- oder Personal-Effekte: `UpgradeEffect`/`StaffEffect` erweitern, in
`totalUpgradeEffect`/`totalStaffEffect` und den abgeleiteten Werten auswerten und in
`UpgradesPanel` bzw. `TeamPanel` beschriften. Neue Kundentypen werden automatisch in
`CustomerPanel` und in der Nachfrageberechnung berücksichtigt; neue Phasen in `SHOP_PHASES`
müssen den 120-Sekunden-Zyklus lückenlos abdecken. Neue Verarbeitungsbetriebe erscheinen
automatisch in `ProcessorsPanel`; ihr Rezept muss auf eine freigeschaltete Rohware zeigen.

Neue Ausbaustufen: Eintrag in `STAGES` mit lückenloser `level`-Folge und steigendem `threshold`.
Die Stufenanzeige in `TopBar` und `JourneyPanel` passt sich automatisch an.

## Konventionen

- TypeScript `strict`, `verbatimModuleSyntax` (Typ-Importe mit `import type`).
- Bezeichner im Code englisch, sichtbare Texte deutsch (Sie-Form vermeiden, freundliches „du“).
- Keine Balance-Zahlen in der Engine oder UI hartkodieren – sie gehören nach `content.ts`.
- `src/game/` bleibt frei von React-, DOM- und Storage-Zugriffen (außer den gekapselten
  Browser-Helfern in `save.ts`, die per Parameter testbar sind).
- Zahlen in der UI immer über `format.ts` formatieren (deutsches Komma, Suffixe, NBSP).
- Tests liegen neben dem Code (`*.test.ts`) und werden mit `npm test` ausgeführt.
- Vor jedem Abschluss: `npm run typecheck && npm run lint && npm test && npm run build`.

## Bewusste Vereinfachungen (Stand M5)

- Ein Laden mit globaler Lagerkapazität (Basis + Ausbaustufen + Lagerhallen-Ausbau);
  Nachfrage aus Kundentypen mit Stoßzeiten, aber ohne Sättigung.
- Personal wirkt linear und dauerhaft; Löhne sind ein gedeckelter Umsatzanteil, keine festen
  Kosten. Der Einkäufer-Rabatt ist gedeckelt und gilt auch für Verarbeitungsbetriebe.
- Veredelung läuft kontinuierlich mit festen Rezepten (eine Rohware → eine Veredelungsware) und
  hat Vorrang vor dem Ladenverkauf. Mehrstufige Ketten sind über eine verarbeitete Ware als
  Input eines weiteren Betriebs möglich (z. B. Apfelsaft → Apfelessig).
- Filialen haben feste Nachfrageprofile und verkaufen direkt aus dem zentralen Lager;
  der Laden wird dabei zuerst bedient. Vertragslieferungen sind wiederholbar,
  Forschung ist linear und Prestige setzt den gesamten Fortschritt zurück.
- Saisonale Ereignisse laufen in einem festen 600-Sekunden-Zyklus; Rivalen, Wettbewerbsdruck
  und Kartenstandorte sind noch nicht abgebildet.
- Ladenmanagement verwendet feste Stufen für Service, Atmosphäre, Fläche, Regale und Kasse;
  Kampagnen dauern 120 Spielsekunden, Sonderaufträge haben feste Fristen und Events folgen
  einem festen 600-Sekunden-Zyklus.
- Ausbaustufen schalten Waren, Erzeuger, Verarbeitungsbetriebe, Kundentypen und Teamrollen frei;
  weitere Belohnungen und Inhalte folgen.
- Nur eine aktive Aktion (Äpfel ernten); keine Ingame-Ereignisse oder Zufall.
- Keine Internationalisierung, kein Cloud-Speicher, keine Grafiken außer Emojis.
- Die Offline-Simulation ist ein Kontinuumsmodell (keine diskreten Kundenankünfte);
  Ladenphasen, Stufenschwellen und vorrangige Verarbeitung werden dabei aber exakt an
  Ereignisgrenzen berücksichtigt.
