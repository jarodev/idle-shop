import {
  ACHIEVEMENTS,
  ACHIEVEMENT_BY_ID,
  BASE_CLICK_YIELD,
  BASE_STORAGE_CAPACITY,
  BRANCHES,
  BRANCH_BY_ID,
  CLICK_GOOD_ID,
  CONTRACTS,
  CONTRACT_BY_ID,
  CUSTOMER_CYCLE_SECONDS,
  CUSTOMER_TYPES,
  GOODS,
  GOOD_BY_ID,
  GOOD_DISCOUNT_MAX_DEMAND_MULTIPLIER,
  GOOD_DISCOUNT_MAX_DURATION_SECONDS,
  GOOD_DISCOUNT_MAX_PERCENT,
  MAX_COST_DISCOUNT,
  MAX_THEFT_PROTECTION,
  MAX_UPGRADE_LEVEL,
  MAX_WAGE_SHARE,
  MANAGEMENT_EVENT_CYCLE_SECONDS,
  MANAGEMENT_EVENTS,
  MARKETING_CAMPAIGN_COST,
  MARKETING_CAMPAIGN_DURATION_SECONDS,
  MARKETING_CAMPAIGN_MULTIPLIER,
  MARKET_EVENT_CYCLE_SECONDS,
  MARKET_EVENTS,
  OFFLINE_CAP_SECONDS,
  PRODUCERS,
  PRODUCER_BY_ID,
  PROCESSORS,
  PROCESSOR_BY_ID,
  QUEST_BY_ID,
  QUALITY_COST_GROWTH,
  QUALITY_COST_PER_BASE_PRICE,
  QUALITY_MIN_COST,
  QUALITY_TIER_BY_LEVEL,
  QUALITY_TIERS,
  QUALITY_UNLOCK_LEVEL,
  MARKET_PRICE_PHASE_BONUS,
  RESEARCH,
  RESEARCH_BY_ID,
  ORDERS,
  ORDER_BY_ID,
  SHOP_PHASES,
  SHOP_MANAGEMENT,
  SHOP_MANAGEMENT_BY_ID,
  STAFF,
  STAFF_BY_ID,
  STAGES,
  TUTORIAL_STEPS,
  STORAGE_CAPACITY_PER_STAGE,
  SUPPLIERS,
  SUPPLIER_BY_ID,
  THEFT_BASE_CHANCE,
  THEFT_CASH_SECONDS_MAX,
  THEFT_CASH_SECONDS_MIN,
  THEFT_CHECK_INTERVAL_SECONDS,
  THEFT_STOCK_SHARE_MAX,
  THEFT_STOCK_SHARE_MIN,
  THEFT_UNLOCK_LEVEL,
  UPGRADES,
  UPGRADE_BY_ID,
} from './content';
import type {
  AchievementId,
  BranchDefinition,
  BranchId,
  ContractDefinition,
  ContractId,
  CustomerTypeDefinition,
  CustomerTypeId,
  GameState,
  GoodDiscount,
  GoodDefinition,
  GoodId,
  M6SettingId,
  MarketEventDefinition,
  ManagementEventDefinition,
  PhaseId,
  ProducerId,
  ProcessorDefinition,
  ProcessorId,
  ProgressTarget,
  QuestId,
  OrderDefinition,
  OrderId,
  QualityTierDefinition,
  ResearchDefinition,
  ResearchEffect,
  ResearchId,
  ShopPhaseDefinition,
  ShopManagementDefinition,
  ShopManagementEffect,
  ShopManagementId,
  StaffDefinition,
  StaffEffect,
  StaffId,
  SupplierDefinition,
  SupplierId,
  StageDefinition,
  TheftEvent,
  UpgradeEffect,
  UpgradeId,
} from './types';

/**
 * Reine Spiel-Logik ohne React- oder Browser-Abhängigkeiten.
 * Alle Funktionen sind testbar und verändern den übergebenen Zustand nicht.
 */

export interface SimulationSummary {
  seconds: number;
  /** Tatsächlich gutgeschriebener Umsatz (nach Löhnen, vor Diebstählen). */
  moneyEarned: number;
  /** Anteil des Umsatzes, der als Lohn abgezogen wurde. */
  wagesPaid: number;
  goodsProduced: Record<GoodId, number>;
  goodsSold: Record<GoodId, number>;
  /** Anzahl der Ladendiebstähle im Zeitraum. */
  thefts: number;
  /** Bei Kassendiebstählen gestohlener Geldbetrag. */
  stolenMoney: number;
  /** Bei Lagerdiebstählen gestohlene Warenmenge je Ware. */
  stolenGoods: Record<GoodId, number>;
  /** Einzelne Diebstähle (für Live-Meldungen und Offline-Zusammenfassung). */
  theftEvents: TheftEvent[];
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
    mehl: 0,
    kaese: 0,
    brot: 0,
    kuchen: 0,
    apfelessig: 0,
    gemuese: 0,
    tomate: 0,
    tomatensuppe: 0,
    gewuerze: 0,
    kaffeebohnen: 0,
    roestkaffee: 0,
    fisch: 0,
    raeucherfisch: 0,
    trauben: 0,
    wein: 0,
    kakaobohnen: 0,
    schokolade: 0,
  };
}

function zeroQualityRecord(): Record<GoodId, number> {
  return { ...zeroGoodsRecord() };
}

function zeroDiscountRecord(): Record<GoodId, GoodDiscount> {
  return {
    apfel: { percent: 0, until: 0 },
    kartoffel: { percent: 0, until: 0 },
    ei: { percent: 0, until: 0 },
    honig: { percent: 0, until: 0 },
    apfelsaft: { percent: 0, until: 0 },
    milch: { percent: 0, until: 0 },
    getreide: { percent: 0, until: 0 },
    mehl: { percent: 0, until: 0 },
    kaese: { percent: 0, until: 0 },
    brot: { percent: 0, until: 0 },
    kuchen: { percent: 0, until: 0 },
    apfelessig: { percent: 0, until: 0 },
    gemuese: { percent: 0, until: 0 },
    tomate: { percent: 0, until: 0 },
    tomatensuppe: { percent: 0, until: 0 },
    gewuerze: { percent: 0, until: 0 },
    kaffeebohnen: { percent: 0, until: 0 },
    roestkaffee: { percent: 0, until: 0 },
    fisch: { percent: 0, until: 0 },
    raeucherfisch: { percent: 0, until: 0 },
    trauben: { percent: 0, until: 0 },
    wein: { percent: 0, until: 0 },
    kakaobohnen: { percent: 0, until: 0 },
    schokolade: { percent: 0, until: 0 },
  };
}

function zeroStaffRecord(): Record<StaffId, number> {
  return { verkaeufer: 0, lagerist: 0, einkaeufer: 0, sicherheitsdienst: 0 };
}

function zeroProcessorRecord(): Record<ProcessorId, number> {
  return {
    kelterei: 0,
    kaeserei: 0,
    backstube: 0,
    essigerei: 0,
    suppenkuche: 0,
    konditorei: 0,
    roesterei: 0,
    raeucherei: 0,
    weinkellerei: 0,
    schokoladenmanufaktur: 0,
  };
}

function zeroSupplierRecord(): Record<SupplierId, number> {
  return {
    grossmarkt: 0,
    muehle: 0,
    kaffeehandel: 0,
    fischhandel: 0,
    weinhandel: 0,
    kakaohandel: 0,
  };
}

function zeroPausedProducerRecord(): Record<ProducerId, boolean> {
  return {
    apfelbaum: false,
    acker: false,
    huehnerstall: false,
    bienenstock: false,
    milchkuh: false,
    getreidefeld: false,
    gemuesegarten: false,
    gewächshaus: false,
  };
}

function zeroPausedProcessorRecord(): Record<ProcessorId, boolean> {
  return {
    kelterei: false,
    kaeserei: false,
    backstube: false,
    essigerei: false,
    suppenkuche: false,
    konditorei: false,
    roesterei: false,
    raeucherei: false,
    weinkellerei: false,
    schokoladenmanufaktur: false,
  };
}

function zeroPausedSupplierRecord(): Record<SupplierId, boolean> {
  return {
    grossmarkt: false,
    muehle: false,
    kaffeehandel: false,
    fischhandel: false,
    weinhandel: false,
    kakaohandel: false,
  };
}

function zeroBranchRecord(): Record<BranchId, number> {
  return { regionalmarkt: 0, hafenstadt: 0, hauptstadt: 0 };
}

function zeroContractRecord(): Record<ContractId, number> {
  return { apfelgrosskunde: 0, hofkaesevertrag: 0, edelwarenvertrag: 0 };
}

function zeroResearchRecord(): Record<ResearchId, number> {
  return { logistik: 0, marketing: 0, vertragswesen: 0, unternehmenswissen: 0 };
}

function zeroQuestRecord(): Record<QuestId, boolean> {
  return {
    'erste-ernte': false,
    'erster-erzeuger': false,
    'erste-verkaeufe': false,
    dorfladen: false,
    qualitaet: false,
    team: false,
    konzern: false,
  };
}

function zeroAchievementRecord(): Record<AchievementId, boolean> {
  return {
    'erste-ernte': false,
    'erste-verkaeufe': false,
    'hundert-verkaeufe': false,
    'tausend-verkaeufe': false,
    'zehntausend-verkaeufe': false,
    dorfladen: false,
    stadtladen: false,
    handelskette: false,
    qualitaet: false,
    sortimentsprofi: false,
    hofimperium: false,
    teamleitung: false,
    filialist: false,
    vertragspartner: false,
    forschergeist: false,
    umsatzprofi: false,
    weltherrschaft: false,
  };
}

function zeroManagementRecord(): Record<ShopManagementId, number> {
  return {
    service: 0,
    atmosphere: 0,
    area: 0,
    shelves: 0,
    cashRegister: 0,
    alarmSystem: 0,
  };
}

function zeroOrdersCompletedRecord(): Record<OrderId, number> {
  return { dorffest: 0, bistro: 0, feinkost: 0 };
}

export function createInitialState(): GameState {
  return {
    money: 0,
    totalEarned: 0,
    stock: zeroGoodsRecord(),
    quality: zeroQualityRecord(),
    qualityActive: zeroQualityRecord(),
    discounts: zeroDiscountRecord(),
    producers: {
      apfelbaum: 0,
      acker: 0,
      huehnerstall: 0,
      bienenstock: 0,
      milchkuh: 0,
      getreidefeld: 0,
      gemuesegarten: 0,
      gewächshaus: 0,
    },
    pausedProducers: zeroPausedProducerRecord(),
    processors: zeroProcessorRecord(),
    pausedProcessors: zeroPausedProcessorRecord(),
    upgrades: { verkaufstheke: 0, preisschild: 0, erntekorb: 0, lagerhalle: 0 },
    staff: zeroStaffRecord(),
    suppliers: zeroSupplierRecord(),
    pausedSuppliers: zeroPausedSupplierRecord(),
    branches: zeroBranchRecord(),
    contracts: zeroContractRecord(),
    research: zeroResearchRecord(),
    prestige: { runs: 0, points: 0 },
    m6: {
      tutorialDismissed: false,
      claimedQuests: zeroQuestRecord(),
      claimedAchievements: zeroAchievementRecord(),
      settings: {
        graphicsEnabled: true,
        soundEnabled: true,
        musicEnabled: false,
      },
    },
    management: zeroManagementRecord(),
    campaignUntil: 0,
    activeOrder: null,
    ordersCompleted: zeroOrdersCompletedRecord(),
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
    thefts: 0,
    stolenMoney: 0,
    stolenGoods: zeroGoodsRecord(),
    theftEvents: [],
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

/** Zulieferer, die genau mit dieser Ausbaustufe neu freigeschaltet werden. */
export function suppliersUnlockedAt(stageLevel: number): SupplierDefinition[] {
  return SUPPLIERS.filter((supplier) => supplier.unlockLevel === stageLevel);
}

/** Kundentypen, die genau mit dieser Ausbaustufe neu dazukommen. */
export function customersUnlockedAt(stageLevel: number): CustomerTypeDefinition[] {
  return CUSTOMER_TYPES.filter((customer) => customer.unlockLevel === stageLevel);
}

export function shopManagementUnlockedAt(
  stageLevel: number,
): ShopManagementDefinition[] {
  return SHOP_MANAGEMENT.filter((entry) => entry.unlockLevel === stageLevel);
}

export function ordersUnlockedAt(stageLevel: number): OrderDefinition[] {
  return ORDERS.filter((order) => order.unlockLevel === stageLevel);
}

/** Filialen, die genau mit dieser Ausbaustufe neu freigeschaltet werden. */
export function branchesUnlockedAt(stageLevel: number): BranchDefinition[] {
  return BRANCHES.filter((branch) => branch.unlockLevel === stageLevel);
}

/** Verträge, die genau mit dieser Ausbaustufe neu freigeschaltet werden. */
export function contractsUnlockedAt(stageLevel: number): ContractDefinition[] {
  return CONTRACTS.filter((contract) => contract.unlockLevel === stageLevel);
}

/** Forschung, die genau mit dieser Ausbaustufe neu freigeschaltet wird. */
export function researchUnlockedAt(stageLevel: number): ResearchDefinition[] {
  return RESEARCH.filter((research) => research.unlockLevel === stageLevel);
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

export function isSupplierUnlocked(state: GameState, supplierId: SupplierId): boolean {
  return getStage(state).level >= SUPPLIER_BY_ID[supplierId].unlockLevel;
}

export function isCustomerTypeUnlocked(state: GameState, customerTypeId: CustomerTypeId): boolean {
  const customer = CUSTOMER_TYPES.find((entry) => entry.id === customerTypeId);
  return customer !== undefined && getStage(state).level >= customer.unlockLevel;
}

export function isBranchUnlocked(state: GameState, branchId: BranchId): boolean {
  return getStage(state).level >= BRANCH_BY_ID[branchId].unlockLevel;
}

export function isContractUnlocked(state: GameState, contractId: ContractId): boolean {
  return getStage(state).level >= CONTRACT_BY_ID[contractId].unlockLevel;
}

export function isResearchUnlocked(state: GameState, researchId: ResearchId): boolean {
  return getStage(state).level >= RESEARCH_BY_ID[researchId].unlockLevel;
}

export function isShopManagementUnlocked(
  state: GameState,
  managementId: ShopManagementId,
): boolean {
  return getStage(state).level >= SHOP_MANAGEMENT_BY_ID[managementId].unlockLevel;
}

export function isOrderUnlocked(state: GameState, orderId: OrderId): boolean {
  return getStage(state).level >= ORDER_BY_ID[orderId].unlockLevel;
}

function progressValue(state: GameState, target: ProgressTarget): number {
  switch (target) {
    case 'clicks':
      return state.stats.clicks;
    case 'totalSold':
      return state.stats.totalSold;
    case 'totalEarned':
      return state.totalEarned;
    case 'producerLevels':
      return Object.values(state.producers).reduce((total, level) => total + level, 0);
    case 'upgradeLevels':
      return Object.values(state.upgrades).reduce((total, level) => total + level, 0);
    case 'qualityLevels':
      return Object.values(state.quality).reduce((total, level) => total + level, 0);
    case 'staffLevels':
      return Object.values(state.staff).reduce((total, level) => total + level, 0);
    case 'branchLevels':
      return Object.values(state.branches).reduce((total, level) => total + level, 0);
    case 'contractDeliveries':
      return Object.values(state.contracts).reduce((total, level) => total + level, 0);
    case 'researchLevels':
      return Object.values(state.research).reduce((total, level) => total + level, 0);
  }
}

export function questProgress(state: GameState, questId: QuestId): number {
  const quest = QUEST_BY_ID[questId];
  return Math.min(1, progressValue(state, quest.target) / quest.targetValue);
}

export function achievementProgress(state: GameState, achievementId: AchievementId): number {
  const achievement = ACHIEVEMENT_BY_ID[achievementId];
  if (achievementId === 'weltherrschaft') {
    const otherAchievements = ACHIEVEMENTS.filter(
      (entry) => entry.id !== 'weltherrschaft',
    );
    const claimedOthers = otherAchievements.filter(
      (entry) => state.m6.claimedAchievements[entry.id],
    ).length;
    const upgradeShare =
      progressValue(state, 'upgradeLevels') / (UPGRADES.length * MAX_UPGRADE_LEVEL);
    return Math.min(
      1,
      claimedOthers / otherAchievements.length,
      Math.max(0, upgradeShare),
    );
  }
  return Math.min(1, progressValue(state, achievement.target) / achievement.targetValue);
}

export function isQuestComplete(state: GameState, questId: QuestId): boolean {
  return questProgress(state, questId) >= 1;
}

export function isAchievementComplete(
  state: GameState,
  achievementId: AchievementId,
): boolean {
  return achievementProgress(state, achievementId) >= 1;
}

export function claimQuest(previous: GameState, questId: QuestId): GameState {
  if (
    previous.m6.claimedQuests[questId] ||
    !isQuestComplete(previous, questId)
  ) {
    return previous;
  }
  const reward = QUEST_BY_ID[questId].reward;
  return {
    ...previous,
    money: previous.money + reward,
    totalEarned: previous.totalEarned + reward,
    m6: {
      ...previous.m6,
      claimedQuests: {
        ...previous.m6.claimedQuests,
        [questId]: true,
      },
    },
  };
}

export function claimAchievement(
  previous: GameState,
  achievementId: AchievementId,
): GameState {
  if (
    previous.m6.claimedAchievements[achievementId] ||
    !isAchievementComplete(previous, achievementId)
  ) {
    return previous;
  }
  const reward = ACHIEVEMENT_BY_ID[achievementId].reward;
  return {
    ...previous,
    money: previous.money + reward,
    totalEarned: previous.totalEarned + reward,
    m6: {
      ...previous.m6,
      claimedAchievements: {
        ...previous.m6.claimedAchievements,
        [achievementId]: true,
      },
    },
  };
}

export function tutorialStep(state: GameState): (typeof TUTORIAL_STEPS)[number] | null {
  if (state.m6.tutorialDismissed) return null;
  return (
    TUTORIAL_STEPS.find(
      (step) => progressValue(state, step.target) < step.targetValue,
    ) ?? null
  );
}

export function tutorialProgress(state: GameState): number {
  if (state.m6.tutorialDismissed) return 1;
  const current = tutorialStep(state);
  if (!current) return 1;
  const index = TUTORIAL_STEPS.findIndex((step) => step.id === current.id);
  return (index + progressValue(state, current.target) / current.targetValue) /
    TUTORIAL_STEPS.length;
}

export function dismissTutorial(previous: GameState): GameState {
  return {
    ...previous,
    m6: {
      ...previous.m6,
      tutorialDismissed: true,
    },
  };
}

export function setM6Setting(
  previous: GameState,
  setting: M6SettingId,
  enabled: boolean,
): GameState {
  return {
    ...previous,
    m6: {
      ...previous.m6,
      settings: {
        ...previous.m6.settings,
        [setting]: enabled,
      },
    },
  };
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

/** Aktives saisonales Ereignis im 600-Sekunden-Zyklus. */
export function getActiveMarketEvent(playTimeSeconds: number): MarketEventDefinition | null {
  const safe = Number.isFinite(playTimeSeconds) ? playTimeSeconds : 0;
  const position = ((safe % MARKET_EVENT_CYCLE_SECONDS) + MARKET_EVENT_CYCLE_SECONDS) %
    MARKET_EVENT_CYCLE_SECONDS;
  return (
    MARKET_EVENTS.find((event) => position >= event.start && position < event.end) ?? null
  );
}

/** Nachfrage-Multiplikator des aktiven saisonalen Ereignisses. */
export function marketEventDemandMultiplier(
  state: GameState,
  playTimeSeconds: number,
): number {
  if (getStage(state).level < 4) return 1;
  return getActiveMarketEvent(playTimeSeconds)?.demandMultiplier ?? 1;
}

/** Sekunden bis zum nächsten saisonalen Ereigniswechsel. */
export function getTimeUntilNextMarketEvent(playTimeSeconds: number): number {
  const safe = Number.isFinite(playTimeSeconds) ? playTimeSeconds : 0;
  const position =
    ((safe % MARKET_EVENT_CYCLE_SECONDS) + MARKET_EVENT_CYCLE_SECONDS) %
    MARKET_EVENT_CYCLE_SECONDS;
  const nextBoundary =
    MARKET_EVENTS.find((entry) => entry.start > position)?.start ??
    MARKET_EVENT_CYCLE_SECONDS;
  return Math.max(0, nextBoundary - position);
}

/** Aktives Laden-Event im 600-Sekunden-Zyklus. */
export function getActiveManagementEvent(
  playTimeSeconds: number,
): ManagementEventDefinition | null {
  const safe = Number.isFinite(playTimeSeconds) ? playTimeSeconds : 0;
  const position =
    ((safe % MANAGEMENT_EVENT_CYCLE_SECONDS) + MANAGEMENT_EVENT_CYCLE_SECONDS) %
    MANAGEMENT_EVENT_CYCLE_SECONDS;
  return (
    MANAGEMENT_EVENTS.find(
      (event) => position >= event.start && position < event.end,
    ) ?? null
  );
}

/** Sekunden bis zum nächsten Laden-Event. */
export function getTimeUntilNextManagementEvent(playTimeSeconds: number): number {
  const safe = Number.isFinite(playTimeSeconds) ? playTimeSeconds : 0;
  const position =
    ((safe % MANAGEMENT_EVENT_CYCLE_SECONDS) + MANAGEMENT_EVENT_CYCLE_SECONDS) %
    MANAGEMENT_EVENT_CYCLE_SECONDS;
  const nextBoundary =
    MANAGEMENT_EVENTS.find((event) => event.start > position)?.start ??
    MANAGEMENT_EVENT_CYCLE_SECONDS;
  return Math.max(0, nextBoundary - position);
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

/** Gesamt-Lagerkapazität aller Waren (inkl. Lagernetz-Forschung). */
export function storageCapacity(state: GameState): number {
  const baseCapacity =
    BASE_STORAGE_CAPACITY +
    getStage(state).level * STORAGE_CAPACITY_PER_STAGE +
    totalUpgradeEffect(state, 'storageCapacity') +
    managementEffect(state, 'storageCapacity');
  return baseCapacity * researchEffectMultiplier(state, 'storageCapacityMultiplier');
}

/** Aktuell belegter Lagerplatz. */
export function storageUsed(state: GameState): number {
  return GOODS.reduce((total, good) => total + (state.stock[good.id] ?? 0), 0);
}

/** Anteil des Lagerplatzes, der aktuell belegt ist. */
export function storageFillRatio(state: GameState): number {
  const capacity = storageCapacity(state);
  return capacity > 0 ? Math.min(1, Math.max(0, storageUsed(state) / capacity)) : 0;
}

// ---------------------------------------------------------------------------
// M3 – Ladenmanagement
// ---------------------------------------------------------------------------

function managementEffect(state: GameState, effect: ShopManagementEffect): number {
  let total = 0;
  for (const entry of SHOP_MANAGEMENT) {
    if (entry.effect !== effect) continue;
    total += (state.management[entry.id] ?? 0) * entry.effectPerLevel;
  }
  return total;
}

export function customerSatisfaction(state: GameState): number {
  return Math.min(1.2, 1 + managementEffect(state, 'satisfaction'));
}

export function managementDemandMultiplier(
  state: GameState,
  playTime = state.stats.playTime,
): number {
  if (getStage(state).level < 2) return 1;
  const campaignMultiplier =
    playTime < state.campaignUntil ? MARKETING_CAMPAIGN_MULTIPLIER : 1;
  const event =
    getStage(state).level >= 3 ? getActiveManagementEvent(playTime) : null;
  const eventMultiplier = event?.demandMultiplier ?? 1;
  const eventSatisfaction = event?.satisfactionBonus ?? 0;
  const areaMultiplier = 1 + managementEffect(state, 'demandMultiplier');
  return (
    customerSatisfaction(state) *
    campaignMultiplier *
    eventMultiplier *
    (1 + eventSatisfaction) *
    areaMultiplier
  );
}

export function managementPriceMultiplier(state: GameState): number {
  return 1 + managementEffect(state, 'priceMultiplier');
}

// ---------------------------------------------------------------------------
// Ladendiebe & Sicherheit
// ---------------------------------------------------------------------------

/** Ladendiebe und Sicherheitsmaßnahmen sind ab dem Stadtladen verfügbar. */
export function theftUnlockedAt(stageLevel: number): boolean {
  return stageLevel >= THEFT_UNLOCK_LEVEL;
}

export function isTheftUnlocked(state: GameState): boolean {
  return theftUnlockedAt(getStage(state).level);
}

/** Diebstahlschutz (0..MAX_THEFT_PROTECTION) durch Sicherheitsdienst und Alarmanlage. */
export function theftProtection(state: GameState): number {
  return Math.min(
    MAX_THEFT_PROTECTION,
    Math.max(
      0,
      totalStaffEffect(state, 'theftProtection') +
        managementEffect(state, 'theftProtection'),
    ),
  );
}

/** Wahrscheinlichkeit eines Diebstahls je Kontrolle (0, solange gesperrt). */
export function theftChance(state: GameState): number {
  if (!isTheftUnlocked(state)) return 0;
  return THEFT_BASE_CHANCE * (1 - theftProtection(state));
}

export function shopManagementCost(
  state: GameState,
  managementId: ShopManagementId,
): number {
  const entry = SHOP_MANAGEMENT_BY_ID[managementId];
  const level = state.management[managementId] ?? 0;
  return entry.baseCost * entry.costGrowth ** level * costMultiplier(state);
}

export function canBuyShopManagement(
  state: GameState,
  managementId: ShopManagementId,
): boolean {
  return (
    isShopManagementUnlocked(state, managementId) &&
    state.money >= shopManagementCost(state, managementId)
  );
}

export function buyShopManagement(
  previous: GameState,
  managementId: ShopManagementId,
): GameState {
  if (!canBuyShopManagement(previous, managementId)) return previous;
  const cost = shopManagementCost(previous, managementId);
  if (!Number.isFinite(cost) || previous.money < cost) return previous;
  return {
    ...previous,
    money: previous.money - cost,
    management: {
      ...previous.management,
      [managementId]: (previous.management[managementId] ?? 0) + 1,
    },
  };
}

export function canStartCampaign(state: GameState): boolean {
  return (
    getStage(state).level >= 2 &&
    state.money >= MARKETING_CAMPAIGN_COST &&
    state.campaignUntil <= state.stats.playTime
  );
}

export function startCampaign(previous: GameState): GameState {
  if (!canStartCampaign(previous)) return previous;
  return {
    ...previous,
    money: previous.money - MARKETING_CAMPAIGN_COST,
    campaignUntil:
      previous.stats.playTime + MARKETING_CAMPAIGN_DURATION_SECONDS,
  };
}

export function orderAmount(state: GameState, orderId: OrderId): number {
  const order = ORDER_BY_ID[orderId];
  const completed = state.ordersCompleted[orderId] ?? 0;
  return order.amount * (1 + completed);
}

export function orderReward(state: GameState, orderId: OrderId): number {
  const order = ORDER_BY_ID[orderId];
  const completed = state.ordersCompleted[orderId] ?? 0;
  return order.reward * (1 + completed * 0.25);
}

export function canAcceptOrder(state: GameState, orderId: OrderId): boolean {
  return isOrderUnlocked(state, orderId) && state.activeOrder === null;
}

export function acceptOrder(previous: GameState, orderId: OrderId): GameState {
  if (!canAcceptOrder(previous, orderId)) return previous;
  const order = ORDER_BY_ID[orderId];
  return {
    ...previous,
    activeOrder: {
      id: orderId,
      deadline: previous.stats.playTime + order.durationSeconds,
    },
  };
}

export function canCompleteOrder(state: GameState): boolean {
  const active = state.activeOrder;
  if (!active || active.deadline < state.stats.playTime) return false;
  const order = ORDER_BY_ID[active.id];
  return (state.stock[order.goodId] ?? 0) >= orderAmount(state, active.id);
}

export function completeOrder(previous: GameState): GameState {
  if (!canCompleteOrder(previous)) return previous;
  const active = previous.activeOrder;
  if (!active) return previous;
  const order = ORDER_BY_ID[active.id];
  const amount = orderAmount(previous, active.id);
  const reward = orderReward(previous, active.id);
  return {
    ...previous,
    money: previous.money + reward,
    totalEarned: previous.totalEarned + reward,
    stock: {
      ...previous.stock,
      [order.goodId]: (previous.stock[order.goodId] ?? 0) - amount,
    },
    activeOrder: null,
    ordersCompleted: {
      ...previous.ordersCompleted,
      [active.id]: (previous.ordersCompleted[active.id] ?? 0) + 1,
    },
  };
}

// ---------------------------------------------------------------------------
// M5 – Filialen, Verträge & Konzern
// ---------------------------------------------------------------------------

export function researchEffectMultiplier(state: GameState, effect: ResearchEffect): number {
  let total = 0;
  for (const research of RESEARCH) {
    if (research.effect !== effect) continue;
    total += (state.research[research.id] ?? 0) * research.effectPerLevel;
  }
  return 1 + total;
}

export function prestigePointsAvailable(state: GameState): number {
  return Math.floor(state.totalEarned / STAGES[STAGES.length - 1].threshold);
}

export function canPrestige(state: GameState): boolean {
  return prestigePointsAvailable(state) > 0;
}

export function prestigeMultiplier(state: GameState): number {
  const points = state.prestige.points ?? 0;
  const researchBonus = researchEffectMultiplier(state, 'prestigeMultiplier') - 1;
  return 1 + points * 0.05 + researchBonus;
}

export function prestigeReset(previous: GameState): GameState {
  const available = prestigePointsAvailable(previous);
  if (available <= 0) return previous;
  const fresh = createInitialState();
  return {
    ...fresh,
    prestige: {
      runs: (previous.prestige.runs ?? 0) + 1,
      points: (previous.prestige.points ?? 0) + available,
    },
  };
}

export function branchCost(state: GameState, branchId: BranchId): number {
  const branch = BRANCH_BY_ID[branchId];
  const level = state.branches[branchId] ?? 0;
  return branch.baseCost * branch.costGrowth ** level * costMultiplier(state);
}

export function canBuyBranch(state: GameState, branchId: BranchId): boolean {
  return isBranchUnlocked(state, branchId) && state.money >= branchCost(state, branchId);
}

export function buyBranch(previous: GameState, branchId: BranchId): GameState {
  if (!canBuyBranch(previous, branchId)) return previous;
  const cost = branchCost(previous, branchId);
  if (!Number.isFinite(cost) || previous.money < cost) return previous;
  return {
    ...previous,
    money: previous.money - cost,
    branches: {
      ...previous.branches,
      [branchId]: (previous.branches[branchId] ?? 0) + 1,
    },
  };
}

export function branchDemandRate(
  state: GameState,
  branchId: BranchId,
  goodId: GoodId,
  playTime = state.stats.playTime,
): number {
  return branchDemandWithMultipliers(
    state,
    BRANCH_BY_ID[branchId],
    goodId,
    getStage(state).level,
    marketEventDemandMultiplier(state, playTime),
    researchEffectMultiplier(state, 'branchIncomeMultiplier'),
  );
}

/** Filialnachfrage je Ware bei gegebener Ausbaustufe und bereits berechneten Faktoren. */
function branchDemandWithMultipliers(
  state: GameState,
  branch: BranchDefinition,
  goodId: GoodId,
  stageLevel: number,
  eventMultiplier: number,
  researchMultiplier: number,
): number {
  if (branch.unlockLevel > stageLevel) return 0;
  const level = state.branches[branch.id] ?? 0;
  if (level <= 0) return 0;
  const demandPerLevel = branch.demand[goodId] ?? 0;
  if (demandPerLevel <= 0) return 0;
  return level * demandPerLevel * eventMultiplier * researchMultiplier;
}

/**
 * Möglicher Filialumsatz pro Sekunde, wenn alle Nachfrageprofile voll bedient
 * werden. Die tatsächliche Bedienung hängt vom verfügbaren zentralen Lager ab.
 */
export function branchIncomeRate(
  state: GameState,
  playTime = state.stats.playTime,
): number {
  let total = 0;
  for (const branch of BRANCHES) {
    if ((state.branches[branch.id] ?? 0) <= 0) continue;
    for (const good of GOODS) {
      const demand = branchDemandRate(state, branch.id, good.id, playTime);
      total += demand * priceOf(state, good.id, playTime) * branch.marketMultiplier;
    }
  }
  return total * prestigeMultiplier(state);
}

export function contractAmount(state: GameState, contractId: ContractId): number {
  const contract = CONTRACT_BY_ID[contractId];
  const level = state.contracts[contractId] ?? 0;
  return contract.amount * (1 + level);
}

export function contractReward(state: GameState, contractId: ContractId): number {
  const contract = CONTRACT_BY_ID[contractId];
  const level = state.contracts[contractId] ?? 0;
  return (
    contract.reward *
    (1 + level) *
    researchEffectMultiplier(state, 'contractRewardMultiplier')
  );
}

export function canDeliverContract(state: GameState, contractId: ContractId): boolean {
  const contract = CONTRACT_BY_ID[contractId];
  return (
    isContractUnlocked(state, contractId) &&
    (state.stock[contract.goodId] ?? 0) >= contractAmount(state, contractId)
  );
}

export function deliverContract(previous: GameState, contractId: ContractId): GameState {
  if (!canDeliverContract(previous, contractId)) return previous;
  const contract = CONTRACT_BY_ID[contractId];
  const amount = contractAmount(previous, contractId);
  const reward = contractReward(previous, contractId);
  return {
    ...previous,
    money: previous.money + reward,
    totalEarned: previous.totalEarned + reward,
    stock: {
      ...previous.stock,
      [contract.goodId]: (previous.stock[contract.goodId] ?? 0) - amount,
    },
    contracts: {
      ...previous.contracts,
      [contractId]: (previous.contracts[contractId] ?? 0) + 1,
    },
  };
}

export function researchCost(state: GameState, researchId: ResearchId): number {
  const research = RESEARCH_BY_ID[researchId];
  const level = state.research[researchId] ?? 0;
  return research.baseCost * research.costGrowth ** level * costMultiplier(state);
}

export function canBuyResearch(state: GameState, researchId: ResearchId): boolean {
  return isResearchUnlocked(state, researchId) && state.money >= researchCost(state, researchId);
}

export function buyResearch(previous: GameState, researchId: ResearchId): GameState {
  if (!canBuyResearch(previous, researchId)) return previous;
  const cost = researchCost(previous, researchId);
  if (!Number.isFinite(cost) || previous.money < cost) return previous;
  return {
    ...previous,
    money: previous.money - cost,
    research: {
      ...previous.research,
      [researchId]: (previous.research[researchId] ?? 0) + 1,
    },
  };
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

/** Freigeschaltete (gekaufte) Qualitätsstufe einer Ware. */
export function qualityUnlockedLevel(state: GameState, goodId: GoodId): number {
  if (GOOD_BY_ID[goodId].processingOnly) return 0;
  const level = state.quality[goodId] ?? 0;
  return Math.min(maxQualityLevel(), Math.max(0, Math.floor(level)));
}

/** Aktuell gewählte Qualitätsstufe einer Ware (nie über der freigeschalteten Stufe). */
export function qualityLevel(state: GameState, goodId: GoodId): number {
  if (GOOD_BY_ID[goodId].processingOnly) return 0;
  const unlocked = qualityUnlockedLevel(state, goodId);
  const level = state.qualityActive?.[goodId] ?? 0;
  return Math.min(unlocked, Math.max(0, Math.floor(level)));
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

/** Gibt zurück, ob für diese Ware gerade ein Rabatt aktiv ist. */
export function isDiscountActive(
  state: GameState,
  goodId: GoodId,
  playTime = state.stats.playTime,
): boolean {
  const discount = state.discounts[goodId];
  return (discount?.until ?? 0) > playTime && (discount?.percent ?? 0) > 0;
}

/** Verbleibende Rabattdauer in Spielsekunden. */
export function discountSecondsLeft(
  state: GameState,
  goodId: GoodId,
  playTime = state.stats.playTime,
): number {
  if (!isDiscountActive(state, goodId, playTime)) return 0;
  return Math.max(0, state.discounts[goodId].until - playTime);
}

/** Aktiver Rabattprozentsatz (0,2 = 20 %). */
export function goodDiscountPercent(
  state: GameState,
  goodId: GoodId,
  playTime = state.stats.playTime,
): number {
  if (!isDiscountActive(state, goodId, playTime)) return 0;
  return state.discounts[goodId].percent;
}

/** Preisfaktor durch einen aktiven Warenrabatt. */
export function discountPriceMultiplier(
  state: GameState,
  goodId: GoodId,
  playTime = state.stats.playTime,
): number {
  return 1 - goodDiscountPercent(state, goodId, playTime);
}

/** Nachfragefaktor durch einen aktiven Warenrabatt. */
export function discountDemandMultiplier(
  state: GameState,
  goodId: GoodId,
  playTime = state.stats.playTime,
): number {
  if (!isDiscountActive(state, goodId, playTime)) return 1;
  const percent = goodDiscountPercent(state, goodId, playTime);
  return Math.min(
    GOOD_DISCOUNT_MAX_DEMAND_MULTIPLIER,
    1 + percent / GOOD_DISCOUNT_MAX_PERCENT,
  );
}

export function canStartDiscount(state: GameState, goodId: GoodId): boolean {
  const good = GOOD_BY_ID[goodId];
  return (
    isGoodUnlocked(state, goodId) &&
    !good.processingOnly &&
    !isDiscountActive(state, goodId) &&
    ((state.stock[goodId] ?? 0) > 0 || supplyRate(state, goodId) > 0)
  );
}

/** Startet einen Warenrabatt mit frei wählbarer Stärke und Dauer. */
export function startDiscount(
  previous: GameState,
  goodId: GoodId,
  percent: number,
  durationSeconds: number,
): GameState {
  if (!canStartDiscount(previous, goodId)) return previous;
  if (
    !Number.isFinite(percent) ||
    !Number.isFinite(durationSeconds) ||
    percent <= 0 ||
    percent > GOOD_DISCOUNT_MAX_PERCENT ||
    durationSeconds <= 0 ||
    durationSeconds > GOOD_DISCOUNT_MAX_DURATION_SECONDS
  ) {
    return previous;
  }
  return {
    ...previous,
    discounts: {
      ...previous.discounts,
      [goodId]: {
        percent,
        until: previous.stats.playTime + durationSeconds,
      },
    },
  };
}

/** Sekunden bis zum nächsten Ablauf eines Warenrabatts. */
export function getTimeUntilNextDiscountChange(
  state: GameState,
  playTime = state.stats.playTime,
): number {
  let next = Infinity;
  for (const good of GOODS) {
    const discount = state.discounts[good.id];
    if ((discount?.until ?? 0) <= playTime) continue;
    next = Math.min(next, discount.until - playTime);
  }
  return next;
}

/** Kosten für die nächste Qualitätsstufe einer Ware. */
export function qualityCost(state: GameState, goodId: GoodId): number {
  const good = GOOD_BY_ID[goodId];
  const level = qualityUnlockedLevel(state, goodId);
  const base = Math.max(QUALITY_MIN_COST, good.basePrice * QUALITY_COST_PER_BASE_PRICE);
  return base * QUALITY_COST_GROWTH ** level * costMultiplier(state);
}

export function canBuyQuality(state: GameState, goodId: GoodId): boolean {
  if (!isQualityUnlocked(state)) return false;
  if (GOOD_BY_ID[goodId].processingOnly) return false;
  if (!isGoodUnlocked(state, goodId)) return false;
  if (qualityUnlockedLevel(state, goodId) >= maxQualityLevel()) return false;
  return state.money >= qualityCost(state, goodId);
}

export function buyQuality(previous: GameState, goodId: GoodId): GameState {
  if (!canBuyQuality(previous, goodId)) return previous;
  const cost = qualityCost(previous, goodId);
  if (!Number.isFinite(cost) || previous.money < cost) return previous;

  const nextLevel = qualityUnlockedLevel(previous, goodId) + 1;
  return {
    ...previous,
    money: previous.money - cost,
    quality: {
      ...previous.quality,
      [goodId]: nextLevel,
    },
    qualityActive: {
      ...previous.qualityActive,
      [goodId]: nextLevel,
    },
  };
}

/** Prüft, ob eine freigeschaltete Qualitätsstufe für diese Ware gewählt werden darf. */
export function canSetQuality(state: GameState, goodId: GoodId, level: number): boolean {
  if (!isQualityUnlocked(state)) return false;
  if (GOOD_BY_ID[goodId].processingOnly) return false;
  if (!isGoodUnlocked(state, goodId)) return false;
  if (!Number.isFinite(level) || !Number.isInteger(level)) return false;
  if (level < 0 || level > qualityUnlockedLevel(state, goodId)) return false;
  return level !== qualityLevel(state, goodId);
}

/** Wechselt kostenlos zwischen freigeschalteten Qualitätsstufen (z. B. zurück auf Standard). */
export function setQuality(previous: GameState, goodId: GoodId, level: number): GameState {
  if (!canSetQuality(previous, goodId, level)) return previous;
  return {
    ...previous,
    qualityActive: {
      ...previous.qualityActive,
      [goodId]: level,
    },
  };
}

/** Aktueller Verkaufspreis einer Ware in Euro. */
export function priceOf(state: GameState, goodId: GoodId, playTime = state.stats.playTime): number {
  const phaseIndex = SHOP_PHASES.findIndex((phase) => phase.id === getShopPhase(playTime).id);
  const phaseMultiplier = 1 + Math.max(0, phaseIndex) * MARKET_PRICE_PHASE_BONUS;
  return (
    GOOD_BY_ID[goodId].basePrice *
    priceMultiplier(state) *
    managementPriceMultiplier(state) *
    qualityPriceMultiplier(state, goodId) *
    discountPriceMultiplier(state, goodId, playTime) *
    phaseMultiplier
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
    managementDemandMultiplier(state, playTime) *
    qualityDemandMultiplier(state, goodId) *
    discountDemandMultiplier(state, goodId, playTime) *
    marketEventDemandMultiplier(state, playTime)
  );
}

function rawProductionRate(state: GameState, goodId: GoodId): number {
  let rate = 0;
  for (const producer of PRODUCERS) {
    if (producer.goodId !== goodId) continue;
    if (state.pausedProducers[producer.id]) continue;
    rate += (state.producers[producer.id] ?? 0) * producer.baseRate;
  }
  for (const supplier of SUPPLIERS) {
    if (supplier.goodId !== goodId) continue;
    if (!isSupplierUnlocked(state, supplier.id)) continue;
    if (state.pausedSuppliers[supplier.id]) continue;
    rate += (state.suppliers[supplier.id] ?? 0) * supplier.baseRate;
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
  if (state.pausedProducers[producerId]) return 0;
  return (
    (state.producers[producerId] ?? 0) * producer.baseRate * productionMultiplier(state)
  );
}

export function supplierRate(state: GameState, supplierId: SupplierId): number {
  if (!isSupplierUnlocked(state, supplierId)) return 0;
  const supplier = SUPPLIER_BY_ID[supplierId];
  if (state.pausedSuppliers[supplierId]) return 0;
  return (
    (state.suppliers[supplierId] ?? 0) *
    supplier.baseRate *
    productionMultiplier(state)
  );
}

export function supplierCost(state: GameState, supplierId: SupplierId): number {
  const supplier = SUPPLIER_BY_ID[supplierId];
  const level = state.suppliers[supplierId] ?? 0;
  return supplier.baseCost * supplier.costGrowth ** level * costMultiplier(state);
}

export function canBuySupplier(state: GameState, supplierId: SupplierId): boolean {
  return isSupplierUnlocked(state, supplierId) && state.money >= supplierCost(state, supplierId);
}

export function buySupplier(previous: GameState, supplierId: SupplierId): GameState {
  if (!canBuySupplier(previous, supplierId)) return previous;
  const cost = supplierCost(previous, supplierId);
  if (!Number.isFinite(cost) || previous.money < cost) return previous;
  return {
    ...previous,
    money: previous.money - cost,
    suppliers: {
      ...previous.suppliers,
      [supplierId]: (previous.suppliers[supplierId] ?? 0) + 1,
    },
  };
}

function processorCapacity(
  state: GameState,
  processorId: ProcessorId,
  stageLevel: number,
  productionMul: number,
): number {
  const processor = PROCESSOR_BY_ID[processorId];
  if (state.pausedProcessors[processorId]) return 0;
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

export function toggleProducerPause(previous: GameState, producerId: ProducerId): GameState {
  return {
    ...previous,
    pausedProducers: {
      ...previous.pausedProducers,
      [producerId]: !previous.pausedProducers[producerId],
    },
  };
}

export function toggleProcessorPause(previous: GameState, processorId: ProcessorId): GameState {
  return {
    ...previous,
    pausedProcessors: {
      ...previous.pausedProcessors,
      [processorId]: !previous.pausedProcessors[processorId],
    },
  };
}

export function toggleSupplierPause(previous: GameState, supplierId: SupplierId): GameState {
  return {
    ...previous,
    pausedSuppliers: {
      ...previous.pausedSuppliers,
      [supplierId]: !previous.pausedSuppliers[supplierId],
    },
  };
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
  if (level >= MAX_UPGRADE_LEVEL) return Number.POSITIVE_INFINITY;
  return upgrade.baseCost * upgrade.costGrowth ** level * costMultiplier(state);
}

export function staffCost(state: GameState, staffId: StaffId): number {
  const staff = STAFF_BY_ID[staffId];
  const level = state.staff[staffId] ?? 0;
  return staff.baseCost * staff.costGrowth ** level * costMultiplier(state);
}

interface SalesChannel {
  demand: number;
  /** Umsatz je verkaufter Einheit inkl. Prestige-Bonus. */
  unitRevenue: number;
}

interface GoodFlow {
  good: GoodDefinition;
  /** Bruttoerzeugung durch Erzeuger pro Sekunde. */
  producerRate: number;
  /** Tatsächliche Ausgangsmenge der Veredelung für diese Ware pro Sekunde. */
  processedOutput: number;
  /** Rohwareneinsatz der Veredelung pro Sekunde (nur bei Rohwaren > 0). */
  processingInput: number;
  soldRate: number;
  /** Bruttoumsatz der Ware pro Sekunde inkl. Filialen und Prestige-Bonus. */
  revenueRate: number;
  stockChange: number;
  /** Zeit bis zum Leerlaufen des Lagers im aktuellen Abschnitt (Infinity = nie). */
  timeToEmpty: number;
}

interface FlowResult {
  flows: GoodFlow[];
  grossRate: number;
  processorOutputs: Record<ProcessorId, number>;
}

/**
 * Verkauft aus Zufluss und Lager. Zuerst wird der Laden bedient, danach die
 * Filialen in Definitionsreihenfolge. Reicht der Zufluss nicht für die gesamte
 * Nachfrage und ist das Lager leer, wird der Zufluss in dieser Reihenfolge verteilt.
 */
function applySales(
  stock: number,
  inflow: number,
  channels: readonly SalesChannel[],
): {
  soldRate: number;
  revenueRate: number;
  stockChange: number;
  timeToEmpty: number;
} {
  let totalDemand = 0;
  let fullRevenueRate = 0;
  for (const channel of channels) {
    totalDemand += channel.demand;
    fullRevenueRate += channel.demand * channel.unitRevenue;
  }

  if (inflow >= totalDemand) {
    return {
      soldRate: totalDemand,
      revenueRate: fullRevenueRate,
      stockChange: inflow - totalDemand,
      timeToEmpty: Infinity,
    };
  }
  if (stock > 0) {
    return {
      soldRate: totalDemand,
      revenueRate: fullRevenueRate,
      stockChange: inflow - totalDemand,
      timeToEmpty: stock / (totalDemand - inflow),
    };
  }

  let remaining = inflow;
  let revenueRate = 0;
  for (const channel of channels) {
    const amount = Math.min(remaining, channel.demand);
    revenueRate += amount * channel.unitRevenue;
    remaining -= amount;
    if (remaining <= 0) break;
  }
  return {
    soldRate: inflow,
    revenueRate,
    stockChange: 0,
    timeToEmpty: Infinity,
  };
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
  playTime: number,
  stock: Record<GoodId, number>,
): FlowResult {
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
  const prestigeMul = prestigeMultiplier(state);
  const marketEventMul = marketEventDemandMultiplier(state, playTime);
  const branchResearchMul = researchEffectMultiplier(state, 'branchIncomeMultiplier');
  const activeBranches = BRANCHES.filter(
    (branch) => (state.branches[branch.id] ?? 0) > 0,
  );

  for (const good of GOODS) {
    if (good.unlockLevel > stageLevel) continue;

    const producerRate = producerRates[good.id];
    const processedOutput = processedByGood[good.id];
    const desiredInput = desiredInputs[good.id];
    const processingInput = desiredInput * utilization[good.id];
    const qualityDemandMul = qualityDemandMultiplier(state, good.id);
    const shopDemand = good.processingOnly
      ? 0
      : customerDemandAt(stageLevel, phaseId, good.id) *
        demandMul *
        managementDemandMultiplier(state, playTime) *
        qualityDemandMul *
        discountDemandMultiplier(state, good.id, playTime) *
        marketEventMul;
    const unitRevenue = priceOf(state, good.id, playTime) * prestigeMul;
    const currentStock = stock[good.id] ?? 0;

    const channels: SalesChannel[] = [];
    if (shopDemand > 0) {
      channels.push({ demand: shopDemand, unitRevenue });
    }
    for (const branch of activeBranches) {
      const branchDemand = branchDemandWithMultipliers(
        state,
        branch,
        good.id,
        stageLevel,
        marketEventMul,
        branchResearchMul,
      );
      if (branchDemand <= 0) continue;
      channels.push({
        demand: branchDemand,
        unitRevenue: unitRevenue * branch.marketMultiplier,
      });
    }

    let soldRate = 0;
    let revenueRate = 0;
    let stockChange: number;
    let timeToEmpty: number;

    if (desiredInput > 0) {
      if (producerRate >= desiredInput) {
        // Betriebe verbrauchen nur den laufenden Zufluss, der Rest geht in den Verkauf.
        const inflow = producerRate + processedOutput - processingInput;
        ({ soldRate, revenueRate, stockChange, timeToEmpty } = applySales(
          currentStock,
          inflow,
          channels,
        ));
      } else {
        const shortage = desiredInput - producerRate - processedOutput;
        if (currentStock > 0 && shortage > 0) {
          // Lager wird vorrangig für die Veredelung geleert; Verkauf bekommt nichts.
          stockChange = -shortage;
          timeToEmpty = currentStock / shortage;
        } else {
          // Betriebe laufen nur mit dem laufenden Zufluss, auch der Verkauf bekommt nichts.
          stockChange = 0;
          timeToEmpty = Infinity;
        }
      }
    } else {
      const inflow = producerRate + processedOutput;
      ({ soldRate, revenueRate, stockChange, timeToEmpty } = applySales(
        currentStock,
        inflow,
        channels,
      ));
    }

    flows.push({
      good,
      producerRate,
      processedOutput,
      processingInput,
      soldRate,
      revenueRate,
      stockChange,
      timeToEmpty,
    });
    grossRate += revenueRate;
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
    playTime,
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
    playTime,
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
    playTime,
    state.stock,
  );
  const flow = flows.find((entry) => entry.good.id === goodId);
  return flow ? flow.revenueRate : 0;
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
    playTime,
    state.stock,
  );
  return grossRate * (1 - wageShare(state));
}

// ---------------------------------------------------------------------------
// Ladendiebstähle (deterministisch aus der Spielzeit abgeleitet)
// ---------------------------------------------------------------------------

const THEFT_TIME_EPSILON = 1e-6;

/** Deterministische Pseudozufallszahl in [0, 1) aus Kontrollindex und Salt. */
function theftHashUnit(index: number, salt: number): number {
  let hash = (Math.imul(index | 0, 0x9e3779b1) ^ Math.imul(salt | 0, 0x85ebca6b)) >>> 0;
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x7feb352d) >>> 0;
  hash ^= hash >>> 15;
  hash = Math.imul(hash, 0x846ca68b) >>> 0;
  hash ^= hash >>> 16;
  return (hash >>> 0) / 0x1_0000_0000;
}

/**
 * Würfelt eine einzelne Diebstahl-Kontrolle aus. Die Kontrolle ist allein vom
 * Kontrollindex und der Spielzeit abhängig – damit sind Ticks und Offline-Zeit
 * exakt identisch. `riskScale` senkt Wahrscheinlichkeit und Schaden zugleich.
 */
function rollTheft(
  checkIndex: number,
  at: number,
  stageLevel: number,
  protection: number,
  stock: Record<GoodId, number>,
  money: number,
  grossRate: number,
): TheftEvent | null {
  if (stageLevel < THEFT_UNLOCK_LEVEL) return null;
  const riskScale = 1 - Math.min(MAX_THEFT_PROTECTION, Math.max(0, protection));
  const chance = THEFT_BASE_CHANCE * riskScale;
  if (chance <= 0 || theftHashUnit(checkIndex, 1) >= chance) return null;

  const makeStockEvent = (): TheftEvent | null => {
    const candidates = GOODS.filter(
      (good) =>
        good.unlockLevel <= stageLevel &&
        !good.processingOnly &&
        (stock[good.id] ?? 0) > 0,
    );
    if (candidates.length === 0) return null;
    const pickIndex = Math.min(
      candidates.length - 1,
      Math.floor(theftHashUnit(checkIndex, 3) * candidates.length),
    );
    const good = candidates[pickIndex];
    const available = stock[good.id] ?? 0;
    const share =
      THEFT_STOCK_SHARE_MIN +
      (THEFT_STOCK_SHARE_MAX - THEFT_STOCK_SHARE_MIN) * theftHashUnit(checkIndex, 4);
    const quantity = available * share * riskScale;
    if (!(quantity > 0)) return null;
    return { at, kind: 'stock', goodId: good.id, quantity, money: 0 };
  };

  const makeCashEvent = (): TheftEvent | null => {
    if (!(money > 0) || !(grossRate > 0)) return null;
    const seconds =
      THEFT_CASH_SECONDS_MIN +
      (THEFT_CASH_SECONDS_MAX - THEFT_CASH_SECONDS_MIN) * theftHashUnit(checkIndex, 5);
    const amount = Math.min(money, grossRate * seconds * riskScale);
    if (!(amount > 0)) return null;
    return { at, kind: 'cash', goodId: null, quantity: 0, money: amount };
  };

  const preferStock = theftHashUnit(checkIndex, 2) < 0.5;
  return preferStock
    ? (makeStockEvent() ?? makeCashEvent())
    : (makeCashEvent() ?? makeStockEvent());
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
  const protection = theftProtection(previous);

  const stock: Record<GoodId, number> = { ...previous.stock };
  let money = previous.money;
  let totalEarned = previous.totalEarned;
  let totalSold = 0;
  let elapsed = 0;
  let remaining = seconds;
  let nextTheftCheckIndex =
    Math.floor(Math.max(0, previous.stats.playTime) / THEFT_CHECK_INTERVAL_SECONDS) + 1;
  let lastTheftCheckAt = 0;

  while (remaining > 1e-9) {
    const playTime = previous.stats.playTime + elapsed;
    const theftCheckAt = nextTheftCheckIndex * THEFT_CHECK_INTERVAL_SECONDS;
    const timeToTheftCheck = Math.max(0, theftCheckAt - playTime);
    const stageLevel = stageLevelForEarned(totalEarned);
    const phaseId = getShopPhase(playTime).id;
    const timeToPhaseChange = getTimeUntilNextPhase(playTime);
    const timeToDiscountChange = getTimeUntilNextDiscountChange(previous, playTime);
    const timeToEventChange = getTimeUntilNextMarketEvent(playTime);
    const nextStage = STAGES.find((stage) => stage.threshold > totalEarned);

    const { flows, grossRate } = computeFlows(
      previous,
      stageLevel,
      phaseId,
      playTime,
      stock,
    );
    const capacity = storageCapacity({ ...previous, totalEarned });
    const usedStorage = GOODS.reduce((total, good) => total + (stock[good.id] ?? 0), 0);
    const availableStorage = capacity - usedStorage;
    const netStorageChange = flows.reduce((total, flow) => total + flow.stockChange, 0);
    const storageFull = availableStorage <= 0 && netStorageChange > 0;
    const timeToFull =
      availableStorage >= 0 && netStorageChange > 0
        ? availableStorage / netStorageChange
        : Infinity;
    let minTimeToEmpty = Infinity;
    for (const flow of flows) {
      if (flow.timeToEmpty < minTimeToEmpty) minTimeToEmpty = flow.timeToEmpty;
    }

    const timeToStageChange =
      nextStage && grossRate > 0
        ? Math.max(0, (nextStage.threshold - totalEarned) / grossRate)
        : Infinity;

    let dt = Math.min(
      remaining,
      timeToPhaseChange,
      timeToDiscountChange,
      timeToEventChange,
      timeToStageChange,
      minTimeToEmpty,
      timeToFull,
      timeToTheftCheck,
    );
    let discardOverflow = false;
    if (storageFull) {
      dt = Math.min(
        remaining,
        timeToPhaseChange,
        timeToDiscountChange,
        timeToEventChange,
        timeToStageChange,
        minTimeToEmpty,
        timeToTheftCheck,
      );
      discardOverflow = true;
    }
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
        soldRate,
        revenueRate,
        stockChange,
        timeToEmpty,
      } = flow;
      const effectiveStockChange =
        discardOverflow && stockChange > 0 ? 0 : stockChange;
      const currentStock = stock[good.id] ?? 0;
      const sold = soldRate * dt;

      let newStock: number;
      if (effectiveStockChange < 0) {
        newStock =
          timeToEmpty <= dt
            ? 0
            : Math.max(0, currentStock + effectiveStockChange * dt);
      } else {
        newStock = currentStock + effectiveStockChange * dt;
      }

      stock[good.id] = newStock;
      summary.goodsProduced[good.id] += (producerRate + processedOutput) * dt;
      summary.goodsSold[good.id] += sold;
      earned += revenueRate * dt;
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
    if (
      nextStage &&
      grossRate > 0 &&
      timeToStageChange <= dt
    ) {
      totalEarned = Math.max(totalEarned, nextStage.threshold);
    }

    elapsed += dt;
    remaining -= dt;

    // Diebstahl-Kontrolle genau am Intervallrand (alle 60 s Spielzeit).
    // Sie wird aus demselben Zustand gewürfelt, egal ob in 100-ms-Ticks oder
    // in einem großen Offline-Schritt simuliert wird.
    if (timeToTheftCheck <= dt + THEFT_TIME_EPSILON) {
      const checkStageLevel = stageLevelForEarned(totalEarned);
      const event = rollTheft(
        nextTheftCheckIndex,
        theftCheckAt,
        checkStageLevel,
        protection,
        stock,
        money,
        grossRate,
      );
      if (event) {
        if (event.kind === 'stock' && event.goodId) {
          const available = stock[event.goodId] ?? 0;
          const stolen = Math.min(available, event.quantity);
          if (stolen > 0) {
            stock[event.goodId] = available - stolen;
            event.quantity = stolen;
            summary.stolenGoods[event.goodId] += stolen;
            summary.thefts += 1;
            summary.theftEvents.push(event);
          }
        } else if (event.kind === 'cash') {
          const stolen = Math.min(money, event.money);
          if (stolen > 0) {
            money -= stolen;
            event.money = stolen;
            summary.stolenMoney += stolen;
            summary.thefts += 1;
            summary.theftEvents.push(event);
          }
        }
      }
      lastTheftCheckAt = Math.max(lastTheftCheckAt, theftCheckAt);
      nextTheftCheckIndex += 1;
    }
  }

  const playTimeEnd = Math.max(
    previous.stats.playTime + seconds,
    lastTheftCheckAt,
  );
  const state: GameState = {
    ...previous,
    money,
    totalEarned,
    stock,
    activeOrder:
      previous.activeOrder &&
      previous.activeOrder.deadline > playTimeEnd
        ? previous.activeOrder
        : null,
    stats: {
      ...previous.stats,
      playTime: playTimeEnd,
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

export function isUpgradeMaxed(state: GameState, upgradeId: UpgradeId): boolean {
  return (state.upgrades[upgradeId] ?? 0) >= MAX_UPGRADE_LEVEL;
}

export function canBuyUpgrade(state: GameState, upgradeId: UpgradeId): boolean {
  return !isUpgradeMaxed(state, upgradeId) && state.money >= upgradeCost(state, upgradeId);
}

export function buyUpgrade(previous: GameState, upgradeId: UpgradeId): GameState {
  if (isUpgradeMaxed(previous, upgradeId)) return previous;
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
