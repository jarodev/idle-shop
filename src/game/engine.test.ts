import { describe, expect, it } from 'vitest';
import { ACHIEVEMENTS, MAX_UPGRADE_LEVEL, OFFLINE_CAP_SECONDS, UPGRADES } from './content';
import {
  achievementProgress,
  activeCustomerPeaks,
  acceptOrder,
  advance,
  baseCustomerDemand,
  branchCost,
  branchDemandRate,
  branchIncomeRate,
  buyProcessor,
  buySupplier,
  buyProducer,
  buyQuality,
  buyShopManagement,
  buyResearch,
  buyStaff,
  buyUpgrade,
  buyBranch,
  canBuyProcessor,
  canBuySupplier,
  canBuyBranch,
  canBuyProducer,
  canBuyQuality,
  canSetQuality,
  canStartDiscount,
  canBuyShopManagement,
  canCompleteOrder,
  canStartCampaign,
  canBuyResearch,
  canDeliverContract,
  canBuyStaff,
  canBuyUpgrade,
  canPrestige,
  claimAchievement,
  claimQuest,
  clickYield,
  costMultiplier,
  createInitialState,
  customerSatisfaction,
  contractAmount,
  contractReward,
  customersUnlockedAt,
  demandMultiplier,
  demandRate,
  discountDemandMultiplier,
  discountPriceMultiplier,
  discountSecondsLeft,
  dismissTutorial,
  completeOrder,
  deliverContract,
  getNextStage,
  getActiveManagementEvent,
  getTimeUntilNextManagementEvent,
  getShopPhase,
  getStage,
  getStageProgress,
  getActiveMarketEvent,
  getTimeUntilNextMarketEvent,
  getTimeUntilNextPhase,
  goodsUnlockedAt,
  harvest,
  incomeRate,
  isAchievementComplete,
  isCustomerTypeUnlocked,
  isGoodUnlocked,
  isProcessorUnlocked,
  isProducerUnlocked,
  isQualityUnlocked,
  isDiscountActive,
  isQuestComplete,
  isStaffUnlocked,
  isSupplierUnlocked,
  isTheftUnlocked,
  isUpgradeMaxed,
  managementDemandMultiplier,
  marketEventDemandMultiplier,
  priceMultiplier,
  priceOf,
  qualityCost,
  qualityLevel,
  qualityTier,
  qualityUnlockedLevel,
  questProgress,
  prestigeMultiplier,
  prestigePointsAvailable,
  prestigeReset,
  processedOutputRate,
  processorActualOutput,
  processorCost,
  processorInputRate,
  processorOutputRate,
  supplierCost,
  supplierRate,
  toggleProcessorPause,
  toggleProducerPause,
  toggleSupplierPause,
  processorsUnlockedAt,
  producerCost,
  producerOutput,
  productionMultiplier,
  productionRate,
  researchCost,
  setM6Setting,
  setQuality,
  simulateOffline,
  startDiscount,
  shopManagementCost,
  shopManagementUnlockedAt,
  startCampaign,
  staffCost,
  staffUnlockedAt,
  storageCapacity,
  storageFillRatio,
  storageUsed,
  supplyRate,
  theftChance,
  theftProtection,
  theftUnlockedAt,
  totalIncomePerSecond,
  tutorialProgress,
  tutorialStep,
  upgradeCost,
  wageShare,
} from './engine';
import type { GameState, TheftEvent } from './types';

type StatePatch = Partial<
  Omit<
    GameState,
    | 'stock'
    | 'producers'
    | 'pausedProducers'
    | 'processors'
    | 'pausedProcessors'
    | 'quality'
    | 'discounts'
    | 'upgrades'
    | 'staff'
    | 'branches'
    | 'suppliers'
    | 'pausedSuppliers'
    | 'management'
    | 'ordersCompleted'
    | 'stats'
  >
> & {
  stock?: Partial<GameState['stock']>;
  producers?: Partial<GameState['producers']>;
  pausedProducers?: Partial<GameState['pausedProducers']>;
  processors?: Partial<GameState['processors']>;
  pausedProcessors?: Partial<GameState['pausedProcessors']>;
  quality?: Partial<GameState['quality']>;
  qualityActive?: Partial<GameState['qualityActive']>;
  discounts?: Partial<GameState['discounts']>;
  upgrades?: Partial<GameState['upgrades']>;
  staff?: Partial<GameState['staff']>;
  branches?: Partial<GameState['branches']>;
  suppliers?: Partial<GameState['suppliers']>;
  pausedSuppliers?: Partial<GameState['pausedSuppliers']>;
  management?: Partial<GameState['management']>;
  ordersCompleted?: Partial<GameState['ordersCompleted']>;
  stats?: Partial<GameState['stats']>;
};

function withState(patch: StatePatch): GameState {
  const initial = createInitialState();
  return {
    ...initial,
    ...patch,
    stock: { ...initial.stock, ...patch.stock },
    producers: { ...initial.producers, ...patch.producers },
    pausedProducers: { ...initial.pausedProducers, ...patch.pausedProducers },
    processors: { ...initial.processors, ...patch.processors },
    pausedProcessors: { ...initial.pausedProcessors, ...patch.pausedProcessors },
    quality: { ...initial.quality, ...patch.quality },
    qualityActive: {
      ...initial.qualityActive,
      ...(patch.qualityActive ?? patch.quality),
    },
    discounts: { ...initial.discounts, ...patch.discounts },
    upgrades: { ...initial.upgrades, ...patch.upgrades },
    staff: { ...initial.staff, ...patch.staff },
    branches: { ...initial.branches, ...patch.branches },
    suppliers: { ...initial.suppliers, ...patch.suppliers },
    pausedSuppliers: { ...initial.pausedSuppliers, ...patch.pausedSuppliers },
    management: { ...initial.management, ...patch.management },
    ordersCompleted: { ...initial.ordersCompleted, ...patch.ordersCompleted },
    stats: { ...initial.stats, ...patch.stats },
  };
}

describe('Startzustand', () => {
  it('beginnt ohne Geld, Ware oder Erzeuger', () => {
    const state = createInitialState();
    expect(state.money).toBe(0);
    expect(state.totalEarned).toBe(0);
    expect(state.stock).toEqual({
      apfel: 0,
      kartoffel: 0,
      ei: 0,
      honig: 0,
      apfelsaft: 0,
      milch: 0,
      getreide: 0,
      kaese: 0,
      brot: 0,
      apfelessig: 0,
      gemuese: 0,
      tomate: 0,
      tomatensuppe: 0,
      gewuerze: 0,
      mehl: 0,
      kuchen: 0,
      kaffeebohnen: 0,
      roestkaffee: 0,
      fisch: 0,
      raeucherfisch: 0,
      trauben: 0,
      wein: 0,
      kakaobohnen: 0,
      schokolade: 0,
    });

    expect(state.producers).toEqual({
      apfelbaum: 0,
      acker: 0,
      huehnerstall: 0,
      bienenstock: 0,
      milchkuh: 0,
      getreidefeld: 0,
      gemuesegarten: 0,
      gewächshaus: 0,
    });
    expect(state.processors).toEqual({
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
    });
    expect(state.quality).toEqual({
      apfel: 0,
      kartoffel: 0,
      ei: 0,
      honig: 0,
      apfelsaft: 0,
      milch: 0,
      getreide: 0,
      kaese: 0,
      brot: 0,
      apfelessig: 0,
      gemuese: 0,
      tomate: 0,
      tomatensuppe: 0,
      gewuerze: 0,
      mehl: 0,
      kuchen: 0,
      kaffeebohnen: 0,
      roestkaffee: 0,
      fisch: 0,
      raeucherfisch: 0,
      trauben: 0,
      wein: 0,
      kakaobohnen: 0,
      schokolade: 0,
    });
    expect(state.discounts).toEqual({
      apfel: { percent: 0, until: 0 },
      kartoffel: { percent: 0, until: 0 },
      ei: { percent: 0, until: 0 },
      honig: { percent: 0, until: 0 },
      apfelsaft: { percent: 0, until: 0 },
      milch: { percent: 0, until: 0 },
      getreide: { percent: 0, until: 0 },
      kaese: { percent: 0, until: 0 },
      brot: { percent: 0, until: 0 },
      apfelessig: { percent: 0, until: 0 },
      gemuese: { percent: 0, until: 0 },
      tomate: { percent: 0, until: 0 },
      tomatensuppe: { percent: 0, until: 0 },
      gewuerze: { percent: 0, until: 0 },
      mehl: { percent: 0, until: 0 },
      kuchen: { percent: 0, until: 0 },
      kaffeebohnen: { percent: 0, until: 0 },
      roestkaffee: { percent: 0, until: 0 },
      fisch: { percent: 0, until: 0 },
      raeucherfisch: { percent: 0, until: 0 },
      trauben: { percent: 0, until: 0 },
      wein: { percent: 0, until: 0 },
      kakaobohnen: { percent: 0, until: 0 },
      schokolade: { percent: 0, until: 0 },
    });
    expect(state.upgrades).toEqual({
      verkaufstheke: 0,
      preisschild: 0,
      erntekorb: 0,
      lagerhalle: 0,
    });

    expect(state.branches).toEqual({
      regionalmarkt: 0,
      hafenstadt: 0,
      hauptstadt: 0,
    });
    expect(state.contracts).toEqual({
      apfelgrosskunde: 0,
      hofkaesevertrag: 0,
      edelwarenvertrag: 0,
    });
    expect(state.research).toEqual({
      logistik: 0,
      marketing: 0,
      vertragswesen: 0,
      unternehmenswissen: 0,
    });
    expect(state.prestige).toEqual({ runs: 0, points: 0 });
    expect(state.management).toEqual({
      service: 0,
      atmosphere: 0,
      area: 0,
      shelves: 0,
      cashRegister: 0,
      alarmSystem: 0,
    });
    expect(state.campaignUntil).toBe(0);
    expect(state.activeOrder).toBeNull();
    expect(state.ordersCompleted).toEqual({
      dorffest: 0,
      bistro: 0,
      feinkost: 0,
    });
    expect(state.staff).toEqual({
      verkaeufer: 0,
      lagerist: 0,
      einkaeufer: 0,
      sicherheitsdienst: 0,
    });
    expect(state.suppliers).toEqual({
      grossmarkt: 0,
      muehle: 0,
      kaffeehandel: 0,
      fischhandel: 0,
      weinhandel: 0,
      kakaohandel: 0,
    });
    expect(totalIncomePerSecond(state)).toBe(0);
    expect(getStage(state).name).toBe('Hofladen');
    expect(getNextStage(state)?.name).toBe('Wochenmarkt');
    expect(getStageProgress(state)).toBe(0);
  });
});

describe('M4 – Erweiterte Hofproduktion', () => {
  it('schaltet Gewächshaus und Suppenküche frei', () => {
    const state = withState({ totalEarned: 500_000, money: 100_000 });
    expect(isProducerUnlocked(state, 'gewächshaus')).toBe(true);
    expect(isProcessorUnlocked(state, 'suppenkuche')).toBe(true);
    expect(processorCost(state, 'suppenkuche')).toBe(35_000);
  });

  describe('Produktionspause', () => {
    it('pausiert und startet Erzeuger, Betriebe und Zulieferer', () => {
      const state = withState({
        producers: { apfelbaum: 1 },
        processors: { kelterei: 1 },
        suppliers: { grossmarkt: 1 },
      });

      const pausedProducer = toggleProducerPause(state, 'apfelbaum');
      expect(pausedProducer.pausedProducers.apfelbaum).toBe(true);
      expect(producerOutput(pausedProducer, 'apfelbaum')).toBe(0);
      expect(toggleProducerPause(pausedProducer, 'apfelbaum').pausedProducers.apfelbaum).toBe(
        false,
      );

      const pausedProcessor = toggleProcessorPause(state, 'kelterei');
      expect(pausedProcessor.pausedProcessors.kelterei).toBe(true);
      expect(processorOutputRate(pausedProcessor, 'kelterei')).toBe(0);

      const pausedSupplier = toggleSupplierPause(state, 'grossmarkt');
      expect(pausedSupplier.pausedSuppliers.grossmarkt).toBe(true);
      expect(supplierRate(pausedSupplier, 'grossmarkt')).toBe(0);
    });

    it('stoppt die Simulation bei pausierten Produktionswegen', () => {
      const state = withState({
        producers: { apfelbaum: 1 },
        processors: { kelterei: 1 },
        suppliers: { grossmarkt: 1 },
        stock: { apfel: 10, gewuerze: 10 },
        pausedProducers: { apfelbaum: true },
        pausedProcessors: { kelterei: true },
        pausedSuppliers: { grossmarkt: true },
      });
      const { state: next, summary } = advance(state, 10);
      expect(summary.goodsProduced.apfel).toBe(0);
      expect(summary.goodsProduced.apfelsaft).toBe(0);
      expect(summary.goodsProduced.gewuerze).toBe(0);
      expect(next.stock.apfel).toBeCloseTo(0);
      expect(next.stock.gewuerze).toBeCloseTo(10);
    });
  });

  it('produziert Tomaten und verarbeitet sie zu Tomatensuppe', () => {
    const state = withState({
      totalEarned: 500_000,
      stock: { tomate: 30 },
      producers: { gewächshaus: 1 },
      processors: { suppenkuche: 1 },
      stats: { playTime: 0 },
    });
    expect(processorOutputRate(state, 'suppenkuche')).toBeCloseTo(0.18);
    expect(processorInputRate(state, 'suppenkuche')).toBeCloseTo(0.54);
    const { state: next, summary } = advance(state, 10);
    expect(summary.goodsProduced.tomatensuppe).toBeCloseTo(1.8);
    expect(summary.goodsSold.tomatensuppe).toBeCloseTo(1.8);
    expect(next.stock.tomate).toBeCloseTo(27.1);
    expect(next.stock.tomatensuppe).toBeCloseTo(0);
  });

  it('liefert Gewürze über den Großmarkt', () => {
    const state = withState({ totalEarned: 500_000, money: 40_000 });
    expect(canBuySupplier(state, 'grossmarkt')).toBe(true);
    const bought = buySupplier(state, 'grossmarkt');
    expect(bought.suppliers.grossmarkt).toBe(1);
    expect(supplierCost(bought, 'grossmarkt')).toBeCloseTo(40_000 * 1.85);
    expect(supplierRate(bought, 'grossmarkt')).toBeCloseTo(0.12);
    const { state: next, summary } = advance(bought, 10);
    expect(next.stock.gewuerze).toBeCloseTo(0);
    expect(summary.goodsProduced.gewuerze).toBeCloseTo(1.2);
  });
});

describe('Warenrabatte', () => {
  it('startet einen Rabatt und erhöht die Nachfrage', () => {
    const state = withState({ stock: { apfel: 10 } });
    expect(canStartDiscount(state, 'apfel')).toBe(true);
    const discounted = startDiscount(state, 'apfel', 0.2, 120);
    expect(discounted.discounts.apfel).toEqual({ percent: 0.2, until: 120 });
    expect(isDiscountActive(discounted, 'apfel')).toBe(true);
    expect(discountSecondsLeft(discounted, 'apfel')).toBeCloseTo(120);
    expect(discountPriceMultiplier(discounted, 'apfel')).toBeCloseTo(0.8);
    expect(discountDemandMultiplier(discounted, 'apfel')).toBeCloseTo(1.2666666667);
    expect(priceOf(discounted, 'apfel')).toBeCloseTo(1.2);
    expect(demandRate(discounted, 'apfel')).toBeCloseTo(2.5333333333);
  });

  it('beendet einen Rabatt exakt an der Ablaufgrenze', () => {
    const state = withState({ stock: { apfel: 1000 } });
    const discounted = startDiscount(state, 'apfel', 0.2, 120);
    const { state: next, summary } = advance(discounted, 121);
    expect(summary.goodsSold.apfel).toBeCloseTo(356.6666667);
    expect(next.stock.apfel).toBeCloseTo(643.3333333);
    expect(next.money).toBeCloseTo(477.24);
    expect(isDiscountActive(next, 'apfel')).toBe(false);
    expect(discountSecondsLeft(next, 'apfel')).toBe(0);
    expect(priceOf(next, 'apfel')).toBeCloseTo(1.5);
  });

  it('deckt die Nachfrage bei 75 % Rabatt auf 2×', () => {
    const state = withState({ stock: { apfel: 10 } });
    const discounted = startDiscount(state, 'apfel', 0.75, 300);
    expect(discounted.discounts.apfel).toEqual({ percent: 0.75, until: 300 });
    expect(discountDemandMultiplier(discounted, 'apfel')).toBeCloseTo(2);
    expect(demandRate(discounted, 'apfel')).toBeCloseTo(4);
    expect(priceOf(discounted, 'apfel')).toBeCloseTo(0.375);

    expect(startDiscount(state, 'apfel', 1, 300)).toBe(state);
    expect(startDiscount(state, 'apfel', 0.2, 0)).toBe(state);
  });
});

describe('Lagerkapazität', () => {
  it('berechnet Kapazität, Belegung und Ausbau', () => {
    const state = withState({
      stock: { apfel: 10, kartoffel: 5 },
      upgrades: { lagerhalle: 1 },
    });
    expect(storageCapacity(state)).toBe(150);
    expect(storageUsed(state)).toBe(15);
    expect(storageFillRatio(state)).toBeCloseTo(0.1);

    const market = withState({ totalEarned: 1_000, upgrades: { lagerhalle: 1 } });
    expect(storageCapacity(market)).toBe(200);
  });

  it('kauft die Lagerhalle und erweitert die Kapazität', () => {
    const state = withState({ money: 500 });
    const bought = buyUpgrade(state, 'lagerhalle');
    expect(bought.money).toBe(0);
    expect(bought.upgrades.lagerhalle).toBe(1);
    expect(storageCapacity(bought)).toBe(150);
  });

  it('passt den Verkaufspreis an die Ladenphase an', () => {
    const state = createInitialState();
    expect(priceOf(state, 'apfel', 0)).toBeCloseTo(1.5);
    expect(priceOf(state, 'apfel', 40)).toBeCloseTo(1.65);
    expect(priceOf(state, 'apfel', 80)).toBeCloseTo(1.8);
  });

  it('begrenzt das Lager auf die verfügbare Kapazität', () => {
    const state = withState({
      stock: { apfel: 48 },
      producers: { apfelbaum: 10 },
    });
    const { state: next } = advance(state, 10);
    expect(next.stock.apfel).toBeCloseTo(50);
    expect(storageUsed(next)).toBeCloseTo(50);
  });
});

describe('M5 – Konzern', () => {
  it('eröffnet Filialen und verkauft direkt aus dem zentralen Lager', () => {
    const state = withState({
      totalEarned: 10_000_000,
      money: 3_000_000,
      stock: { apfel: 100 },
    });
    expect(branchCost(state, 'regionalmarkt')).toBe(250_000);
    expect(canBuyBranch(state, 'regionalmarkt')).toBe(true);
    const branch = buyBranch(state, 'regionalmarkt');
    expect(branch.money).toBe(2_750_000);
    expect(branch.branches.regionalmarkt).toBe(1);
    expect(branchDemandRate(branch, 'regionalmarkt', 'apfel', 0)).toBeCloseTo(2.4);
    expect(branchIncomeRate(branch, 0)).toBeCloseTo(44.664);

    const { state: next, summary } = advance(branch, 10);
    // Laden verkauft zuerst 40,1625 Äpfel, die Filiale direkt 24 aus demselben Lager.
    expect(next.stock.apfel).toBeCloseTo(35.8375);
    expect(summary.goodsSold.apfel).toBeCloseTo(64.1625);
    expect(next.money).toBeCloseTo(2_750_096.24375);
  });

  it('lässt Laden und Filialen um den zentralen Vorrat konkurrieren', () => {
    const state = withState({
      totalEarned: 10_000_000,
      stock: { apfel: 10 },
      branches: { regionalmarkt: 1 },
    });
    const { state: next, summary } = advance(state, 2);
    // Beide Nachfrageprofile zusammen leeren das Lager vor Ablauf der 2 Sekunden.
    expect(next.stock.apfel).toBeCloseTo(0);
    expect(summary.goodsSold.apfel).toBeCloseTo(10);
    expect(next.money).toBeCloseTo(15);
  });

  it('bedient bei knappem Zufluss zuerst den Laden', () => {
    const state = withState({
      totalEarned: 10_000_000,
      producers: { milchkuh: 8 },
      branches: { hafenstadt: 1 },
    });
    const shopDemand = demandRate(state, 'milch', 0);
    const branchDemand = branchDemandRate(state, 'hafenstadt', 'milch', 0);
    const inflow = 8 * 0.2;
    expect(shopDemand).toBeLessThan(inflow);
    expect(inflow).toBeLessThan(shopDemand + branchDemand);

    const { state: next, summary } = advance(state, 1);
    const price = priceOf(state, 'milch', 0);
    // Der Laden wird voll bedient, die Hafenstadt-Filiale bekommt nur den Rest.
    const expectedRevenue =
      shopDemand * price + (inflow - shopDemand) * price * 1.15;
    expect(summary.goodsSold.milch).toBeCloseTo(inflow);
    expect(next.money).toBeCloseTo(expectedRevenue);
  });

  it('erweitert die zentrale Lagerkapazität über die Lagernetz-Forschung', () => {
    const research = { logistik: 1, marketing: 0, vertragswesen: 0, unternehmenswissen: 0 };
    const state = withState({ research });
    expect(storageCapacity(state)).toBeCloseTo(55);

    const expanded = withState({
      totalEarned: 1_000,
      upgrades: { lagerhalle: 1 },
      research,
    });
    expect(storageCapacity(expanded)).toBeCloseTo(220);

    const doubled = withState({
      research: { ...research, logistik: 2 },
    });
    expect(storageCapacity(doubled)).toBeCloseTo(60);
  });

  it('liefert Verträge und erforscht Konzernboni', () => {
    const state = withState({
      totalEarned: 10_000_000,
      money: 3_000_000,
      stock: { apfel: 100 },
    });
    expect(contractAmount(state, 'apfelgrosskunde')).toBe(100);
    expect(contractReward(state, 'apfelgrosskunde')).toBe(2_000);
    expect(canDeliverContract(state, 'apfelgrosskunde')).toBe(true);

    const delivered = deliverContract(state, 'apfelgrosskunde');
    expect(delivered.stock.apfel).toBe(0);
    expect(delivered.money).toBe(3_002_000);
    expect(delivered.contracts.apfelgrosskunde).toBe(1);

    const researched = buyResearch(delivered, 'logistik');
    expect(canBuyResearch(delivered, 'logistik')).toBe(true);
    expect(researched.money).toBe(2_802_000);
    expect(researched.research.logistik).toBe(1);
    expect(researchCost(researched, 'logistik')).toBeCloseTo(360_000);
  });

  it('wendet saisonale Ereignisse und Neugründung an', () => {
    const state = withState({ totalEarned: 10_000_000 });
    expect(getActiveMarketEvent(0)?.id).toBe('jahrmarkt');
    expect(getActiveMarketEvent(180)?.id).toBe('stadtfest');
    expect(getTimeUntilNextMarketEvent(100)).toBeCloseTo(80);
    expect(marketEventDemandMultiplier(state, 0)).toBeCloseTo(1.2);

    const prestigeState = withState({ totalEarned: 250_000_000 });
    expect(prestigePointsAvailable(prestigeState)).toBe(1);
    expect(canPrestige(prestigeState)).toBe(true);
    const reset = prestigeReset(prestigeState);
    expect(reset.prestige).toEqual({ runs: 1, points: 1 });
    expect(prestigeMultiplier(reset)).toBeCloseTo(1.05);
    expect(reset.totalEarned).toBe(0);
  });
});

describe('M3 – Ladenmanagement', () => {
  it('kauft Service, Atmosphäre und Ladenausbau', () => {
    const state = withState({
      totalEarned: 25_000,
      money: 30_000,
    });
    expect(canBuyShopManagement(state, 'service')).toBe(true);
    expect(shopManagementCost(state, 'service')).toBe(3_000);
    const serviced = buyShopManagement(state, 'service');
    expect(serviced.money).toBe(27_000);
    expect(serviced.management.service).toBe(1);
    expect(customerSatisfaction(serviced)).toBeCloseTo(1.05);

    const expanded = buyShopManagement(
      { ...serviced, money: 30_000 },
      'area',
    );
    expect(expanded.management.area).toBe(1);
    expect(managementDemandMultiplier(expanded, 0)).toBeCloseTo(1.155);
  });

  it('startet Kampagnen und wendet Laden-Events an', () => {
    const state = withState({
      totalEarned: 25_000,
      money: 1_000,
    });
    expect(canStartCampaign(state)).toBe(true);
    const campaign = startCampaign(state);
    expect(campaign.money).toBe(500);
    expect(campaign.campaignUntil).toBe(120);
    expect(managementDemandMultiplier(campaign, 10)).toBeCloseTo(1.5);

    expect(getActiveManagementEvent(0)?.id).toBe('markttag');
    expect(getActiveManagementEvent(180)?.id).toBe('dorfjahrmarkt');
    expect(getTimeUntilNextManagementEvent(100)).toBeCloseTo(80);
  });

  it('nimmt Sonderaufträge an und liefert sie ab', () => {
    const state = withState({
      totalEarned: 25_000,
      money: 500,
      stock: { apfel: 50 },
    });
    const accepted = acceptOrder(state, 'dorffest');
    expect(accepted.activeOrder).toEqual({ id: 'dorffest', deadline: 300 });
    expect(canCompleteOrder(accepted)).toBe(true);
    const completed = completeOrder(accepted);
    expect(completed.activeOrder).toBeNull();
    expect(completed.stock.apfel).toBe(0);
    expect(completed.money).toBe(750);
    expect(completed.ordersCompleted.dorffest).toBe(1);
  });
});

describe('M6 – Quests, Erfolge und Tutorial', () => {
  it('startet mit offenen Quests, Erfolgen und aktivierter Präsentation', () => {
    const state = createInitialState();
    expect(state.m6.tutorialDismissed).toBe(false);
    expect(state.m6.claimedQuests['erste-ernte']).toBe(false);
    expect(state.m6.claimedAchievements['erste-ernte']).toBe(false);
    expect(state.m6.settings).toEqual({
      graphicsEnabled: true,
      soundEnabled: true,
      musicEnabled: false,
    });
  });

  it('zeigt den nächsten Tutorial-Schritt und kann ihn überspringen', () => {
    let state = createInitialState();
    expect(tutorialStep(state)?.id).toBe('ernten');
    state = withState({ stats: { clicks: 1 } });
    expect(tutorialStep(state)?.id).toBe('erzeuger');
    state = withState({ stats: { clicks: 1 }, producers: { apfelbaum: 1 } });
    expect(tutorialStep(state)?.id).toBe('verkaufen');
    state = withState({
      stats: { clicks: 1, totalSold: 1 },
      producers: { apfelbaum: 1 },
    });
    expect(tutorialStep(state)?.id).toBe('ausbauen');
    expect(tutorialProgress(state)).toBeGreaterThan(0);
    expect(dismissTutorial(state).m6.tutorialDismissed).toBe(true);
  });

  it('berechnet Quest-/Erfolgsfortschritt und Belohnungen', () => {
    const state = withState({
      stats: { clicks: 1, totalSold: 10 },
      producers: { apfelbaum: 1 },
      quality: { apfel: 1 },
      staff: { verkaeufer: 1 },
      branches: { regionalmarkt: 1 },
    });
    expect(questProgress(state, 'erste-ernte')).toBe(1);
    expect(isQuestComplete(state, 'erste-verkaeufe')).toBe(true);
    expect(achievementProgress(state, 'hundert-verkaeufe')).toBe(0.1);
    expect(isAchievementComplete(state, 'erste-verkaeufe')).toBe(true);

    const questClaimed = claimQuest(state, 'erste-verkaeufe');
    expect(questClaimed.money).toBe(250);
    expect(questClaimed.m6.claimedQuests['erste-verkaeufe']).toBe(true);
    expect(claimQuest(questClaimed, 'erste-verkaeufe')).toBe(questClaimed);

    const achievementClaimed = claimAchievement(state, 'erste-verkaeufe');
    expect(achievementClaimed.money).toBe(50);
    expect(achievementClaimed.m6.claimedAchievements['erste-verkaeufe']).toBe(true);
  });

  it('berechnet Fortschritt für Verkäufe, Sortiment, Hof, Team, Filiale, Verträge und Forschung', () => {
    const state = withState({
      stats: { totalSold: 1_000 },
      quality: {
        apfel: 2,
        kartoffel: 2,
        ei: 2,
        honig: 2,
        apfelsaft: 2,
        milch: 2,
        kaese: 2,
      },
      producers: {
        apfelbaum: 20,
        acker: 20,
        huehnerstall: 20,
        bienenstock: 20,
        milchkuh: 20,
      },
      staff: { verkaeufer: 3, lagerist: 3, einkaeufer: 2 },
      branches: { regionalmarkt: 1 },
      contracts: { apfelgrosskunde: 1, hofkaesevertrag: 0, edelwarenvertrag: 0 },
      research: { logistik: 1, marketing: 0, vertragswesen: 0, unternehmenswissen: 0 },
    });

    expect(achievementProgress(state, 'tausend-verkaeufe')).toBe(1);
    expect(isAchievementComplete(state, 'tausend-verkaeufe')).toBe(true);
    expect(achievementProgress(state, 'zehntausend-verkaeufe')).toBeCloseTo(0.1);
    expect(achievementProgress(state, 'sortimentsprofi')).toBe(1);
    expect(achievementProgress(state, 'hofimperium')).toBe(1);
    expect(achievementProgress(state, 'teamleitung')).toBe(1);
    expect(isAchievementComplete(state, 'filialist')).toBe(true);
    expect(isAchievementComplete(state, 'vertragspartner')).toBe(true);
    expect(isAchievementComplete(state, 'forschergeist')).toBe(true);
    expect(isAchievementComplete(state, 'umsatzprofi')).toBe(false);

    const claimed = claimAchievement(state, 'filialist');
    expect(claimed.money).toBe(50_000);
    expect(claimed.totalEarned).toBe(50_000);
    expect(claimed.m6.claimedAchievements.filialist).toBe(true);
  });

  it('schaltet Grafik, Sound und Musik optional aus', () => {
    const state = createInitialState();
    const muted = setM6Setting(state, 'soundEnabled', false);
    expect(muted.m6.settings.soundEnabled).toBe(false);
    const noGraphics = setM6Setting(muted, 'graphicsEnabled', false);
    expect(noGraphics.m6.settings.graphicsEnabled).toBe(false);
    expect(setM6Setting(noGraphics, 'musicEnabled', true).m6.settings.musicEnabled).toBe(true);
  });

  it('begrenzt Ausbauten auf die Maximalstufe', () => {
    for (const upgrade of UPGRADES) {
      const nearMax = withState({
        money: 1e30,
        upgrades: { [upgrade.id]: MAX_UPGRADE_LEVEL - 1 },
      });
      expect(isUpgradeMaxed(nearMax, upgrade.id)).toBe(false);
      expect(canBuyUpgrade(nearMax, upgrade.id)).toBe(true);
      expect(Number.isFinite(upgradeCost(nearMax, upgrade.id))).toBe(true);

      const maxed = buyUpgrade(nearMax, upgrade.id);
      expect(maxed.upgrades[upgrade.id]).toBe(MAX_UPGRADE_LEVEL);
      expect(isUpgradeMaxed(maxed, upgrade.id)).toBe(true);
      expect(upgradeCost(maxed, upgrade.id)).toBe(Number.POSITIVE_INFINITY);
      expect(canBuyUpgrade(maxed, upgrade.id)).toBe(false);
      expect(buyUpgrade(maxed, upgrade.id)).toBe(maxed);
    }
  });

  it('schaltet die Weltherrschaft erst mit allen anderen Erfolgen und vollen Ausbauten frei', () => {
    const initial = createInitialState();
    expect(initial.m6.claimedAchievements.weltherrschaft).toBe(false);
    expect(achievementProgress(initial, 'weltherrschaft')).toBe(0);

    const maxedUpgrades = Object.fromEntries(
      UPGRADES.map((upgrade) => [upgrade.id, MAX_UPGRADE_LEVEL]),
    ) as GameState['upgrades'];
    const maxed = withState({ upgrades: maxedUpgrades });
    expect(achievementProgress(maxed, 'weltherrschaft')).toBe(0);
    expect(isAchievementComplete(maxed, 'weltherrschaft')).toBe(false);

    const allClaimed = { ...initial.m6.claimedAchievements };
    for (const achievement of ACHIEVEMENTS) {
      if (achievement.id !== 'weltherrschaft') allClaimed[achievement.id] = true;
    }
    const claimedWithoutUpgrades: GameState = {
      ...initial,
      m6: { ...initial.m6, claimedAchievements: allClaimed },
    };
    expect(achievementProgress(claimedWithoutUpgrades, 'weltherrschaft')).toBe(0);
    expect(isAchievementComplete(claimedWithoutUpgrades, 'weltherrschaft')).toBe(false);

    const halfUpgrades = withState({
      upgrades: {
        verkaufstheke: MAX_UPGRADE_LEVEL,
        preisschild: MAX_UPGRADE_LEVEL,
        erntekorb: 0,
        lagerhalle: 0,
      },
    });
    const halfClaimed: GameState = {
      ...halfUpgrades,
      m6: { ...halfUpgrades.m6, claimedAchievements: allClaimed },
    };
    expect(achievementProgress(halfClaimed, 'weltherrschaft')).toBeCloseTo(0.5);
    expect(isAchievementComplete(halfClaimed, 'weltherrschaft')).toBe(false);

    const complete: GameState = {
      ...maxed,
      m6: { ...maxed.m6, claimedAchievements: allClaimed },
    };
    expect(achievementProgress(complete, 'weltherrschaft')).toBe(1);
    expect(isAchievementComplete(complete, 'weltherrschaft')).toBe(true);

    const claimed = claimAchievement(complete, 'weltherrschaft');
    expect(claimed.money).toBe(1_000_000);
    expect(claimed.totalEarned).toBe(1_000_000);
    expect(claimed.m6.claimedAchievements.weltherrschaft).toBe(true);
    expect(claimAchievement(claimed, 'weltherrschaft')).toBe(claimed);
  });
});

describe('Aktives Ernten', () => {
  it('legt Äpfel ins Lager und zählt Klicks', () => {
    let state = harvest(createInitialState());
    expect(state.stock.apfel).toBe(1);
    expect(state.stats.clicks).toBe(1);

    state = { ...state, upgrades: { ...state.upgrades, erntekorb: 2 } };
    expect(clickYield(state)).toBe(3);

    state = harvest(state);
    expect(state.stock.apfel).toBe(4);
    expect(state.stats.clicks).toBe(2);
  });

  it('verändert den Ausgangszustand nicht', () => {
    const before = createInitialState();
    const after = harvest(before);
    expect(before.stock.apfel).toBe(0);
    expect(after).not.toBe(before);
  });
});

describe('advance – Verkauf und Produktion', () => {
  it('ignoriert ungültige Zeitschritte', () => {
    const state = createInitialState();
    for (const invalid of [0, -5, Number.NaN, Number.POSITIVE_INFINITY]) {
      const result = advance(state, invalid);
      expect(result.state).toBe(state);
      expect(result.summary.moneyEarned).toBe(0);
    }
  });

  it('verkauft vorhandenes Lager bis zur Nachfragegrenze', () => {
    const state = withState({ stock: { apfel: 10, kartoffel: 0, ei: 0 } });
    const { state: next, summary } = advance(state, 2);

    // Nachfrage: 2 Äpfel/s, Preis 1,5 € -> 4 Äpfel verkauft, 6 € verdient.
    expect(next.stock.apfel).toBe(6);
    expect(next.money).toBe(6);
    expect(next.totalEarned).toBe(6);
    expect(next.stats.totalSold).toBe(4);
    expect(next.stats.playTime).toBe(2);
    expect(summary.goodsSold.apfel).toBe(4);
    expect(summary.goodsProduced.apfel).toBe(0);
    expect(summary.moneyEarned).toBe(6);
    expect(state.stock.apfel).toBe(10);
  });

  it('verkauft nicht mehr als vorhanden', () => {
    const state = withState({ stock: { apfel: 1, kartoffel: 0, ei: 0 } });
    const { state: next, summary } = advance(state, 10);
    expect(next.stock.apfel).toBe(0);
    expect(summary.goodsSold.apfel).toBeCloseTo(1);
    expect(next.money).toBeCloseTo(1.5);
  });

  it('verkauft bei geringer Produktion sofort alles', () => {
    const state = withState({ producers: { apfelbaum: 1, acker: 0, huehnerstall: 0 } });
    const { state: next, summary } = advance(state, 10);

    // 0,5 Äpfel/s < 2 Äpfel/s Nachfrage -> alles wird direkt verkauft.
    expect(summary.goodsProduced.apfel).toBeCloseTo(5);
    expect(summary.goodsSold.apfel).toBeCloseTo(5);
    expect(next.stock.apfel).toBe(0);
    expect(next.money).toBeCloseTo(7.5);
  });

  it('nutzt das Lager, bis es leer ist, und verkauft danach nur die Produktion', () => {
    const state = withState({
      stock: { apfel: 1, kartoffel: 0, ei: 0 },
      producers: { apfelbaum: 1, acker: 0, huehnerstall: 0 },
    });
    const { state: next, summary } = advance(state, 2);

    // Produktion 0,5/s, Nachfrage 2/s, Lager 1:
    // 1/1,5 s = 2/3 s lang volle Nachfrage, danach 4/3 s lang nur Produktion.
    const expectedSold = 2 * (2 / 3) + 0.5 * (2 - 2 / 3);
    expect(summary.goodsSold.apfel).toBeCloseTo(expectedSold);
    expect(summary.goodsSold.apfel).toBeCloseTo(2);
    expect(next.stock.apfel).toBeCloseTo(0);
    expect(next.money).toBeCloseTo(3);
  });

  it('baut bei Überproduktion Lagerbestand auf', () => {
    const state = withState({ producers: { apfelbaum: 8, acker: 0, huehnerstall: 0 } });
    const { state: next, summary } = advance(state, 10);

    // Produktion 4/s, Nachfrage 2/s -> 20 verkauft, 20 bleiben übrig.
    expect(summary.goodsSold.apfel).toBeCloseTo(20);
    expect(summary.goodsProduced.apfel).toBeCloseTo(40);
    expect(next.stock.apfel).toBeCloseTo(20);
    expect(next.money).toBeCloseTo(30);
  });

  it('addiert Erträge mehrerer Waren', () => {
    const state = withState({
      producers: { apfelbaum: 2, acker: 1, huehnerstall: 0 },
    });
    const { state: next } = advance(state, 10);

    // Äpfel: 1/s * 1,5 € = 1,5 €/s; Kartoffeln: 0,4/s * 3 € = 1,2 €/s.
    expect(next.money).toBeCloseTo(27);
  });
});

describe('Ausbauten und Preise', () => {
  it('berechnet Preis-, Nachfrage- und Klick-Boni aus den Ausbauten', () => {
    const state = withState({
      upgrades: { verkaufstheke: 2, preisschild: 3, erntekorb: 4 },
    });
    expect(priceMultiplier(state)).toBeCloseTo(1.3);
    // Nachfrage apfel: 2/s * (1 + 2 * 0,2) = 2,8/s.
    expect(demandRate(state, 'apfel')).toBeCloseTo(2.8);
    expect(priceOf(state, 'ei')).toBeCloseTo(9.23);
    expect(clickYield(state)).toBe(5);
  });

  it('wirkt sich auf den tatsächlichen Verkauf aus', () => {
    const state = withState({
      stock: { apfel: 100, kartoffel: 0, ei: 0 },
      upgrades: { verkaufstheke: 1, preisschild: 1, erntekorb: 0 },
    });
    const { state: next, summary } = advance(state, 10);
    // Nachfrage 2 * 1,2 = 2,4/s, Preis 1,5 * 1,1 = 1,65 €.
    expect(summary.goodsSold.apfel).toBeCloseTo(24);
    expect(next.money).toBeCloseTo(39.6);
  });

  it('berechnet den aktuellen Umsatz pro Sekunde', () => {
    const state = withState({
      producers: { apfelbaum: 1, acker: 0, huehnerstall: 0 },
      upgrades: { verkaufstheke: 0, preisschild: 1, erntekorb: 0 },
    });
    expect(incomeRate(state, 'apfel')).toBeCloseTo(0.825);
    expect(incomeRate(state, 'kartoffel')).toBe(0);

    const withStock = withState({
      stock: { apfel: 5, kartoffel: 0, ei: 0 },
      upgrades: { verkaufstheke: 0, preisschild: 1, erntekorb: 0 },
    });
    expect(incomeRate(withStock, 'apfel')).toBeCloseTo(3.3);
  });
});

describe('Kaufen', () => {
  it('kauft Erzeuger, zieht Kosten ab und erhöht den Preis', () => {
    const state = withState({ money: 100 });
    expect(producerCost(state, 'apfelbaum')).toBe(15);
    expect(canBuyProducer(state, 'apfelbaum')).toBe(true);

    const bought = buyProducer(state, 'apfelbaum');
    expect(bought.money).toBe(85);
    expect(bought.producers.apfelbaum).toBe(1);
    expect(productionRate(bought, 'apfel')).toBe(0.5);
    expect(producerCost(bought, 'apfelbaum')).toBeCloseTo(15 * 1.15);
    expect(state.producers.apfelbaum).toBe(0);
    expect(state.money).toBe(100);
  });

  it('kauft nicht ohne genug Geld', () => {
    const state = withState({ money: 10 });
    expect(canBuyProducer(state, 'apfelbaum')).toBe(false);
    expect(buyProducer(state, 'apfelbaum')).toBe(state);
  });

  it('kauft Ausbauten und verteuert sie stufenweise', () => {
    const state = withState({ money: 100 });
    expect(upgradeCost(state, 'verkaufstheke')).toBe(60);
    expect(canBuyUpgrade(state, 'verkaufstheke')).toBe(true);

    const bought = buyUpgrade(state, 'verkaufstheke');
    expect(bought.money).toBe(40);
    expect(bought.upgrades.verkaufstheke).toBe(1);
    expect(upgradeCost(bought, 'verkaufstheke')).toBeCloseTo(96);
    expect(canBuyUpgrade(bought, 'verkaufstheke')).toBe(false);
    expect(buyUpgrade(bought, 'verkaufstheke')).toBe(bought);
  });
});

describe('Offline-Fortschritt', () => {
  it('rechnet Abwesenheitszeit an', () => {
    const state = withState({
      money: 5,
      producers: { apfelbaum: 4, acker: 0, huehnerstall: 0 },
    });
    const { state: next, result } = simulateOffline(state, 10);

    // 4 Apfelbäume = 2 Äpfel/s = exakt die Nachfrage -> 20 Äpfel * 1,5 € = 30 €.
    expect(next.money).toBeCloseTo(35);
    expect(result.elapsedSeconds).toBe(10);
    expect(result.appliedSeconds).toBe(10);
    expect(result.capped).toBe(false);
    expect(result.summary.moneyEarned).toBeCloseTo(30);
  });

  it('kappt die angerechnete Zeit auf das Maximum', () => {
    const state = withState({ producers: { apfelbaum: 4, acker: 0, huehnerstall: 0 } });
    const elapsed = OFFLINE_CAP_SECONDS + 3600;
    const { state: next, result } = simulateOffline(state, elapsed);

    expect(result.appliedSeconds).toBe(OFFLINE_CAP_SECONDS);
    expect(result.capped).toBe(true);
    expect(result.elapsedSeconds).toBe(elapsed);
    expect(next.money).toBeCloseTo(2 * 1.65 * OFFLINE_CAP_SECONDS);
    expect(next).toEqual(advance(state, OFFLINE_CAP_SECONDS).state);
  });

  it('behandelt negative oder ungültige Zeiten als null', () => {
    const state = withState({ producers: { apfelbaum: 1, acker: 0, huehnerstall: 0 } });
    for (const invalid of [-10, Number.NaN, Number.POSITIVE_INFINITY]) {
      const { state: next, result } = simulateOffline(state, invalid);
      expect(result.appliedSeconds).toBe(0);
      expect(result.capped).toBe(false);
      expect(next).toBe(state);
    }
  });
});

describe('Freischaltungen', () => {
  it('hält neue Waren und Erzeuger anfangs gesperrt', () => {
    const state = createInitialState();
    expect(isGoodUnlocked(state, 'apfel')).toBe(true);
    expect(isGoodUnlocked(state, 'kartoffel')).toBe(true);
    expect(isGoodUnlocked(state, 'ei')).toBe(true);
    expect(isGoodUnlocked(state, 'honig')).toBe(false);
    expect(isGoodUnlocked(state, 'milch')).toBe(false);
    expect(isGoodUnlocked(state, 'gemuese')).toBe(false);
    expect(isProducerUnlocked(state, 'bienenstock')).toBe(false);

    // Auch mit viel Geld lässt sich ein gesperrter Erzeuger nicht kaufen.
    const rich = withState({ money: 1_000_000 });
    expect(canBuyProducer(rich, 'bienenstock')).toBe(false);
    expect(buyProducer(rich, 'bienenstock')).toBe(rich);
  });

  it('schaltet Waren über Ausbaustufen frei', () => {
    expect(goodsUnlockedAt(0).map((good) => good.id)).toEqual(['apfel', 'kartoffel', 'ei']);
    expect(goodsUnlockedAt(1).map((good) => good.id)).toEqual(['honig', 'apfelsaft']);
    expect(goodsUnlockedAt(2).map((good) => good.id)).toEqual([
      'milch',
      'getreide',
      'mehl',
      'kaese',
      'brot',
      'kuchen',
    ]);
    expect(goodsUnlockedAt(3).map((good) => good.id)).toEqual([
      'gemuese',
      'apfelessig',
      'tomate',
      'tomatensuppe',
      'gewuerze',
      'kaffeebohnen',
      'roestkaffee',
    ]);
    expect(goodsUnlockedAt(4).map((good) => good.id)).toEqual([
      'fisch',
      'raeucherfisch',
      'trauben',
      'wein',
    ]);
    expect(goodsUnlockedAt(5).map((good) => good.id)).toEqual([
      'kakaobohnen',
      'schokolade',
    ]);

    const market = withState({ totalEarned: 1_000 });
    expect(isGoodUnlocked(market, 'honig')).toBe(true);
    expect(isProducerUnlocked(market, 'bienenstock')).toBe(true);
    expect(isGoodUnlocked(market, 'milch')).toBe(false);
    expect(isProducerUnlocked(market, 'milchkuh')).toBe(false);

    expect(isGoodUnlocked(withState({ totalEarned: 25_000 }), 'milch')).toBe(true);
    expect(isGoodUnlocked(withState({ totalEarned: 500_000 }), 'gemuese')).toBe(true);
  });

  it('lässt freigeschaltete Erzeuger produzieren und verkaufen', () => {
    const market = withState({ totalEarned: 1_000, money: 1_200 });
    const bought = buyProducer(market, 'bienenstock');
    expect(bought.producers.bienenstock).toBe(1);
    expect(bought.money).toBe(0);

    const { state: next, summary } = advance(bought, 10);
    // 0,22 Honig/s * 10 s = 2,2 Honig, Nachfrage 0,8/s reicht aus; Preis 10,2 €.
    expect(summary.goodsSold.honig).toBeCloseTo(2.2);
    expect(next.money).toBeCloseTo(2.2 * 10.2);
    expect(incomeRate(bought, 'honig')).toBeCloseTo(0.22 * 10.2);
  });

  it('produziert und verkauft keine gesperrten Waren', () => {
    const state = createInitialState();
    state.stock.honig = 10;
    state.producers.bienenstock = 3;

    const { state: next, summary } = advance(state, 10);
    expect(summary.goodsSold.honig).toBe(0);
    expect(summary.goodsProduced.honig).toBe(0);
    expect(next.stock.honig).toBe(10);
    expect(next.money).toBe(0);
    expect(incomeRate(state, 'honig')).toBe(0);
    expect(productionRate(state, 'honig')).toBe(0);
    expect(producerOutput(state, 'bienenstock')).toBe(0);
  });
});

describe('Team & Personal', () => {
  const unlocked = () => withState({ totalEarned: 25_000, money: 50_000 });

  it('schaltet Personal ab dem Dorfladen frei', () => {
    const early = withState({ totalEarned: 1_000, money: 50_000 });
    expect(isStaffUnlocked(early, 'verkaeufer')).toBe(false);
    expect(canBuyStaff(early, 'verkaeufer')).toBe(false);
    expect(buyStaff(early, 'verkaeufer')).toBe(early);
    expect(staffUnlockedAt(1)).toEqual([]);
    expect(staffUnlockedAt(2).map((staff) => staff.id)).toEqual([
      'verkaeufer',
      'lagerist',
      'einkaeufer',
    ]);

    const dorfladen = unlocked();
    expect(isStaffUnlocked(dorfladen, 'verkaeufer')).toBe(true);
    expect(canBuyStaff(dorfladen, 'verkaeufer')).toBe(true);
    expect(canBuyStaff(withState({ totalEarned: 25_000, money: 0 }), 'verkaeufer')).toBe(false);
  });

  it('stellt Mitarbeiter ein und zieht die Kosten ab', () => {
    const state = unlocked();
    expect(staffCost(state, 'verkaeufer')).toBe(2_500);
    const hired = buyStaff(state, 'verkaeufer');
    expect(hired.staff.verkaeufer).toBe(1);
    expect(hired.money).toBe(47_500);
    expect(staffCost(hired, 'verkaeufer')).toBeCloseTo(2_500 * 1.75);
    expect(wageShare(hired)).toBeCloseTo(0.05);
    expect(demandMultiplier(hired)).toBeCloseTo(1.12);
    expect(state.staff.verkaeufer).toBe(0);
    expect(state.money).toBe(50_000);

    const poor = withState({ totalEarned: 25_000, money: 10 });
    expect(buyStaff(poor, 'verkaeufer')).toBe(poor);
  });

  it('wendet Boni von Verkäufer, Lagerist und Einkäufer an', () => {
    const state = withState({
      totalEarned: 25_000,
      money: 100_000,
      producers: { apfelbaum: 1 },
      staff: { verkaeufer: 1, lagerist: 1, einkaeufer: 2 },
    });
    expect(wageShare(state)).toBeCloseTo(0.05 + 0.04 + 2 * 0.03);
    expect(productionMultiplier(state)).toBeCloseTo(1.1);
    expect(productionRate(state, 'apfel')).toBeCloseTo(0.55);
    expect(producerOutput(state, 'apfelbaum')).toBeCloseTo(0.55);
    expect(costMultiplier(state)).toBeCloseTo(0.9);
    expect(producerCost(state, 'apfelbaum')).toBeCloseTo(15 * 1.15 * 0.9);
    expect(upgradeCost(state, 'verkaufstheke')).toBeCloseTo(60 * 0.9);
    expect(staffCost(state, 'verkaeufer')).toBeCloseTo(2_500 * 1.75 * 0.9);
    // Nachfrage: Stammkunden 2 + Marktbesucher 0,4 + Genießer 0,15 = 2,55; ×1,12.
    expect(baseCustomerDemand(state, 'apfel')).toBeCloseTo(2.55);
    expect(demandRate(state, 'apfel')).toBeCloseTo(2.55 * 1.12);
  });

  it('deckelt Lohnquote und Einkäufer-Rabatt', () => {
    const capped = withState({
      totalEarned: 25_000,
      staff: { verkaeufer: 100, lagerist: 100, einkaeufer: 100 },
    });
    expect(wageShare(capped)).toBe(0.7);
    expect(costMultiplier(capped)).toBeCloseTo(0.4);
  });

  it('zieht Löhne vom Umsatz ab und weist sie in der Zusammenfassung aus', () => {
    const state = withState({
      totalEarned: 25_000,
      stock: { apfel: 100 },
      staff: { verkaeufer: 1 },
    });
    const { state: next, summary } = advance(state, 10);
    // Nachfrage 2,856/s, Preis 1,5 € -> 10 s = 42,84 € Brutto; 5 % Lohn = 2,142 €.
    const gross = 2.856 * 10 * 1.5;
    expect(summary.goodsSold.apfel).toBeCloseTo(28.56);
    expect(next.money).toBeCloseTo(gross * 0.95);
    expect(next.totalEarned).toBeCloseTo(25_000 + gross);
    expect(summary.moneyEarned).toBeCloseTo(gross * 0.95);
    expect(summary.wagesPaid).toBeCloseTo(gross * 0.05);
    expect(next.stock.apfel).toBeCloseTo(100 - 28.56);
  });

  it('berechnet die Netto-Einnahmen pro Sekunde nach Löhnen', () => {
    const state = withState({
      totalEarned: 25_000,
      stock: { apfel: 100 },
      staff: { verkaeufer: 1 },
    });
    // Brutto 2,856 Äpfel/s × 1,5 € = 4,284 €/s; netto ×0,95.
    expect(incomeRate(state, 'apfel')).toBeCloseTo(4.284);
    expect(totalIncomePerSecond(state)).toBeCloseTo(4.284 * 0.95);
  });
});

describe('Kundentypen & Stoßzeiten', () => {
  it('wechselt die Ladenphasen im Zyklus', () => {
    expect(getShopPhase(0).id).toBe('vormittag');
    expect(getShopPhase(39.99).id).toBe('vormittag');
    expect(getShopPhase(40).id).toBe('mittag');
    expect(getShopPhase(79.99).id).toBe('mittag');
    expect(getShopPhase(80).id).toBe('feierabend');
    expect(getShopPhase(119.99).id).toBe('feierabend');
    expect(getShopPhase(120).id).toBe('vormittag');
    expect(getTimeUntilNextPhase(35)).toBeCloseTo(5);
    expect(getTimeUntilNextPhase(40)).toBeCloseTo(40);
    expect(getTimeUntilNextPhase(100)).toBeCloseTo(20);
  });

  it('schaltet Kundentypen über Ausbaustufen frei', () => {
    const start = createInitialState();
    expect(isCustomerTypeUnlocked(start, 'stammkunden')).toBe(true);
    expect(isCustomerTypeUnlocked(start, 'marktbesucher')).toBe(false);
    expect(customersUnlockedAt(0).map((customer) => customer.id)).toEqual(['stammkunden']);
    expect(customersUnlockedAt(1).map((customer) => customer.id)).toEqual(['marktbesucher']);
    expect(customersUnlockedAt(2).map((customer) => customer.id)).toEqual(['geniesser']);
    expect(customersUnlockedAt(3).map((customer) => customer.id)).toEqual(['stadtkunden']);

    expect(isCustomerTypeUnlocked(withState({ totalEarned: 1_000 }), 'marktbesucher')).toBe(true);
    expect(isCustomerTypeUnlocked(withState({ totalEarned: 25_000 }), 'geniesser')).toBe(true);
    expect(isCustomerTypeUnlocked(withState({ totalEarned: 500_000 }), 'stadtkunden')).toBe(true);
  });

  it('wendet Vorlieben und Stoßzeiten auf die Nachfrage an', () => {
    const start = createInitialState();
    expect(demandRate(start, 'apfel', 0)).toBeCloseTo(2);
    expect(demandRate(start, 'apfel', 80)).toBeCloseTo(3);
    expect(demandRate(start, 'honig', 0)).toBe(0);
    expect(activeCustomerPeaks(start, 80).map((customer) => customer.id)).toEqual(['stammkunden']);
    expect(activeCustomerPeaks(start, 40)).toEqual([]);

    const market = withState({ totalEarned: 1_000 });
    // Mittag: Marktbesucher ×1,5 (0,4 Äpfel/s → 0,6), Stammkunden normal 2 → 2,6.
    expect(demandRate(market, 'apfel', 40)).toBeCloseTo(2.6);
    // Feierabend: Stammkunden 2×1,5 = 3, Marktbesucher 0,4 → 3,4.
    expect(demandRate(market, 'apfel', 80)).toBeCloseTo(3.4);
    expect(activeCustomerPeaks(market, 40).map((customer) => customer.id)).toEqual([
      'marktbesucher',
    ]);
    expect(demandRate(market, 'honig', 0)).toBeCloseTo(0.8);
  });

  it('simuliert Stoßzeiten beim Verkauf exakt mit', () => {
    const state = withState({ stock: { apfel: 100 }, stats: { playTime: 70 } });
    const { state: next, summary } = advance(state, 20);
    // 70–80 s Mittag: 2 Äpfel/s (10 s → 20); 80–90 s Feierabend: 3 Äpfel/s (10 s → 30).
    expect(summary.goodsSold.apfel).toBeCloseTo(50);
    expect(next.stock.apfel).toBeCloseTo(50);
    expect(next.money).toBeCloseTo(87);
    expect(next.stats.playTime).toBeCloseTo(90);
  });

  it('berücksichtigt neue Kundentypen beim Stufenaufstieg im Zeitschritt', () => {
    const state = withState({
      totalEarned: 990,
      stock: { apfel: 1_000 },
      stats: { playTime: 5 },
    });
    const { state: next, summary } = advance(state, 10);
    // 990 → 1.000 dauert 10/3 s bei 2 Äpfeln/s (3 €/s): 20/3 Äpfel, 10 €.
    // Danach Marktbesucher (0,4 Äpfel/s) → 2,4/s für 20/3 s: 16 Äpfel, 24 €.
    expect(summary.goodsSold.apfel).toBeCloseTo(68 / 3);
    expect(next.totalEarned).toBeCloseTo(1024);
    expect(next.money).toBeCloseTo(34);
  });

  it('liefert bei 100-ms-Ticks dasselbe Ergebnis wie ein großer Zeitschritt', () => {
    const state = withState({
      totalEarned: 25_000,
      money: 123,
      stock: { apfel: 800, honig: 5 },
      producers: { apfelbaum: 6, bienenstock: 2, acker: 2 },
      upgrades: { verkaufstheke: 1, preisschild: 1, erntekorb: 1 },
      staff: { verkaeufer: 1, lagerist: 1, einkaeufer: 1 },
      stats: { playTime: 37 },
    });
    const whole = advance(state, 300);
    let stepState = state;
    let earned = 0;
    for (let i = 0; i < 3000; i += 1) {
      const step = advance(stepState, 0.1);
      stepState = step.state;
      earned += step.summary.moneyEarned;
    }
    expect(stepState.money).toBeCloseTo(whole.state.money, 4);
    expect(stepState.totalEarned).toBeCloseTo(whole.state.totalEarned, 4);
    expect(stepState.stock.apfel).toBeCloseTo(whole.state.stock.apfel, 4);
    expect(stepState.stock.honig).toBeCloseTo(whole.state.stock.honig, 4);
    expect(stepState.stats.totalSold).toBeCloseTo(whole.state.stats.totalSold, 4);
    expect(earned).toBeCloseTo(whole.summary.moneyEarned, 4);
  });
});

describe('Veredelung', () => {
  it('schaltet Verarbeitungsbetriebe über Ausbaustufen frei', () => {
    expect(processorsUnlockedAt(0)).toEqual([]);
    expect(processorsUnlockedAt(1).map((processor) => processor.id)).toEqual(['kelterei']);
    expect(processorsUnlockedAt(2).map((processor) => processor.id)).toEqual([
      'kaeserei',
      'backstube',
      'konditorei',
    ]);
    expect(processorsUnlockedAt(3).map((processor) => processor.id)).toEqual([
      'essigerei',
      'suppenkuche',
      'roesterei',
    ]);
    expect(processorsUnlockedAt(4).map((processor) => processor.id)).toEqual([
      'raeucherei',
      'weinkellerei',
    ]);
    expect(processorsUnlockedAt(5).map((processor) => processor.id)).toEqual([
      'schokoladenmanufaktur',
    ]);

    const start = withState({ money: 100_000 });
    expect(isProcessorUnlocked(start, 'kelterei')).toBe(false);
    expect(canBuyProcessor(start, 'kelterei')).toBe(false);
    expect(buyProcessor(start, 'kelterei')).toBe(start);

    const market = withState({ totalEarned: 1_000, money: 5_000 });
    expect(isProcessorUnlocked(market, 'kelterei')).toBe(true);
    expect(processorCost(market, 'kelterei')).toBe(2_000);
    const built = buyProcessor(market, 'kelterei');
    expect(built.processors.kelterei).toBe(1);
    expect(built.money).toBe(3_000);
    expect(processorCost(built, 'kelterei')).toBeCloseTo(2_000 * 1.75);
    expect(processorOutputRate(built, 'kelterei')).toBeCloseTo(0.2);
    expect(processorInputRate(built, 'kelterei')).toBeCloseTo(0.6);
    expect(processorOutputRate(built, 'kaeserei')).toBe(0);
    expect(built.processors.kelterei).toBe(1);

    const rich = withState({ totalEarned: 25_000, money: 100, staff: { einkaeufer: 2 } });
    // Einkäufer: -10 % auf 12.000 € Baukosten der Käserei.
    expect(processorCost(rich, 'kaeserei')).toBeCloseTo(12_000 * 0.9);
  });

  it('verarbeitet Rohware vorrangig vor dem Verkauf', () => {
    const state = withState({
      totalEarned: 1_000,
      stock: { apfel: 100 },
      processors: { kelterei: 1 },
      stats: { playTime: 0 },
    });
    // Kelterei: 0,6 Äpfel/s → 0,2 Apfelsaft/s. Nachfrage Apfelsaft (Marktbesucher) 0,12/s.
    expect(incomeRate(state, 'apfel')).toBe(0);
    expect(processorActualOutput(state, 'kelterei')).toBeCloseTo(0.2);
    expect(incomeRate(state, 'apfelsaft')).toBeCloseTo(0.12 * 13.2);
    expect(processedOutputRate(state, 'apfelsaft')).toBeCloseTo(0.2);
    expect(supplyRate(state, 'apfelsaft')).toBeCloseTo(0.2);

    const { state: next, summary } = advance(state, 10);
    expect(summary.goodsSold.apfel).toBe(0);
    expect(summary.goodsProduced.apfel).toBe(0);
    expect(summary.goodsProduced.apfelsaft).toBeCloseTo(2);
    expect(summary.goodsSold.apfelsaft).toBeCloseTo(1.2);
    expect(next.stock.apfel).toBeCloseTo(94);
    expect(next.stock.apfelsaft).toBeCloseTo(0.8);
    expect(next.money).toBeCloseTo(1.2 * 13.2);
    expect(next.stats.totalSold).toBeCloseTo(1.2);
  });

  it('verkauft nur den Überschuss, der nicht verarbeitet wird', () => {
    const state = withState({
      totalEarned: 1_000,
      producers: { apfelbaum: 10 }, // 5 Äpfel/s
      processors: { kelterei: 1 }, // verbraucht 0,6 Äpfel/s
      stats: { playTime: 0 },
    });
    const { state: next, summary } = advance(state, 10);
    // Überschuss 4,4/s; Nachfrage Äpfel 2,4/s → 2,0/s landen im Lager.
    expect(summary.goodsProduced.apfel).toBeCloseTo(50);
    expect(summary.goodsSold.apfel).toBeCloseTo(24);
    expect(next.stock.apfel).toBeCloseTo(20);
    expect(summary.goodsProduced.apfelsaft).toBeCloseTo(2);
    expect(summary.goodsSold.apfelsaft).toBeCloseTo(1.2);
    expect(next.stock.apfelsaft).toBeCloseTo(0.8);
    expect(next.money).toBeCloseTo(24 * 1.5 + 1.2 * 13.2);
  });

  it('drosselt die Veredelung, wenn das Lager leer läuft', () => {
    const state = withState({
      totalEarned: 1_000,
      stock: { apfel: 1 },
      producers: { apfelbaum: 1 }, // 0,5/s
      processors: { kelterei: 1 }, // Bedarf 0,6/s → 0,1/s aus dem Lager
      stats: { playTime: 0 },
    });
    const { state: next, summary } = advance(state, 20);
    // 10 s volle Auslastung, danach 0,5/0,6 = 5/6.
    const producedJuice = 0.2 * 10 + 0.2 * (0.5 / 0.6) * 10;
    expect(next.stock.apfel).toBeCloseTo(0);
    expect(next.stock.apfelsaft).toBeCloseTo(producedJuice - 0.12 * 20);
    expect(summary.goodsProduced.apfel).toBeCloseTo(10);
    expect(summary.goodsProduced.apfelsaft).toBeCloseTo(producedJuice);
    expect(summary.goodsSold.apfelsaft).toBeCloseTo(2.4);
    expect(summary.goodsSold.apfel).toBe(0);
    expect(next.money).toBeCloseTo(2.4 * 13.2);
  });

  it('verarbeitet Getreide ausschließlich in der Backstube', () => {
    const state = withState({
      totalEarned: 25_000,
      producers: { getreidefeld: 1 }, // 0,4 Getreide/s
      processors: { backstube: 1 }, // Bedarf 0,6/s, Ausgang 0,3/s
      stats: { playTime: 0 },
    });
    expect(isGoodUnlocked(state, 'getreide')).toBe(true);
    expect(isGoodUnlocked(state, 'brot')).toBe(true);
    expect(demandRate(state, 'getreide')).toBe(0);
    // Auslastung 0,4/0,6 = 2/3 → 0,2 Brot/s; Nachfrage Brot 0,42/s.
    expect(processorActualOutput(state, 'backstube')).toBeCloseTo(0.2);
    const { state: next, summary } = advance(state, 10);
    expect(summary.goodsProduced.getreide).toBeCloseTo(4);
    expect(summary.goodsSold.getreide).toBe(0);
    expect(next.stock.getreide).toBeCloseTo(0);
    expect(summary.goodsProduced.brot).toBeCloseTo(2);
    expect(summary.goodsSold.brot).toBeCloseTo(2);
    expect(next.money).toBeCloseTo(2 * 18.3);
  });

  it('lässt gesperrte Betriebe nicht arbeiten', () => {
    const state = withState({ stock: { apfel: 100 }, processors: { kelterei: 3 } });
    const { state: next, summary } = advance(state, 10);
    expect(processorOutputRate(state, 'kelterei')).toBe(0);
    expect(processorActualOutput(state, 'kelterei')).toBe(0);
    expect(summary.goodsProduced.apfelsaft).toBe(0);
    expect(summary.goodsSold.apfel).toBeCloseTo(20);
    expect(next.stock.apfel).toBeCloseTo(80);
  });

  it('wendet den Lageristen-Bonus auch auf die Veredelung an', () => {
    const state = withState({
      totalEarned: 25_000,
      stock: { apfel: 100 },
      processors: { kelterei: 1 },
      staff: { lagerist: 1 },
    });
    expect(processorOutputRate(state, 'kelterei')).toBeCloseTo(0.2 * 1.1);
    expect(processorInputRate(state, 'kelterei')).toBeCloseTo(0.2 * 1.1 * 3);
  });

  it('zieht Löhne auch von Einnahmen aus verarbeiteten Waren ab', () => {
    const state = withState({
      totalEarned: 25_000,
      stock: { apfelsaft: 100 },
      staff: { verkaeufer: 1 },
    });
    const { state: next, summary } = advance(state, 10);
    // Nachfrage Apfelsaft: 0,12 (Marktbesucher) + 0,15 (Genießer) = 0,27; ×1,12.
    const sold = 0.27 * 1.12 * 10;
    const gross = sold * 13.2;
    expect(summary.goodsSold.apfelsaft).toBeCloseTo(sold);
    expect(summary.moneyEarned).toBeCloseTo(gross * 0.95);
    expect(summary.wagesPaid).toBeCloseTo(gross * 0.05);
    expect(next.money).toBeCloseTo(gross * 0.95);
    expect(next.totalEarned).toBeCloseTo(25_000 + gross);
  });

  it('liefert bei 100-ms-Ticks mit Veredelung dasselbe Ergebnis wie ein großer Zeitschritt', () => {
    const state = withState({
      totalEarned: 25_000,
      money: 123,
      stock: { apfel: 40, getreide: 8, milch: 12, honig: 3 },
      producers: { apfelbaum: 5, getreidefeld: 3, milchkuh: 2, bienenstock: 2, acker: 2 },
      processors: { kelterei: 2, kaeserei: 2, backstube: 2 },
      upgrades: { verkaufstheke: 1, preisschild: 1, erntekorb: 1 },
      staff: { verkaeufer: 1, lagerist: 1, einkaeufer: 1 },
      stats: { playTime: 37 },
    });
    const whole = advance(state, 200);
    let stepState = state;
    let earned = 0;
    for (let i = 0; i < 2000; i += 1) {
      const step = advance(stepState, 0.1);
      stepState = step.state;
      earned += step.summary.moneyEarned;
    }
    expect(stepState.money).toBeCloseTo(whole.state.money, 3);
    expect(stepState.totalEarned).toBeCloseTo(whole.state.totalEarned, 3);
    expect(stepState.stock.apfel).toBeCloseTo(whole.state.stock.apfel, 3);
    expect(stepState.stock.apfelsaft).toBeCloseTo(whole.state.stock.apfelsaft, 3);
    expect(stepState.stock.kaese).toBeCloseTo(whole.state.stock.kaese, 3);
    expect(stepState.stock.brot).toBeCloseTo(whole.state.stock.brot, 3);
    expect(stepState.stats.totalSold).toBeCloseTo(whole.state.stats.totalSold, 3);
    expect(earned).toBeCloseTo(whole.summary.moneyEarned, 3);
  });
});

describe('Veredelungsketten', () => {
  it('schaltet die neuen Zulieferer und Betriebe mit der passenden Ausbaustufe frei', () => {
    const dorfladen = withState({ totalEarned: 25_000 });
    expect(isSupplierUnlocked(dorfladen, 'muehle')).toBe(true);
    expect(isProcessorUnlocked(dorfladen, 'konditorei')).toBe(true);
    expect(isSupplierUnlocked(dorfladen, 'kaffeehandel')).toBe(false);
    expect(isProcessorUnlocked(dorfladen, 'roesterei')).toBe(false);

    const stadtladen = withState({ totalEarned: 500_000 });
    expect(isSupplierUnlocked(stadtladen, 'kaffeehandel')).toBe(true);
    expect(isProcessorUnlocked(stadtladen, 'roesterei')).toBe(true);
    expect(isSupplierUnlocked(stadtladen, 'fischhandel')).toBe(false);

    const handelskette = withState({ totalEarned: 10_000_000 });
    expect(isSupplierUnlocked(handelskette, 'fischhandel')).toBe(true);
    expect(isSupplierUnlocked(handelskette, 'weinhandel')).toBe(true);
    expect(isProcessorUnlocked(handelskette, 'raeucherei')).toBe(true);
    expect(isProcessorUnlocked(handelskette, 'weinkellerei')).toBe(true);
    expect(isSupplierUnlocked(handelskette, 'kakaohandel')).toBe(false);

    const konzern = withState({ totalEarned: 250_000_000 });
    expect(isSupplierUnlocked(konzern, 'kakaohandel')).toBe(true);
    expect(isProcessorUnlocked(konzern, 'schokoladenmanufaktur')).toBe(true);
  });

  it('mahlt Mehl in der Mühle und backt Kuchen in der Konditorei', () => {
    const state = withState({
      totalEarned: 25_000,
      money: 25_000,
      stats: { playTime: 0 },
    });
    expect(supplierCost(state, 'muehle')).toBe(8_000);
    expect(processorCost(state, 'konditorei')).toBe(10_000);
    let next = buySupplier(state, 'muehle');
    next = buyProcessor(next, 'konditorei');
    expect(next.suppliers.muehle).toBe(1);
    expect(next.processors.konditorei).toBe(1);

    expect(supplierRate(next, 'muehle')).toBeCloseTo(0.24);
    expect(processorOutputRate(next, 'konditorei')).toBeCloseTo(0.12);
    expect(processorInputRate(next, 'konditorei')).toBeCloseTo(0.24);
    expect(isGoodUnlocked(next, 'mehl')).toBe(true);
    expect(isGoodUnlocked(next, 'kuchen')).toBe(true);
    expect(demandRate(next, 'mehl')).toBe(0);
    expect(canBuyQuality(next, 'mehl')).toBe(false);

    const result = advance(next, 10);
    expect(result.summary.goodsProduced.mehl).toBeCloseTo(2.4);
    expect(result.summary.goodsSold.mehl).toBe(0);
    expect(result.summary.goodsProduced.kuchen).toBeCloseTo(1.2);
    expect(result.summary.goodsSold.kuchen).toBeCloseTo(1.2);
    expect(result.state.stock.mehl).toBeCloseTo(0);
    expect(result.state.stock.kuchen).toBeCloseTo(0);
    expect(result.state.money).toBeCloseTo(next.money + 1.2 * 58);
  });

  it('röstet Kaffeebohnen in der Rösterei zu Röstkaffee', () => {
    const state = withState({
      totalEarned: 500_000,
      suppliers: { kaffeehandel: 1 },
      processors: { roesterei: 1 },
      stats: { playTime: 0 },
    });
    expect(supplierRate(state, 'kaffeehandel')).toBeCloseTo(0.32);
    expect(processorInputRate(state, 'roesterei')).toBeCloseTo(0.32);
    expect(demandRate(state, 'kaffeebohnen')).toBe(0);

    const { state: next, summary } = advance(state, 10);
    expect(summary.goodsProduced.kaffeebohnen).toBeCloseTo(3.2);
    expect(summary.goodsProduced.roestkaffee).toBeCloseTo(1.6);
    expect(summary.goodsSold.roestkaffee).toBeCloseTo(1.6);
    expect(next.stock.kaffeebohnen).toBeCloseTo(0);
    expect(next.money).toBeCloseTo(1.6 * 84);
  });

  it('veredelt Fisch, Trauben und Kakaobohnen aus den Zulieferern', () => {
    const state = withState({
      totalEarned: 250_000_000,
      suppliers: { fischhandel: 1, weinhandel: 1, kakaohandel: 1 },
      processors: { raeucherei: 1, weinkellerei: 1, schokoladenmanufaktur: 1 },
      stats: { playTime: 0 },
    });
    const { summary } = advance(state, 10);
    expect(summary.goodsProduced.raeucherfisch).toBeCloseTo(1.8);
    expect(summary.goodsProduced.wein).toBeCloseTo(1.6);
    expect(summary.goodsProduced.schokolade).toBeCloseTo(1.2);
    expect(summary.goodsSold.raeucherfisch).toBeCloseTo(1.8);
    expect(summary.goodsSold.wein).toBeCloseTo(1.6);
    expect(summary.goodsSold.schokolade).toBeCloseTo(1.2);
  });

  it('schaltet die Essigerei über Ausbaustufe 3 frei', () => {
    const stadtladen = withState({ totalEarned: 500_000 });
    expect(isProcessorUnlocked(stadtladen, 'essigerei')).toBe(true);
    expect(processorCost(stadtladen, 'essigerei')).toBe(25_000);

    const hofladen = withState({ totalEarned: 0, money: 100_000 });
    expect(isProcessorUnlocked(hofladen, 'essigerei')).toBe(false);
    expect(canBuyProcessor(hofladen, 'essigerei')).toBe(false);
    expect(buyProcessor(hofladen, 'essigerei')).toBe(hofladen);
  });

  it('verarbeitet Apfelsaft zu Apfelessig (Veredelungskette)', () => {
    const state = withState({
      totalEarned: 500_000,
      stock: { apfelsaft: 50 },
      processors: { essigerei: 1 },
      stats: { playTime: 0 },
    });
    // Essigerei: 0,1 Apfelessig/s, Bedarf 0,2 Apfelsaft/s. Nachfrage Apfelessig (Stadtkunden) 0,15/s.
    expect(isGoodUnlocked(state, 'apfelessig')).toBe(true);
    expect(processorOutputRate(state, 'essigerei')).toBeCloseTo(0.1);
    expect(processorInputRate(state, 'essigerei')).toBeCloseTo(0.2);
    expect(demandRate(state, 'apfelessig')).toBeCloseTo(0.328125);

    const { state: next, summary } = advance(state, 10);
    // 0,1 * 10 = 1 Apfelessig erzeugt; 0,15 * 10 = 1,5 Nachfrage, aber nur 1 vorhanden → 1 verkauft.
    expect(summary.goodsProduced.apfelessig).toBeCloseTo(1);
    expect(summary.goodsSold.apfelessig).toBeCloseTo(1);
    expect(next.stock.apfelessig).toBeCloseTo(0);
    expect(next.stock.apfelsaft).toBeCloseTo(50 - 2); // 0,2 * 10 verbraucht
    expect(next.money).toBeCloseTo(1 * 42.5);
    expect(summary.goodsSold.apfelsaft).toBeCloseTo(0); // Apfelsaft wird nur verarbeitet, nicht direkt verkauft
  });

  it('drosselt die Essigerei bei knappem Apfelsaft', () => {
    const state = withState({
      totalEarned: 500_000,
      stock: { apfelsaft: 1 },
      processors: { essigerei: 1 }, // Bedarf 0,2 Apfelsaft/s
      stats: { playTime: 0 },
    });
    const { state: next, summary } = advance(state, 5);
    // Nur 1 Apfelsaft im Lager, Bedarf 0,2/s → nach 5 s leer (0,2 * 5 = 1)
    expect(next.stock.apfelsaft).toBeCloseTo(0);
    expect(summary.goodsProduced.apfelessig).toBeCloseTo(0.5); // 0,1 * 5 = 0,5
  });
});

describe('Qualitätsstufen', () => {
  it('sind ab Dorfladen verfügbar', () => {
    const hofladen = withState({ totalEarned: 0 });
    expect(isQualityUnlocked(hofladen)).toBe(false);

    const dorfladen = withState({ totalEarned: 25_000 });
    expect(isQualityUnlocked(dorfladen)).toBe(true);
  });

  it('sind für reine Rohwaren (Getreide) nicht verfügbar', () => {
    const dorfladen = withState({ totalEarned: 25_000 });
    expect(canBuyQuality(dorfladen, 'getreide')).toBe(false);
    expect(qualityLevel(dorfladen, 'getreide')).toBe(0);
  });

  it('erhöhen Preis und verringern Nachfrage pro Stufe', () => {
    const dorfladen = withState({ money: 10_000, totalEarned: 25_000 });
    expect(qualityLevel(dorfladen, 'apfel')).toBe(0);
    expect(qualityTier(dorfladen, 'apfel').level).toBe(0);

    const nachKauf = buyQuality(dorfladen, 'apfel');
    expect(qualityLevel(nachKauf, 'apfel')).toBe(1);
    expect(qualityTier(nachKauf, 'apfel').name).toBe('Fein');
    expect(priceOf(nachKauf, 'apfel')).toBeCloseTo(priceOf(dorfladen, 'apfel') * 1.25);
    expect(demandRate(nachKauf, 'apfel')).toBeCloseTo(demandRate(dorfladen, 'apfel') * 0.9);

    const premium = buyQuality(nachKauf, 'apfel');
    expect(qualityLevel(premium, 'apfel')).toBe(2);
    expect(qualityTier(premium, 'apfel').name).toBe('Premium');
    expect(priceOf(premium, 'apfel')).toBeCloseTo(priceOf(dorfladen, 'apfel') * 1.6);
    expect(demandRate(premium, 'apfel')).toBeCloseTo(demandRate(dorfladen, 'apfel') * 0.75);

    const nichtMehr = buyQuality(premium, 'apfel');
    expect(qualityLevel(nichtMehr, 'apfel')).toBe(2);
    expect(canBuyQuality(nichtMehr, 'apfel')).toBe(false);
  });

  it('können vor Dorfladen nicht gekauft werden', () => {
    const hofladen = withState({ money: 100_000 });
    expect(canBuyQuality(hofladen, 'apfel')).toBe(false);
    expect(buyQuality(hofladen, 'apfel')).toBe(hofladen);
  });

  it('lassen sich kostenlos wieder auf eine niedrigere freigeschaltete Stufe zurückstellen', () => {
    const dorfladen = withState({ money: 10_000, totalEarned: 25_000 });
    const fein = buyQuality(dorfladen, 'apfel');
    const premium = buyQuality(fein, 'apfel');
    expect(qualityUnlockedLevel(premium, 'apfel')).toBe(2);
    expect(qualityLevel(premium, 'apfel')).toBe(2);

    const standard = setQuality(premium, 'apfel', 0);
    expect(standard.money).toBe(premium.money);
    expect(qualityLevel(standard, 'apfel')).toBe(0);
    expect(qualityTier(standard, 'apfel').name).toBe('Standard');
    expect(priceOf(standard, 'apfel')).toBeCloseTo(priceOf(dorfladen, 'apfel'));
    expect(demandRate(standard, 'apfel')).toBeCloseTo(demandRate(dorfladen, 'apfel'));

    // Die freigeschaltete Stufe bleibt erhalten; Kosten und Fortschritt sinken nicht.
    expect(qualityUnlockedLevel(standard, 'apfel')).toBe(2);
    expect(qualityCost(standard, 'apfel')).toBe(qualityCost(premium, 'apfel'));
    expect(canBuyQuality(standard, 'apfel')).toBe(false);
    expect(questProgress(standard, 'qualitaet')).toBe(1);

    const wiederFein = setQuality(standard, 'apfel', 1);
    expect(qualityLevel(wiederFein, 'apfel')).toBe(1);
    expect(priceOf(wiederFein, 'apfel')).toBeCloseTo(priceOf(fein, 'apfel'));

    const wiederPremium = setQuality(standard, 'apfel', 2);
    expect(qualityLevel(wiederPremium, 'apfel')).toBe(2);
    expect(priceOf(wiederPremium, 'apfel')).toBeCloseTo(priceOf(premium, 'apfel'));

    // Nicht freigeschaltete oder ungültige Stufen werden abgelehnt.
    expect(canSetQuality(standard, 'apfel', 1)).toBe(true);
    expect(canSetQuality(standard, 'apfel', 0)).toBe(false);
    expect(setQuality(standard, 'apfel', 3)).toBe(standard);
    expect(setQuality(standard, 'apfel', -1)).toBe(standard);
    expect(setQuality(standard, 'apfel', 1.5)).toBe(standard);
    expect(setQuality(standard, 'getreide', 0)).toBe(standard);
    const ohneKauf = withState({ totalEarned: 25_000 });
    expect(setQuality(ohneKauf, 'apfel', 1)).toBe(ohneKauf);
    expect(canSetQuality(ohneKauf, 'apfel', 1)).toBe(false);
  });

  it('kosten Geld und steigern sich mit jeder Stufe', () => {
    const dorfladen = withState({ money: 10_000, totalEarned: 25_000 });
    const ersteKosten = qualityCost(dorfladen, 'apfel');
    expect(ersteKosten).toBeGreaterThan(0);

    const nachErsten = buyQuality(dorfladen, 'apfel');
    expect(nachErsten.money).toBeCloseTo(dorfladen.money - ersteKosten);

    const zweiteKosten = qualityCost(nachErsten, 'apfel');
    expect(zweiteKosten).toBeGreaterThan(ersteKosten);

    const nachZweiten = buyQuality(nachErsten, 'apfel');
    expect(nachZweiten.money).toBeCloseTo(nachErsten.money - zweiteKosten);
  });

  it('berücksichtigen den Einkäufer-Rabatt bei den Kosten', () => {
    const dorfladen = withState({ totalEarned: 25_000 });
    const mitEinkaeufer = withState({
      totalEarned: 25_000,
      staff: { einkaeufer: 1 },
    });
    expect(qualityCost(mitEinkaeufer, 'apfel')).toBeCloseTo(
      qualityCost(dorfladen, 'apfel') * 0.95,
    );
  });

  it('ziehen bei 100-ms-Ticks dasselbe Ergebnis nach wie ein großer Zeitschritt mit Qualität', () => {
    const state = withState({
      totalEarned: 25_000,
      money: 500,
      stock: { apfel: 20, kartoffel: 10, ei: 5 },
      quality: { apfel: 2, kartoffel: 1 },
      upgrades: { preisschild: 1 },
      staff: { verkaeufer: 1 },
      stats: { playTime: 10 },
    });
    const whole = advance(state, 100);
    let stepState = state;
    for (let i = 0; i < 1000; i += 1) {
      const step = advance(stepState, 0.1);
      stepState = step.state;
    }
    expect(stepState.money).toBeCloseTo(whole.state.money, 3);
    expect(stepState.stock.apfel).toBeCloseTo(whole.state.stock.apfel, 3);
    expect(stepState.stock.kartoffel).toBeCloseTo(whole.state.stock.kartoffel, 3);
  });
});

describe('Ausbaustufen', () => {
  it('wechselt die Stufe anhand des Gesamtumsatzes', () => {
    expect(getStage(withState({ totalEarned: 999.99 })).name).toBe('Hofladen');
    expect(getStage(withState({ totalEarned: 1000 })).name).toBe('Wochenmarkt');
    expect(getStage(withState({ totalEarned: 25_000 })).name).toBe('Dorfladen');
    expect(getStage(withState({ totalEarned: 500_000 })).name).toBe('Stadtladen');
    expect(getStage(withState({ totalEarned: 10_000_000 })).name).toBe('Handelskette');
    expect(getStage(withState({ totalEarned: 250_000_000 })).name).toBe('Handelskonzern');
  });

  it('berechnet den Fortschritt zur nächsten Stufe', () => {
    expect(getStageProgress(withState({ totalEarned: 500 }))).toBeCloseTo(0.5);
    expect(getStageProgress(withState({ totalEarned: 1000 }))).toBe(0);
    // Wochenmarkt (1.000) bis Dorfladen (25.000): Mitte bei 13.000.
    expect(getStageProgress(withState({ totalEarned: 13_000 }))).toBeCloseTo(0.5);
    const finalState = withState({ totalEarned: 250_000_000 });
    expect(getNextStage(finalState)).toBeNull();
    expect(getStageProgress(finalState)).toBe(1);
  });
});

describe('Ladendiebe & Sicherheit', () => {
  const stadtladen = (patch: StatePatch = {}) =>
    withState({
      totalEarned: 500_000,
      money: 10_000,
      stock: { apfel: 1_000_000 },
      ...patch,
    });

  it('wird erst ab dem Stadtladen freigeschaltet', () => {
    const dorfladen = withState({
      totalEarned: 25_000,
      money: 100_000,
      stock: { apfel: 10_000 },
    });
    expect(isTheftUnlocked(dorfladen)).toBe(false);
    expect(theftUnlockedAt(2)).toBe(false);
    expect(theftUnlockedAt(3)).toBe(true);
    expect(theftChance(dorfladen)).toBe(0);

    const { summary } = advance(dorfladen, 600);
    expect(summary.thefts).toBe(0);
    expect(summary.theftEvents).toEqual([]);
    expect(summary.stolenMoney).toBe(0);
    expect(summary.stolenGoods.apfel).toBe(0);

    const stadt = stadtladen();
    expect(isTheftUnlocked(stadt)).toBe(true);
    expect(theftChance(stadt)).toBeCloseTo(0.4);
  });

  it('schaltet Sicherheitsdienst und Alarmanlage ab dem Stadtladen frei', () => {
    const state = withState({ totalEarned: 500_000, money: 100_000 });
    expect(staffUnlockedAt(3).map((staff) => staff.id)).toEqual(['sicherheitsdienst']);
    expect(shopManagementUnlockedAt(3).map((entry) => entry.id)).toEqual(['alarmSystem']);
    expect(isStaffUnlocked(state, 'sicherheitsdienst')).toBe(true);

    expect(staffCost(state, 'sicherheitsdienst')).toBe(9_000);
    const hired = buyStaff(state, 'sicherheitsdienst');
    expect(hired.staff.sicherheitsdienst).toBe(1);
    expect(hired.money).toBe(91_000);
    expect(wageShare(hired)).toBeCloseTo(0.04);
    expect(theftProtection(hired)).toBeCloseTo(0.08);
    expect(theftChance(hired)).toBeCloseTo(0.4 * 0.92);

    expect(shopManagementCost(state, 'alarmSystem')).toBe(18_000);
    const secured = buyShopManagement(state, 'alarmSystem');
    expect(secured.management.alarmSystem).toBe(1);
    expect(secured.money).toBe(82_000);
    expect(theftProtection(secured)).toBeCloseTo(0.1);
    expect(theftChance(secured)).toBeCloseTo(0.4 * 0.9);

    const early = withState({ totalEarned: 25_000, money: 100_000 });
    expect(canBuyStaff(early, 'sicherheitsdienst')).toBe(false);
    expect(buyStaff(early, 'sicherheitsdienst')).toBe(early);
    expect(canBuyShopManagement(early, 'alarmSystem')).toBe(false);
    expect(buyShopManagement(early, 'alarmSystem')).toBe(early);
  });

  it('kombiniert und deckelt den Diebstahlschutz', () => {
    const combined = stadtladen({
      staff: { sicherheitsdienst: 2 },
      management: { alarmSystem: 1 },
    });
    expect(theftProtection(combined)).toBeCloseTo(0.26);
    expect(theftChance(combined)).toBeCloseTo(0.4 * 0.74);

    const capped = stadtladen({
      staff: { sicherheitsdienst: 100 },
      management: { alarmSystem: 100 },
    });
    expect(theftProtection(capped)).toBeCloseTo(0.85);
    expect(theftChance(capped)).toBeCloseTo(0.4 * 0.15);
  });

  it('lässt Diebe alle 60 s aus der Kasse stehlen', () => {
    const state = stadtladen();
    const { state: next, summary } = advance(state, 120);

    expect(summary.thefts).toBe(1);
    const event = summary.theftEvents[0];
    expect(event.at).toBe(120);
    expect(event.kind).toBe('cash');
    expect(event.money).toBeGreaterThan(0);
    expect(summary.stolenMoney).toBeCloseTo(event.money);
    expect(summary.stolenGoods.apfel).toBe(0);
    expect(next.money).toBeCloseTo(
      state.money + summary.moneyEarned - summary.stolenMoney,
      6,
    );
  });

  it('lässt Diebe Lagerware entwenden', () => {
    const state = stadtladen({ stats: { playTime: 420 } });
    const { state: next, summary } = advance(state, 60);

    expect(summary.thefts).toBe(1);
    const event = summary.theftEvents[0];
    expect(event.at).toBe(480);
    expect(event.kind).toBe('stock');
    expect(event.goodId).toBe('apfel');
    expect(event.quantity).toBeGreaterThan(0);
    expect(summary.stolenGoods.apfel).toBeCloseTo(event.quantity);
    expect(summary.stolenMoney).toBe(0);
    expect(next.stock.apfel).toBeLessThan(state.stock.apfel);
  });

  it('senkt mit Schutz Risiko und Schaden', () => {
    const unprotected = stadtladen({ stats: { playTime: 420 } });
    const guarded = stadtladen({
      management: { alarmSystem: 1 },
      stats: { playTime: 420 },
    });

    const raw = advance(unprotected, 60);
    const secured = advance(guarded, 60);

    expect(raw.summary.thefts).toBe(1);
    expect(secured.summary.thefts).toBe(1);
    expect(raw.summary.theftEvents[0].kind).toBe('stock');
    expect(secured.summary.theftEvents[0].kind).toBe('stock');
    expect(secured.summary.theftEvents[0].quantity).toBeCloseTo(
      raw.summary.theftEvents[0].quantity * 0.9,
      6,
    );

    const fortified = stadtladen({
      management: { alarmSystem: 3 },
      stats: { playTime: 420 },
    });
    const prevented = advance(fortified, 60);
    expect(prevented.summary.thefts).toBe(0);
    expect(prevented.summary.theftEvents).toEqual([]);
  });

  it('simuliert Diebstähle in 100-ms-Ticks und offline identisch', () => {
    const state = stadtladen({ stats: { playTime: 0 } });
    const whole = advance(state, 600);

    let stepped = state;
    const events: TheftEvent[] = [];
    for (let i = 0; i < 6000; i += 1) {
      const step = advance(stepped, 0.1);
      stepped = step.state;
      events.push(...step.summary.theftEvents);
    }

    expect(whole.summary.thefts).toBeGreaterThan(0);
    expect(events.map((event) => [event.at, event.kind, event.goodId])).toEqual(
      whole.summary.theftEvents.map((event) => [event.at, event.kind, event.goodId]),
    );
    expect(events.length).toBe(whole.summary.theftEvents.length);
    for (let i = 0; i < events.length; i += 1) {
      expect(events[i].money).toBeCloseTo(whole.summary.theftEvents[i].money, 6);
      expect(events[i].quantity).toBeCloseTo(whole.summary.theftEvents[i].quantity, 6);
    }
    expect(stepped.stats.playTime).toBeCloseTo(whole.state.stats.playTime, 6);
    expect(stepped.money).toBeCloseTo(whole.state.money, 3);
    expect(stepped.stock.apfel).toBeCloseTo(whole.state.stock.apfel, 3);
  });
});
