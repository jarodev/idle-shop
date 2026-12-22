import {
  BASE_CLICK_YIELD,
  CLICK_GOOD_ID,
  CUSTOMER_CYCLE_SECONDS,
  CUSTOMER_TYPES,
  GOODS,
  GOOD_BY_ID,
  MAX_COST_DISCOUNT,
  MAX_WAGE_SHARE,
  OFFLINE_CAP_SECONDS,
  PRODUCERS,
  PRODUCER_BY_ID,
  PROCESSORS,
  PROCESSOR_BY_ID,
  QUALITY_COST_GROWTH,
  QUALITY_COST_PER_BASE_PRICE,
  QUALITY_MIN_COST,
  QUALITY_TIER_BY_LEVEL,
  QUALITY_TIERS,
  QUALITY_UNLOCK_LEVEL,
  SHOP_PHASES,
  STAFF,
  STAFF_BY_ID,
  STAGES,
  UPGRADES,
  UPGRADE_BY_ID,
} from './content';
import type {
  CustomerTypeDefinition,
  CustomerTypeId,
  GameState,
  GoodDefinition,
  GoodId,
  PhaseId,
  ProducerId,
  ProcessorDefinition,
  ProcessorId,
  QualityTierDefinition,
  ShopPhaseDefinition,
  StaffDefinition,
  StaffEffect,
  StaffId,
  StageDefinition,
  UpgradeEffect,
  UpgradeId,
} from './types';

/**
 * Reine Spiel-Logik ohne React- oder Browser-Abhängigkeiten.
 * Alle Funktionen sind testbar und verändern den übergebenen Zustand nicht.
 */

export interface SimulationSummary {
  seconds: number;
  /** Tatsächlich gutgeschriebener Umsatz (nach Löhnen). */
  moneyEarned: number;
  /** Anteil des Umsatzes, der als Lohn abgezogen wurde. */
  wagesPaid: number;
  goodsProduced: Record<GoodId, number>;
  goodsSold: Record<GoodId, number>;
}

export interface OfflineResult {
  elapsedSeconds: number;
  appliedSeconds: number;
  capped: boolean;
  summary: SimulationSummary;
}

function zeroGoodsRecord(): Record<GoodId, number> {
  return {
    apfel: 0,
    kartoffel: 0,
    ei: 0,
    honig: 0,
    apfelsaft: 0,
    milch: 0,
    getreide: 0,
    kaese: 0,
    brot: 0,
    gemuese: 0,
  };
}

function zeroQualityRecord(): Record<GoodId, number> {
  return { ...zeroGoodsRecord() };
}

function zeroStaffRecord(): Record<StaffId, number> {
  return { verkaeufer: 0, lagerist: 0, einkaeufer: 0 };
}

function zeroProcessorRecord(): Record<ProcessorId, number> {
  return { kelterei: 0, kaeserei: 0, backstube: 0 };
}

export function createInitialState(): GameState {
  return {
    money: 0,
    totalEarned: 0,
    stock: zeroGoodsRecord(),
    quality: zeroQualityRecord(),
    producers: {
      apfelbaum: 0,
      acker: 0,
      huehnerstall: 0,
      bienenstock: 0,
      milchkuh: 0,
      getreidefeld: 0,
      gemuesegarten: 0,
    },
    processors: zeroProcessorRecord(),
    upgrades: { verkaufstheke: 0, preisschild: 0, erntekorb: 0 },
    staff: zeroStaffRecord(),
    stats: { playTime: 0, clicks: 0, totalSold: 0 },
  };
}

export function emptySummary(seconds = 0): SimulationSummary {
  return {
    seconds,
    moneyEarned: 0,
    wagesPaid: 0,
    goodsProduced: zeroGoodsRecord(),
    goodsSold: zeroGoodsRecord(),
  };
}

// ---------------------------------------------------------------------------
// Freischaltungen
// ---------------------------------------------------------------------------

/** Waren, die genau mit dieser Ausbaustufe neu freigeschaltet werden. */
export function goodsUnlockedAt(stageLevel: number): GoodDefinition[] {
  return GOODS.filter((good) => good.unlockLevel === stageLevel);
}

/** Mitarbeiterrollen, die genau mit dieser Ausbaustufe freigeschaltet werden. */
export function staffUnlockedAt(stageLevel: number): StaffDefinition[] {
  return STAFF.filter((staff) => staff.unlockLevel === stageLevel);
}

/** Verarbeitungsbetriebe, die genau mit dieser Ausbaustufe neu freigeschaltet werden. */
export function processorsUnlockedAt(stageLevel: number): ProcessorDefinition[] {
  return PROCESSORS.filter((processor) => processor.unlockLevel === stageLevel);
}

/** Kundentypen, die genau mit dieser Ausbaustufe neu dazukommen. */
export function customersUnlockedAt(stageLevel: number): CustomerTypeDefinition[] {
  return CUSTOMER_TYPES.filter((customer) => customer.unlockLevel === stageLevel);
}

export function isGoodUnlocked(state: GameState, goodId: GoodId): boolean {
  return getStage(state).level >= GOOD_BY_ID[goodId].unlockLevel;
}

/** Ein Erzeuger ist freigeschaltet, sobald seine Ware freigeschaltet ist. */
export function isProducerUnlocked(state: GameState, producerId: ProducerId): boolean {
  return isGoodUnlocked(state, PRODUCER_BY_ID[producerId].goodId);
}

export function isProcessorUnlocked(state: GameState, processorId: ProcessorId): boolean {
  return getStage(state).level >= PROCESSOR_BY_ID[processorId].unlockLevel;
}

export function isStaffUnlocked(state: GameState, staffId: StaffId): boolean {
  return getStage(state).level >= STAFF_BY_ID[staffId].unlockLevel;
}

export function isCustomerTypeUnlocked(state: GameState, customerTypeId: CustomerTypeId): boolean {
  const customer = CUSTOMER_TYPES.find((entry) => entry.id === customerTypeId);
  return customer !== undefined && getStage(state).level >= customer.unlockLevel;
}

// ---------------------------------------------------------------------------
// Kundenzyklus & Nachfrage
// ---------------------------------------------------------------------------

function normalizeCyclePosition(playTimeSeconds: number): number {
  const safe = Number.isFinite(playTimeSeconds) ? playTimeSeconds : 0;
  return ((safe % CUSTOMER_CYCLE_SECONDS) + CUSTOMER_CYCLE_SECONDS) % CUSTOMER_CYCLE_SECONDS;
}

/** Aktuelle Ladenphase (Vormittag, Mittagsandrang, Feierabend) zum Zeitpunkt `playTime`. */
export function getShopPhase(playTimeSeconds: number): ShopPhaseDefinition {
  const position = normalizeCyclePosition(playTimeSeconds);
  return (
    SHOP_PHASES.find((phase) => position >= phase.start && position < phase.end) ??
    SHOP_PHASES[SHOP_PHASES.length - 1]
  );
}

/** Sekunden bis zum Wechsel in die nächste Ladenphase. */
export function getTimeUntilNextPhase(playTimeSeconds: number): number {
  const position = normalizeCyclePosition(playTimeSeconds);
  const phase = getShopPhase(playTimeSeconds);
  return Math.max(0, phase.end - position);
}

/** Kundentypen, die gerade ihre Stoßzeit haben. */
export function activeCustomerPeaks(
  state: GameState,
  playTime = state.stats.playTime,
): CustomerTypeDefinition[] {
  const phaseId = getShopPhase(playTime).id;
  return CUSTOMER_TYPES.filter(
    (customer) =>
      isCustomerTypeUnlocked(state, customer.id) && customer.peak?.phaseId === phaseId,
  );
}

function customerDemandAt(stageLevel: number, phaseId: PhaseId, goodId: GoodId): number {
  let total = 0;
  for (const customer of CUSTOMER_TYPES) {
    if (stageLevel < customer.unlockLevel) continue;
    const baseDemand = customer.demand[goodId] ?? 0;
    if (baseDemand <= 0) continue;
    const peakMultiplier = customer.peak?.phaseId === phaseId ? customer.peak.multiplier : 1;
    total += baseDemand * peakMultiplier;
  }
  return total;
}

/** Nachfrage aller freigeschalteten Kundentypen nach einer Ware (inkl. Stoßzeit, ohne Boni). */
export function baseCustomerDemand(
  state: GameState,
  goodId: GoodId,
  playTime = state.stats.playTime,
): number {
  if (!isGoodUnlocked(state, goodId)) return 0;
  if (GOOD_BY_ID[goodId].processingOnly) return 0;
  return customerDemandAt(getStage(state).level, getShopPhase(playTime).id, goodId);
}

// ---------------------------------------------------------------------------
// Abgeleitete Werte
// ---------------------------------------------------------------------------

function totalUpgradeEffect(state: GameState, effect: UpgradeEffect): number {
  let total = 0;
  for (const upgrade of UPGRADES) {
    if (upgrade.effect !== effect) continue;
    total += (state.upgrades[upgrade.id] ?? 0) * upgrade.effectPerLevel;
  }
  return total;
}

function totalStaffEffect(state: GameState, effect: StaffEffect): number {
  let total = 0;
  for (const staff of STAFF) {
    if (staff.effect !== effect) continue;
    total += (state.staff[staff.id] ?? 0) * staff.effectPerLevel;
  }
  return total;
}

export function priceMultiplier(state: GameState): number {
  return 1 + totalUpgradeEffect(state, 'priceMultiplier');
}

export function demandMultiplier(state: GameState): number {
  return (
    1 +
    totalUpgradeEffect(state, 'demandMultiplier') +
    totalStaffEffect(state, 'demandMultiplier')
  );
}

export function productionMultiplier(state: GameState): number {
  return 1 + totalStaffEffect(state, 'productionMultiplier');
}

/** Faktor auf Anschaffungskosten (1 = voller Preis, 0.4 = -60 % durch Einkäufer). */
export function costMultiplier(state: GameState): number {
  return Math.max(1 - MAX_COST_DISCOUNT, 1 - totalStaffEffect(state, 'costDiscount'));
}

/** Anteil des Umsatzes, der als Lohn an das Personal geht (0..MAX_WAGE_SHARE). */
export function wageShare(state: GameState): number {
  let total = 0;
  for (const staff of STAFF) {
    total += (state.staff[staff.id] ?? 0) * staff.wageSharePerLevel;
  }
  return Math.min(MAX_WAGE_SHARE, total);
}

export function clickYield(state: GameState): number {
  return BASE_CLICK_YIELD + totalUpgradeEffect(state, 'clickYield');
}

// ---------------------------------------------------------------------------
// Qualitätsstufen
// ---------------------------------------------------------------------------

/** Qualitätsstufen sind ab Dorfladen für verkaufbare Waren verfügbar. */
export function isQualityUnlocked(state: GameState): boolean {
  return getStage(state).level >= QUALITY_UNLOCK_LEVEL;
}

/** Höchste Qualitätsstufe (Index in QUALITY_TIERS). */
export function maxQualityLevel(): number {
  return QUALITY_TIERS.length - 1;
}

export function qualityLevel(state: GameState, goodId: GoodId): number {
  if (GOOD_BY_ID[goodId].processingOnly) return 0;
  const level = state.quality[goodId] ?? 0;
  return Math.min(maxQualityLevel(), Math.max(0, Math.floor(level)));
}

export function qualityTier(state: GameState, goodId: GoodId): QualityTierDefinition {
  return QUALITY_TIER_BY_LEVEL[qualityLevel(state, goodId)] ?? QUALITY_TIERS[0];
}

/** Preisfaktor durch die Qualitätsstufe einer Ware. */
export function qualityPriceMultiplier(state: GameState, goodId: GoodId): number {
  return qualityTier(state, goodId).priceMultiplier;
}

/** Nachfragefaktor durch die Qualitätsstufe einer Ware. */
export function qualityDemandMultiplier(state: GameState, goodId: GoodId): number {
  return qualityTier(state, goodId).demandMultiplier;
}

/** Kosten für die nächste Qualitätsstufe einer Ware. */
export function qualityCost(state: GameState, goodId: GoodId): number {
  const good = GOOD_BY_ID[goodId];
  const level = qualityLevel(state, goodId);
  const base = Math.max(QUALITY_MIN_COST, good.basePrice * QUALITY_COST_PER_BASE_PRICE);
  return base * QUALITY_COST_GROWTH ** level * costMultiplier(state);
}

export function canBuyQuality(state: GameState, goodId: GoodId): boolean {
  if (!isQualityUnlocked(state)) return false;
  if (GOOD_BY_ID[goodId].processingOnly) return false;
  if (!isGoodUnlocked(state, goodId)) return false;
  if (qualityLevel(state, goodId) >= maxQualityLevel()) return false;
  return state.money >= qualityCost(state, goodId);
}

export function buyQuality(previous: GameState, goodId: GoodId): GameState {
  if (!canBuyQuality(previous, goodId)) return previous;
  const cost = qualityCost(previous, goodId);
  if (!Number.isFinite(cost) || previous.money < cost) return previous;

  return {
    ...previous,
    money: previous.money - cost,
    quality: {
      ...previous.quality,
      [goodId]: qualityLevel(previous, goodId) + 1,
    },
  };
}

/** Aktueller Verkaufspreis einer Ware in Euro. */
export function priceOf(state: GameState, goodId: GoodId): number {
  return (
    GOOD_BY_ID[goodId].basePrice *
    priceMultiplier(state) *
    qualityPriceMultiplier(state, goodId)
  );
}

/** Aktuelle Nachfrage nach einer Ware in Einheiten pro Sekunde (inkl. Stoßzeit). */
export function demandRate(
  state: GameState,
  goodId: GoodId,
  playTime = state.stats.playTime,
): number {
  if (!isGoodUnlocked(state, goodId)) return 0;
  return (
    baseCustomerDemand(state, goodId, playTime) *
    demandMultiplier(state) *
    qualityDemandMultiplier(state, goodId)
  );
}

function rawProductionRate(state: GameState, goodId: GoodId): number {
  let rate = 0;
  for (const producer of PRODUCERS) {
    if (producer.goodId !== goodId) continue;
    rate += (state.producers[producer.id] ?? 0) * producer.baseRate;
  }
  return rate;
}

/** Erzeugte Menge einer Ware pro Sekunde (Summe aller Erzeuger, 0 solange gesperrt). */
export function productionRate(state: GameState, goodId: GoodId): number {
  if (!isGoodUnlocked(state, goodId)) return 0;
  return rawProductionRate(state, goodId) * productionMultiplier(state);
}

/** Erzeugte Menge eines einzelnen Erzeugers pro Sekunde (0 solange gesperrt). */
export function producerOutput(state: GameState, producerId: ProducerId): number {
  if (!isProducerUnlocked(state, producerId)) return 0;
  const producer = PRODUCER_BY_ID[producerId];
  return (
    (state.producers[producerId] ?? 0) * producer.baseRate * productionMultiplier(state)
  );
}

function processorCapacity(
  state: GameState,
  processorId: ProcessorId,
  stageLevel: number,
  productionMul: number,
): number {
  const processor = PROCESSOR_BY_ID[processorId];
  if (stageLevel < processor.unlockLevel) return 0;
  if (GOOD_BY_ID[processor.inputGoodId].unlockLevel > stageLevel) return 0;
  return (state.processors[processorId] ?? 0) * processor.baseOutputRate * productionMul;
}

/** Maximale Ausgangsmenge eines Verarbeitungsbetriebs pro Sekunde (0 solange gesperrt). */
export function processorOutputRate(state: GameState, processorId: ProcessorId): number {
  return processorCapacity(
    state,
    processorId,
    getStage(state).level,
    productionMultiplier(state),
  );
}

/** Rohwareneinsatz eines Verarbeitungsbetriebs pro Sekunde bei voller Auslastung. */
export function processorInputRate(state: GameState, processorId: ProcessorId): number {
  return processorOutputRate(state, processorId) * PROCESSOR_BY_ID[processorId].inputPerOutput;
}

export function producerCost(state: GameState, producerId: ProducerId): number {
  const producer = PRODUCER_BY_ID[producerId];
  const level = state.producers[producerId] ?? 0;
  return producer.baseCost * producer.costGrowth ** level * costMultiplier(state);
}

export function processorCost(state: GameState, processorId: ProcessorId): number {
  const processor = PROCESSOR_BY_ID[processorId];
  const level = state.processors[processorId] ?? 0;
  return processor.baseCost * processor.costGrowth ** level * costMultiplier(state);
}

export function upgradeCost(state: GameState, upgradeId: UpgradeId): number {
  const upgrade = UPGRADE_BY_ID[upgradeId];
  const level = state.upgrades[upgradeId] ?? 0;
  return upgrade.baseCost * upgrade.costGrowth ** level * costMultiplier(state);
}

export function staffCost(state: GameState, staffId: StaffId): number {
  const staff = STAFF_BY_ID[staffId];
  const level = state.staff[staffId] ?? 0;
  return staff.baseCost * staff.costGrowth ** level * costMultiplier(state);
}

interface GoodFlow {
  good: GoodDefinition;
  /** Bruttoerzeugung durch Erzeuger pro Sekunde. */
  producerRate: number;
  /** Tatsächliche Ausgangsmenge der Veredelung für diese Ware pro Sekunde. */
  processedOutput: number;
  /** Rohwareneinsatz der Veredelung pro Sekunde (nur bei Rohwaren > 0). */
  processingInput: number;
  demand: number;
  soldRate: number;
  price: number;
  stockChange: number;
  /** Zeit bis zum Leerlaufen des Lagers im aktuellen Abschnitt (Infinity = nie). */
  timeToEmpty: number;
}

interface FlowResult {
  flows: GoodFlow[];
  grossRate: number;
  processorOutputs: Record<ProcessorId, number>;
}

function applyShopSales(
  stock: number,
  inflow: number,
  demand: number,
): { soldRate: number; stockChange: number; timeToEmpty: number } {
  if (inflow >= demand) {
    return { soldRate: demand, stockChange: inflow - demand, timeToEmpty: Infinity };
  }
  if (stock > 0) {
    return {
      soldRate: demand,
      stockChange: inflow - demand,
      timeToEmpty: stock / (demand - inflow),
    };
  }
  return { soldRate: inflow, stockChange: 0, timeToEmpty: Infinity };
}

/**
 * Berechnet die momentanen Flüsse aller freigeschalteten Waren für einen Abschnitt.
 *
 * Verarbeitung zuerst: Betriebe decken ihren Rohwarenbedarf aus laufender Produktion
 * und – solange nötig – aus dem Lager. Reicht die Produktion nicht, wird das Lager
 * vorrangig von den Betrieben geleert und der Laden bekommt von dieser Rohware nichts
 * ab. Überschüssige Rohware (Produktion > Bedarf der Betriebe) wird wie gewohnt im
 * Laden verkauft. Lager und Auslastung sind nur innerhalb eines Abschnitts konstant;
 * Ereignisgrenzen (leeres Lager) teilt `advance` entsprechend.
 */
function computeFlows(
  state: GameState,
  stageLevel: number,
  phaseId: PhaseId,
  stock: Record<GoodId, number>,
): FlowResult {
  const priceMul = priceMultiplier(state);
  const demandMul = demandMultiplier(state);
  const productionMul = productionMultiplier(state);

  const producerRates = zeroGoodsRecord();
  for (const good of GOODS) {
    if (good.unlockLevel <= stageLevel) {
      producerRates[good.id] = rawProductionRate(state, good.id) * productionMul;
    }
  }

  const desiredOutputs = zeroProcessorRecord();
  const desiredInputs = zeroGoodsRecord();
  for (const processor of PROCESSORS) {
    const desiredOutput = processorCapacity(state, processor.id, stageLevel, productionMul);
    desiredOutputs[processor.id] = desiredOutput;
    if (desiredOutput > 0) {
      desiredInputs[processor.inputGoodId] += desiredOutput * processor.inputPerOutput;
    }
  }

  // Auslastung der Veredelung je Rohware: 1 = volle Auslastung (ggf. aus dem Lager).
  const utilization = zeroGoodsRecord();
  for (const good of GOODS) utilization[good.id] = 1;

  for (const good of GOODS) {
    if (good.unlockLevel > stageLevel) continue;
    const desiredInput = desiredInputs[good.id];
    if (desiredInput <= 0) continue;
    const available = producerRates[good.id];
    if (available >= desiredInput || (stock[good.id] ?? 0) > 0) {
      utilization[good.id] = 1;
    } else {
      utilization[good.id] = available / desiredInput;
    }
  }

  const processorOutputs = zeroProcessorRecord();
  const processedByGood = zeroGoodsRecord();
  for (const processor of PROCESSORS) {
    const desiredOutput = desiredOutputs[processor.id];
    if (desiredOutput <= 0) continue;
    const actual = desiredOutput * utilization[processor.inputGoodId];
    processorOutputs[processor.id] = actual;
    processedByGood[processor.outputGoodId] += actual;
  }

  const flows: GoodFlow[] = [];
  let grossRate = 0;

  for (const good of GOODS) {
    if (good.unlockLevel > stageLevel) continue;

    const producerRate = producerRates[good.id];
    const processedOutput = processedByGood[good.id];
    const desiredInput = desiredInputs[good.id];
    const processingInput = desiredInput * utilization[good.id];
    const qualityDemandMul = qualityDemandMultiplier(state, good.id);
    const qualityPriceMul = qualityPriceMultiplier(state, good.id);
    const demand = good.processingOnly
      ? 0
      : customerDemandAt(stageLevel, phaseId, good.id) * demandMul * qualityDemandMul;
    const price = good.basePrice * priceMul * qualityPriceMul;
    const currentStock = stock[good.id] ?? 0;

    let soldRate: number;
    let stockChange: number;
    let timeToEmpty: number;

    if (desiredInput > 0) {
      if (producerRate >= desiredInput) {
        // Betriebe verbrauchen nur den laufenden Zufluss, der Rest geht in den Laden.
        const inflow = producerRate + processedOutput - processingInput;
        ({ soldRate, stockChange, timeToEmpty } = applyShopSales(currentStock, inflow, demand));
      } else {
        const shortage = desiredInput - producerRate - processedOutput;
        if (currentStock > 0 && shortage > 0) {
          // Lager wird vorrangig für die Veredelung geleert; der Laden bekommt nichts.
          soldRate = 0;
          stockChange = -shortage;
          timeToEmpty = currentStock / shortage;
        } else {
          // Betriebe laufen nur mit dem laufenden Zufluss, auch der Laden bekommt nichts.
          soldRate = 0;
          stockChange = 0;
          timeToEmpty = Infinity;
        }
      }
    } else {
      const inflow = producerRate + processedOutput;
      ({ soldRate, stockChange, timeToEmpty } = applyShopSales(currentStock, inflow, demand));
    }

    flows.push({
      good,
      producerRate,
      processedOutput,
      processingInput,
      demand,
      soldRate,
      price,
      stockChange,
      timeToEmpty,
    });
    grossRate += soldRate * price;
  }

  return { flows, grossRate, processorOutputs };
}

/** Tatsächliche Ausgangsmenge eines Verarbeitungsbetriebs pro Sekunde (durch Rohware begrenzt). */
export function processorActualOutput(
  state: GameState,
  processorId: ProcessorId,
  playTime = state.stats.playTime,
): number {
  if (!isProcessorUnlocked(state, processorId)) return 0;
  const { processorOutputs } = computeFlows(
    state,
    getStage(state).level,
    getShopPhase(playTime).id,
    state.stock,
  );
  return processorOutputs[processorId];
}

/** Von Verarbeitungsbetrieben erzeugte Menge einer Ware pro Sekunde. */
export function processedOutputRate(
  state: GameState,
  goodId: GoodId,
  playTime = state.stats.playTime,
): number {
  if (!isGoodUnlocked(state, goodId)) return 0;
  const { flows } = computeFlows(
    state,
    getStage(state).level,
    getShopPhase(playTime).id,
    state.stock,
  );
  return flows.find((flow) => flow.good.id === goodId)?.processedOutput ?? 0;
}

/** Gesamte laufende Erzeugung einer Ware pro Sekunde (Erzeuger + Veredelung). */
export function supplyRate(
  state: GameState,
  goodId: GoodId,
  playTime = state.stats.playTime,
): number {
  return productionRate(state, goodId) + processedOutputRate(state, goodId, playTime);
}

/**
 * Bruttoumsatz einer Ware pro Sekunde: Was gerade tatsächlich verkauft wird
 * (begrenzt durch Nachfrage, Lager und vorrangige Verarbeitung).
 */
export function incomeRate(
  state: GameState,
  goodId: GoodId,
  playTime = state.stats.playTime,
): number {
  if (!isGoodUnlocked(state, goodId)) return 0;
  const { flows } = computeFlows(
    state,
    getStage(state).level,
    getShopPhase(playTime).id,
    state.stock,
  );
  const flow = flows.find((entry) => entry.good.id === goodId);
  return flow ? flow.soldRate * flow.price : 0;
}

/** Netto-Einnahmen pro Sekunde nach Abzug der Löhne. */
export function totalIncomePerSecond(
  state: GameState,
  playTime = state.stats.playTime,
): number {
  const { grossRate } = computeFlows(
    state,
    getStage(state).level,
    getShopPhase(playTime).id,
    state.stock,
  );
  return grossRate * (1 - wageShare(state));
}

// ---------------------------------------------------------------------------
// Zeitschritt / Offline-Fortschritt
// ---------------------------------------------------------------------------

function stageLevelForEarned(totalEarned: number): number {
  let level = 0;
  for (const stage of STAGES) {
    if (totalEarned >= stage.threshold) level = stage.level;
  }
  return level;
}

/**
 * Simuliert `seconds` Sekunden Spielzeit abschnittsweise exakt.
 *
 * Innerhalb eines Abschnitts sind Produktion, Veredelung, Nachfrage und Preis konstant:
 *   Lageränderung = Zufluss - Verkauf   (Verarbeitung hat Vorrang vor dem Verkauf)
 *
 * Abschnittsgrenzen entstehen durch Ladenphasen (Stoßzeiten), Ausbaustufen
 * (neue Kunden/Waren/Betriebe), leer laufende Lager oder das Ende des Zeitschritts.
 * So bleibt das Ergebnis unabhängig davon, ob in 100-ms-Ticks oder offline simuliert
 * wird. Die Löhne werden als Anteil des Umsatzes abgezogen.
 */
export function advance(
  previous: GameState,
  seconds: number,
): { state: GameState; summary: SimulationSummary } {
  if (!Number.isFinite(seconds) || seconds <= 0) {
    return { state: previous, summary: emptySummary(0) };
  }

  const summary = emptySummary(seconds);
  const wagesShare = wageShare(previous);
  const netMultiplier = 1 - wagesShare;

  const stock: Record<GoodId, number> = { ...previous.stock };
  let money = previous.money;
  let totalEarned = previous.totalEarned;
  let totalSold = 0;
  let elapsed = 0;
  let remaining = seconds;

  while (remaining > 1e-9) {
    const playTime = previous.stats.playTime + elapsed;
    const stageLevel = stageLevelForEarned(totalEarned);
    const phaseId = getShopPhase(playTime).id;
    const timeToPhaseChange = getTimeUntilNextPhase(playTime);
    const nextStage = STAGES.find((stage) => stage.threshold > totalEarned);

    const { flows, grossRate } = computeFlows(previous, stageLevel, phaseId, stock);
    let minTimeToEmpty = Infinity;
    for (const flow of flows) {
      if (flow.timeToEmpty < minTimeToEmpty) minTimeToEmpty = flow.timeToEmpty;
    }

    const timeToStageChange =
      nextStage && grossRate > 0
        ? Math.max(0, (nextStage.threshold - totalEarned) / grossRate)
        : Infinity;

    const dt = Math.min(remaining, timeToPhaseChange, timeToStageChange, minTimeToEmpty);
    if (!Number.isFinite(dt) || dt <= 0) {
      // Rundungsbedingt direkt an einer Stufengrenze? Dann sauber nachziehen.
      if (nextStage && totalEarned < nextStage.threshold) {
        totalEarned = nextStage.threshold;
        continue;
      }
      break;
    }

    let earned = 0;
    for (const flow of flows) {
      const {
        good,
        producerRate,
        processedOutput,
        price,
        soldRate,
        stockChange,
        timeToEmpty,
      } = flow;
      const currentStock = stock[good.id] ?? 0;
      const sold = soldRate * dt;

      let newStock: number;
      if (stockChange < 0) {
        newStock = timeToEmpty <= dt ? 0 : Math.max(0, currentStock + stockChange * dt);
      } else {
        newStock = currentStock + stockChange * dt;
      }

      stock[good.id] = newStock;
      summary.goodsProduced[good.id] += (producerRate + processedOutput) * dt;
      summary.goodsSold[good.id] += sold;
      earned += sold * price;
      totalSold += sold;
    }

    const wages = earned * wagesShare;
    const net = earned * netMultiplier;
    money += net;
    totalEarned += earned;
    summary.moneyEarned += net;
    summary.wagesPaid += wages;

    // Exakt an der Stufengrenze bleiben, damit der nächste Abschnitt die neuen
    // Freischaltungen (Kundentypen, Waren, Betriebe) sauber berücksichtigt.
    if (nextStage && grossRate > 0 && timeToStageChange <= dt) {
      totalEarned = Math.max(totalEarned, nextStage.threshold);
    }

    elapsed += dt;
    remaining -= dt;
  }

  const state: GameState = {
    ...previous,
    money,
    totalEarned,
    stock,
    stats: {
      ...previous.stats,
      playTime: previous.stats.playTime + seconds,
      totalSold: previous.stats.totalSold + totalSold,
    },
  };

  return { state, summary };
}

/**
 * Rechnet Abwesenheitszeit an – höchstens jedoch OFFLINE_CAP_SECONDS.
 */
export function simulateOffline(
  state: GameState,
  elapsedSeconds: number,
): { state: GameState; result: OfflineResult } {
  const safeElapsed = Number.isFinite(elapsedSeconds) ? Math.max(0, elapsedSeconds) : 0;
  const appliedSeconds = Math.min(safeElapsed, OFFLINE_CAP_SECONDS);
  const { state: nextState, summary } = advance(state, appliedSeconds);

  return {
    state: nextState,
    result: {
      elapsedSeconds: safeElapsed,
      appliedSeconds,
      capped: safeElapsed > appliedSeconds,
      summary,
    },
  };
}

// ---------------------------------------------------------------------------
// Spieler-Aktionen
// ---------------------------------------------------------------------------

/** Aktives Ernten: bringt sofort Äpfel ins Lager. */
export function harvest(previous: GameState): GameState {
  const amount = clickYield(previous);
  return {
    ...previous,
    stock: {
      ...previous.stock,
      [CLICK_GOOD_ID]: (previous.stock[CLICK_GOOD_ID] ?? 0) + amount,
    },
    stats: {
      ...previous.stats,
      clicks: previous.stats.clicks + 1,
    },
  };
}

export function canBuyProducer(state: GameState, producerId: ProducerId): boolean {
  return isProducerUnlocked(state, producerId) && state.money >= producerCost(state, producerId);
}

export function buyProducer(previous: GameState, producerId: ProducerId): GameState {
  if (!isProducerUnlocked(previous, producerId)) return previous;
  const cost = producerCost(previous, producerId);
  if (!Number.isFinite(cost) || previous.money < cost) return previous;

  return {
    ...previous,
    money: previous.money - cost,
    producers: {
      ...previous.producers,
      [producerId]: (previous.producers[producerId] ?? 0) + 1,
    },
  };
}

export function canBuyProcessor(state: GameState, processorId: ProcessorId): boolean {
  return isProcessorUnlocked(state, processorId) && state.money >= processorCost(state, processorId);
}

export function buyProcessor(previous: GameState, processorId: ProcessorId): GameState {
  if (!isProcessorUnlocked(previous, processorId)) return previous;
  const cost = processorCost(previous, processorId);
  if (!Number.isFinite(cost) || previous.money < cost) return previous;

  return {
    ...previous,
    money: previous.money - cost,
    processors: {
      ...previous.processors,
      [processorId]: (previous.processors[processorId] ?? 0) + 1,
    },
  };
}

export function canBuyUpgrade(state: GameState, upgradeId: UpgradeId): boolean {
  return state.money >= upgradeCost(state, upgradeId);
}

export function buyUpgrade(previous: GameState, upgradeId: UpgradeId): GameState {
  const cost = upgradeCost(previous, upgradeId);
  if (!Number.isFinite(cost) || previous.money < cost) return previous;

  return {
    ...previous,
    money: previous.money - cost,
    upgrades: {
      ...previous.upgrades,
      [upgradeId]: (previous.upgrades[upgradeId] ?? 0) + 1,
    },
  };
}

export function canBuyStaff(state: GameState, staffId: StaffId): boolean {
  return isStaffUnlocked(state, staffId) && state.money >= staffCost(state, staffId);
}

export function buyStaff(previous: GameState, staffId: StaffId): GameState {
  if (!isStaffUnlocked(previous, staffId)) return previous;
  const cost = staffCost(previous, staffId);
  if (!Number.isFinite(cost) || previous.money < cost) return previous;

  return {
    ...previous,
    money: previous.money - cost,
    staff: {
      ...previous.staff,
      [staffId]: (previous.staff[staffId] ?? 0) + 1,
    },
  };
}

// ---------------------------------------------------------------------------
// Ausbaustufen
// ---------------------------------------------------------------------------

export function getStage(state: GameState): StageDefinition {
  let current = STAGES[0];
  for (const stage of STAGES) {
    if (state.totalEarned >= stage.threshold) current = stage;
  }
  return current;
}

export function getNextStage(state: GameState): StageDefinition | null {
  const current = getStage(state);
  return STAGES.find((stage) => stage.level === current.level + 1) ?? null;
}

/** Fortschritt (0..1) innerhalb der aktuellen Stufe zur nächsten. */
export function getStageProgress(state: GameState): number {
  const current = getStage(state);
  const next = getNextStage(state);
  if (!next) return 1;
  const span = next.threshold - current.threshold;
  if (span <= 0) return 1;
  const progress = (state.totalEarned - current.threshold) / span;
  return Math.min(1, Math.max(0, progress));
}
