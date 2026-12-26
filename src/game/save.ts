import {
  ACHIEVEMENTS,
  BRANCHES,
  CONTRACTS,
  GOODS,
  MAX_UPGRADE_LEVEL,
  OFFLINE_REPORT_THRESHOLD_SECONDS,
  ORDERS,
  PROCESSORS,
  PRODUCERS,
  QUALITY_TIERS,
  QUESTS,
  RESEARCH,
  SHOP_MANAGEMENT,
  STAFF,
  SUPPLIERS,
  UPGRADES,
} from './content';
import { createInitialState, simulateOffline, type OfflineResult, type SimulationSummary } from './engine';
import type { GameState, OrderId } from './types';

export const SAVE_KEY = 'idle-shop.save';
export const SAVE_SCHEMA_VERSION = 19;

export interface SaveFile {
  schemaVersion: number;
  savedAt: number;
  state: GameState;
}

export interface LoadedGame {
  state: GameState;
  savedAt: number;
  offline: OfflineResult | null;
}

// ---------------------------------------------------------------------------
// Serialisierung & Validierung
// ---------------------------------------------------------------------------

export function serializeSave(state: GameState, now = Date.now()): string {
  const file: SaveFile = {
    schemaVersion: SAVE_SCHEMA_VERSION,
    savedAt: now,
    state,
  };
  return JSON.stringify(file);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readNonNegativeNumber(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : fallback;
}

function readLevel(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.floor(value)) : fallback;
}

/**
 * Baut aus beliebigen (auch manipulierten oder veralteten) Daten einen gültigen
 * Spielzustand. Unbekannte Felder werden ignoriert, fehlende Werte mit den
 * Startwerten aufgefüllt.
 */
export function sanitizeState(input: unknown): GameState | null {
  if (!isRecord(input)) return null;

  const initial = createInitialState();
  const stockInput = isRecord(input.stock) ? input.stock : {};
  const qualityInput = isRecord(input.quality) ? input.quality : {};
  const qualityActiveInput = isRecord(input.qualityActive) ? input.qualityActive : {};
  const discountsInput = isRecord(input.discounts) ? input.discounts : {};
  const producersInput = isRecord(input.producers) ? input.producers : {};
  const pausedProducersInput = isRecord(input.pausedProducers)
    ? input.pausedProducers
    : {};
  const processorsInput = isRecord(input.processors) ? input.processors : {};
  const pausedProcessorsInput = isRecord(input.pausedProcessors)
    ? input.pausedProcessors
    : {};
  const upgradesInput = isRecord(input.upgrades) ? input.upgrades : {};
  const staffInput = isRecord(input.staff) ? input.staff : {};
  const suppliersInput = isRecord(input.suppliers) ? input.suppliers : {};
  const pausedSuppliersInput = isRecord(input.pausedSuppliers)
    ? input.pausedSuppliers
    : {};
  const branchesInput = isRecord(input.branches) ? input.branches : {};
  const contractsInput = isRecord(input.contracts) ? input.contracts : {};
  const researchInput = isRecord(input.research) ? input.research : {};
  const prestigeInput = isRecord(input.prestige) ? input.prestige : {};
  const managementInput = isRecord(input.management) ? input.management : {};
  const ordersCompletedInput = isRecord(input.ordersCompleted)
    ? input.ordersCompleted
    : {};
  const activeOrderInput = isRecord(input.activeOrder) ? input.activeOrder : null;
  const statsInput = isRecord(input.stats) ? input.stats : {};
  const m6Input = isRecord(input.m6) ? input.m6 : {};
  const claimedQuestsInput = isRecord(m6Input.claimedQuests)
    ? m6Input.claimedQuests
    : {};
  const claimedAchievementsInput = isRecord(m6Input.claimedAchievements)
    ? m6Input.claimedAchievements
    : {};
  const settingsInput = isRecord(m6Input.settings) ? m6Input.settings : {};

  const stock = { ...initial.stock };
  const maxQualityLevel = QUALITY_TIERS.length - 1;
  const quality = { ...initial.quality };
  const qualityActive = { ...initial.qualityActive };
  for (const good of GOODS) {
    stock[good.id] = readNonNegativeNumber(stockInput[good.id], initial.stock[good.id]);
    quality[good.id] = Math.min(
      maxQualityLevel,
      readLevel(qualityInput[good.id], initial.quality[good.id]),
    );
    qualityActive[good.id] = Math.min(
      quality[good.id],
      readLevel(qualityActiveInput[good.id], quality[good.id]),
    );
  }

  const discounts = { ...initial.discounts };
  for (const good of GOODS) {
    const discountInput = discountsInput[good.id];
    if (!isRecord(discountInput)) continue;
    discounts[good.id] = {
      percent: Math.min(
        0.5,
        readNonNegativeNumber(discountInput.percent, initial.discounts[good.id].percent),
      ),
      until: readNonNegativeNumber(
        discountInput.until,
        initial.discounts[good.id].until,
      ),
    };
  }

  const producers = { ...initial.producers };
  for (const producer of PRODUCERS) {
    producers[producer.id] = readLevel(producersInput[producer.id], initial.producers[producer.id]);
  }

  const pausedProducers = { ...initial.pausedProducers };
  for (const producer of PRODUCERS) {
    const value = pausedProducersInput[producer.id];
    pausedProducers[producer.id] =
      typeof value === 'boolean' ? value : initial.pausedProducers[producer.id];
  }

  const processors = { ...initial.processors };
  for (const processor of PROCESSORS) {
    processors[processor.id] = readLevel(
      processorsInput[processor.id],
      initial.processors[processor.id],
    );
  }

  const pausedProcessors = { ...initial.pausedProcessors };
  for (const processor of PROCESSORS) {
    const value = pausedProcessorsInput[processor.id];
    pausedProcessors[processor.id] =
      typeof value === 'boolean' ? value : initial.pausedProcessors[processor.id];
  }

  const upgrades = { ...initial.upgrades };
  for (const upgrade of UPGRADES) {
    upgrades[upgrade.id] = Math.min(
      MAX_UPGRADE_LEVEL,
      readLevel(upgradesInput[upgrade.id], initial.upgrades[upgrade.id]),
    );
  }

  const staff = { ...initial.staff };
  for (const employee of STAFF) {
    staff[employee.id] = readLevel(staffInput[employee.id], initial.staff[employee.id]);
  }

  const suppliers = { ...initial.suppliers };
  for (const supplier of SUPPLIERS) {
    suppliers[supplier.id] = readLevel(
      suppliersInput[supplier.id],
      initial.suppliers[supplier.id],
    );
  }

  const pausedSuppliers = { ...initial.pausedSuppliers };
  for (const supplier of SUPPLIERS) {
    const value = pausedSuppliersInput[supplier.id];
    pausedSuppliers[supplier.id] =
      typeof value === 'boolean' ? value : initial.pausedSuppliers[supplier.id];
  }

  const branches = { ...initial.branches };
  for (const branch of BRANCHES) {
    branches[branch.id] = readLevel(
      branchesInput[branch.id],
      initial.branches[branch.id],
    );
  }

  const contracts = { ...initial.contracts };
  for (const contract of CONTRACTS) {
    contracts[contract.id] = readLevel(
      contractsInput[contract.id],
      initial.contracts[contract.id],
    );
  }

  const research = { ...initial.research };
  for (const entry of RESEARCH) {
    research[entry.id] = readLevel(researchInput[entry.id], initial.research[entry.id]);
  }

  const management = { ...initial.management };
  for (const entry of SHOP_MANAGEMENT) {
    management[entry.id] = readLevel(
      managementInput[entry.id],
      initial.management[entry.id],
    );
  }

  const ordersCompleted = { ...initial.ordersCompleted };
  for (const order of ORDERS) {
    ordersCompleted[order.id] = readLevel(
      ordersCompletedInput[order.id],
      initial.ordersCompleted[order.id],
    );
  }

  const activeOrderId = activeOrderInput?.id;
  const activeOrder =
    activeOrderInput &&
    typeof activeOrderId === 'string' &&
    ORDERS.some((order) => order.id === activeOrderId) &&
    typeof activeOrderInput.deadline === 'number' &&
    Number.isFinite(activeOrderInput.deadline)
      ? {
          id: activeOrderId as OrderId,
          deadline: Math.max(0, activeOrderInput.deadline),
        }
      : null;

  const claimedQuests = { ...initial.m6.claimedQuests };
  for (const quest of QUESTS) {
    const value = claimedQuestsInput[quest.id];
    claimedQuests[quest.id] =
      typeof value === 'boolean' ? value : initial.m6.claimedQuests[quest.id];
  }

  const claimedAchievements = { ...initial.m6.claimedAchievements };
  for (const achievement of ACHIEVEMENTS) {
    const value = claimedAchievementsInput[achievement.id];
    claimedAchievements[achievement.id] =
      typeof value === 'boolean' ? value : initial.m6.claimedAchievements[achievement.id];
  }

  return {
    money: readNonNegativeNumber(input.money, initial.money),
    totalEarned: readNonNegativeNumber(input.totalEarned, initial.totalEarned),
    stock,
    quality,
    qualityActive,
    discounts,
    producers,
    pausedProducers,
    processors,
    pausedProcessors,
    upgrades,
    staff,
    suppliers,
    pausedSuppliers,
    branches,
    contracts,
    research,
    prestige: {
      runs: readLevel(prestigeInput.runs, initial.prestige.runs),
      points: readLevel(prestigeInput.points, initial.prestige.points),
    },
    m6: {
      tutorialDismissed:
        typeof m6Input.tutorialDismissed === 'boolean'
          ? m6Input.tutorialDismissed
          : initial.m6.tutorialDismissed,
      claimedQuests,
      claimedAchievements,
      settings: {
        graphicsEnabled:
          typeof settingsInput.graphicsEnabled === 'boolean'
            ? settingsInput.graphicsEnabled
            : initial.m6.settings.graphicsEnabled,
        soundEnabled:
          typeof settingsInput.soundEnabled === 'boolean'
            ? settingsInput.soundEnabled
            : initial.m6.settings.soundEnabled,
        musicEnabled:
          typeof settingsInput.musicEnabled === 'boolean'
            ? settingsInput.musicEnabled
            : initial.m6.settings.musicEnabled,
      },
    },
    management,
    campaignUntil: readNonNegativeNumber(input.campaignUntil, initial.campaignUntil),
    activeOrder,
    ordersCompleted,
    stats: {
      playTime: readNonNegativeNumber(statsInput.playTime, initial.stats.playTime),
      clicks: readNonNegativeNumber(statsInput.clicks, initial.stats.clicks),
      totalSold: readNonNegativeNumber(statsInput.totalSold, initial.stats.totalSold),
    },
  };
}

/**
 * Bringt Zustände älterer Schema-Versionen schrittweise auf die aktuelle Struktur.
 * `sanitizeState` füllt danach eventuell noch fehlende Einzelwerte auf.
 */
function migrateState(state: unknown, fromVersion: number): unknown {
  if (!isRecord(state)) return state;

  let migrated: Record<string, unknown> = state;

  if (fromVersion < 2) {
    // v2: Personal (Team) kommt dazu; ältere Spielstände starten ohne Mitarbeiter.
    migrated = {
      ...migrated,
      staff: isRecord(migrated.staff)
        ? migrated.staff
        : { verkaeufer: 0, lagerist: 0, einkaeufer: 0 },
    };
  }

  if (fromVersion < 3) {
    // v3: Verarbeitungsbetriebe (Veredelung) kommen dazu; starten ohne Ausbaustufen.
    migrated = {
      ...migrated,
      processors: isRecord(migrated.processors)
        ? migrated.processors
        : { kelterei: 0, kaeserei: 0, backstube: 0 },
    };
  }

  if (fromVersion < 4) {
    // v4: Qualitätsstufen je Ware kommen dazu; ältere Spielstände starten auf Standard.
    const qualityInput = isRecord(migrated.quality) ? migrated.quality : {};
    const quality: Record<string, number> = {};
    for (const good of GOODS) {
      const value = qualityInput[good.id];
      quality[good.id] =
        typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
    }
    migrated = { ...migrated, quality };
  }

  if (fromVersion < 5) {
    // v5: Apfelessig und die Essigerei kommen dazu; ältere Spielstände starten mit null.
    const stockInput = isRecord(migrated.stock) ? migrated.stock : {};
    const qualityInput = isRecord(migrated.quality) ? migrated.quality : {};
    const processorsInput = isRecord(migrated.processors) ? migrated.processors : {};
    migrated = {
      ...migrated,
      stock: { ...stockInput, apfelessig: stockInput.apfelessig ?? 0 },
      quality: { ...qualityInput, apfelessig: qualityInput.apfelessig ?? 0 },
      processors: { ...processorsInput, essigerei: processorsInput.essigerei ?? 0 },
    };
  }

  if (fromVersion < 6) {
    // v6: Die Lagerhalle erweitert die Lagerkapazität.
    const upgradesInput = isRecord(migrated.upgrades) ? migrated.upgrades : {};
    migrated = {
      ...migrated,
      upgrades: { ...upgradesInput, lagerhalle: upgradesInput.lagerhalle ?? 0 },
    };
  }

  if (fromVersion < 7) {
    // v7: Filialen, Verträge, Forschung und Neugründung kommen dazu.
    const branchesInput = isRecord(migrated.branches) ? migrated.branches : {};
    const contractsInput = isRecord(migrated.contracts) ? migrated.contracts : {};
    const researchInput = isRecord(migrated.research) ? migrated.research : {};
    const prestigeInput = isRecord(migrated.prestige) ? migrated.prestige : {};
    migrated = {
      ...migrated,
      branches: { ...branchesInput, regionalmarkt: branchesInput.regionalmarkt ?? 0, hafenstadt: branchesInput.hafenstadt ?? 0, hauptstadt: branchesInput.hauptstadt ?? 0 },
      contracts: { ...contractsInput, apfelgrosskunde: contractsInput.apfelgrosskunde ?? 0, hofkaesevertrag: contractsInput.hofkaesevertrag ?? 0, edelwarenvertrag: contractsInput.edelwarenvertrag ?? 0 },
      research: { ...researchInput, logistik: researchInput.logistik ?? 0, marketing: researchInput.marketing ?? 0, vertragswesen: researchInput.vertragswesen ?? 0, unternehmenswissen: researchInput.unternehmenswissen ?? 0 },
      prestige: { runs: prestigeInput.runs ?? 0, points: prestigeInput.points ?? 0 },
    };
  }

  if (fromVersion < 8) {
    // v8: Ladenmanagement, Kampagnen und Sonderaufträge kommen dazu.
    const managementInput = isRecord(migrated.management)
      ? migrated.management
      : {};
    const ordersCompletedInput = isRecord(migrated.ordersCompleted)
      ? migrated.ordersCompleted
      : {};
    migrated = {
      ...migrated,
      management: {
        ...managementInput,
        service: managementInput.service ?? 0,
        atmosphere: managementInput.atmosphere ?? 0,
        area: managementInput.area ?? 0,
        shelves: managementInput.shelves ?? 0,
        cashRegister: managementInput.cashRegister ?? 0,
      },
      campaignUntil: migrated.campaignUntil ?? 0,
      activeOrder: migrated.activeOrder ?? null,
      ordersCompleted: {
        ...ordersCompletedInput,
        dorffest: ordersCompletedInput.dorffest ?? 0,
        bistro: ordersCompletedInput.bistro ?? 0,
        feinkost: ordersCompletedInput.feinkost ?? 0,
      },
    };
  }

  if (fromVersion < 9) {
    // v9: Zulieferer für Waren ohne eigene Produktion kommen dazu.
    const suppliersInput = isRecord(migrated.suppliers) ? migrated.suppliers : {};
    migrated = {
      ...migrated,
      suppliers: {
        ...suppliersInput,
        grossmarkt: suppliersInput.grossmarkt ?? 0,
      },
    };
  }

  if (fromVersion < 10) {
    // v10: Temporäre Warenrabatte kommen dazu.
    migrated = {
      ...migrated,
      discounts: {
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
      },
    };
  }

  if (fromVersion < 11) {
    migrated = {
      ...migrated,
      pausedProducers: {
        apfelbaum: false,
        acker: false,
        huehnerstall: false,
        bienenstock: false,
        milchkuh: false,
        getreidefeld: false,
        gemuesegarten: false,
        gewächshaus: false,
      },
      pausedProcessors: {
        kelterei: false,
        kaeserei: false,
        backstube: false,
        essigerei: false,
        suppenkuche: false,
      },
      pausedSuppliers: { grossmarkt: false },
    };
  }

  if (fromVersion < 12) {
    migrated = {
      ...migrated,
      m6: createInitialState().m6,
    };
  }

  if (fromVersion < 13) {
    // v13: Filiallager und Handelsrouten entfallen; Filialen verkaufen direkt aus dem Zentrallager.
    const cleaned: Record<string, unknown> = { ...migrated };
    delete cleaned.branchStock;
    delete cleaned.routes;
    migrated = cleaned;
  }

  if (fromVersion < 14) {
    // v14: Zusätzliche Erfolge (Langzeitziele) kommen dazu. Bestehende Erfolge bleiben
    // erhalten; fehlende Einträge werden mit false aufgefüllt.
    const m6Input = isRecord(migrated.m6) ? migrated.m6 : {};
    const claimedInput = isRecord(m6Input.claimedAchievements)
      ? m6Input.claimedAchievements
      : {};
    const claimedAchievements: Record<string, unknown> = { ...claimedInput };
    for (const achievement of ACHIEVEMENTS) {
      if (typeof claimedAchievements[achievement.id] !== 'boolean') {
        claimedAchievements[achievement.id] = false;
      }
    }
    migrated = {
      ...migrated,
      m6: { ...m6Input, claimedAchievements },
    };
  }

  if (fromVersion < 15) {
    // v15: Neue Zulieferketten mit zusätzlichen Rohwaren, Veredelungswaren,
    // Verarbeitungsbetrieben und Zulieferern kommen dazu. Bestehende Werte bleiben erhalten.
    const stock: Record<string, unknown> = isRecord(migrated.stock) ? { ...migrated.stock } : {};
    const quality: Record<string, unknown> = isRecord(migrated.quality)
      ? { ...migrated.quality }
      : {};
    const discounts: Record<string, unknown> = isRecord(migrated.discounts)
      ? { ...migrated.discounts }
      : {};
    for (const good of GOODS) {
      if (typeof stock[good.id] !== 'number') stock[good.id] = 0;
      if (typeof quality[good.id] !== 'number') quality[good.id] = 0;
      if (!isRecord(discounts[good.id])) discounts[good.id] = { percent: 0, until: 0 };
    }

    const processors: Record<string, unknown> = isRecord(migrated.processors)
      ? { ...migrated.processors }
      : {};
    const pausedProcessors: Record<string, unknown> = isRecord(migrated.pausedProcessors)
      ? { ...migrated.pausedProcessors }
      : {};
    for (const processor of PROCESSORS) {
      if (typeof processors[processor.id] !== 'number') processors[processor.id] = 0;
      if (typeof pausedProcessors[processor.id] !== 'boolean') {
        pausedProcessors[processor.id] = false;
      }
    }

    const suppliers: Record<string, unknown> = isRecord(migrated.suppliers)
      ? { ...migrated.suppliers }
      : {};
    const pausedSuppliers: Record<string, unknown> = isRecord(migrated.pausedSuppliers)
      ? { ...migrated.pausedSuppliers }
      : {};
    for (const supplier of SUPPLIERS) {
      if (typeof suppliers[supplier.id] !== 'number') suppliers[supplier.id] = 0;
      if (typeof pausedSuppliers[supplier.id] !== 'boolean') {
        pausedSuppliers[supplier.id] = false;
      }
    }

    migrated = {
      ...migrated,
      stock,
      quality,
      discounts,
      processors,
      pausedProcessors,
      suppliers,
      pausedSuppliers,
    };
  }

  if (fromVersion < 16) {
    // v16: Sicherheitsdienst (Teamrolle) und Alarmanlage (Ladenausbau) kommen dazu.
    // Bestehende Mitarbeiter und Ausbauten bleiben erhalten.
    const staffInput = isRecord(migrated.staff) ? migrated.staff : {};
    const managementInput = isRecord(migrated.management) ? migrated.management : {};
    migrated = {
      ...migrated,
      staff: { ...staffInput, sicherheitsdienst: staffInput.sicherheitsdienst ?? 0 },
      management: { ...managementInput, alarmSystem: managementInput.alarmSystem ?? 0 },
    };
  }

  if (fromVersion < 17) {
    // v17: Weltherrschaft-Erfolg kommt dazu; Ausbaustufen werden auf die Maximalstufe begrenzt.
    const m6Input = isRecord(migrated.m6) ? migrated.m6 : {};
    const claimedInput = isRecord(m6Input.claimedAchievements)
      ? m6Input.claimedAchievements
      : {};
    const claimedAchievements: Record<string, unknown> = {
      ...claimedInput,
      weltherrschaft:
        typeof claimedInput.weltherrschaft === 'boolean'
          ? claimedInput.weltherrschaft
          : false,
    };
    const upgradesInput = isRecord(migrated.upgrades) ? migrated.upgrades : {};
    const upgrades: Record<string, unknown> = { ...upgradesInput };
    for (const upgrade of UPGRADES) {
      const value = upgrades[upgrade.id];
      if (typeof value === 'number' && Number.isFinite(value)) {
        upgrades[upgrade.id] = Math.min(MAX_UPGRADE_LEVEL, Math.max(0, Math.floor(value)));
      }
    }
    migrated = {
      ...migrated,
      upgrades,
      m6: { ...m6Input, claimedAchievements },
    };
  }

  if (fromVersion < 18) {
    // v18: Die Ausbaugrenze wird von 30 auf 20 Stufen gesenkt; bestehende Ausbauten
    // werden auf die neue Maximalstufe begrenzt.
    const upgradesInput = isRecord(migrated.upgrades) ? migrated.upgrades : {};
    const upgrades: Record<string, unknown> = { ...upgradesInput };
    for (const upgrade of UPGRADES) {
      const value = upgrades[upgrade.id];
      if (typeof value === 'number' && Number.isFinite(value)) {
        upgrades[upgrade.id] = Math.min(MAX_UPGRADE_LEVEL, Math.max(0, Math.floor(value)));
      }
    }
    migrated = {
      ...migrated,
      upgrades,
    };
  }

  if (fromVersion < 19) {
    // v19: Freigeschaltete Qualitätsstufen bleiben dauerhaft erhalten; zusätzlich wird
    // die aktiv genutzte Stufe gespeichert. Bestehende Spielstände nutzen wie bisher
    // die jeweils höchste gekaufte Stufe.
    const qualityInput = isRecord(migrated.quality) ? migrated.quality : {};
    const qualityActive: Record<string, unknown> = {};
    for (const good of GOODS) {
      const value = qualityInput[good.id];
      qualityActive[good.id] =
        typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
    }
    migrated = {
      ...migrated,
      qualityActive,
    };
  }

  return migrated;
}

/**
 * Liest eine gespeicherte Datei. Gibt bei defekten oder zu neuen Daten `null` zurück.
 */
export function parseSave(raw: string, now = Date.now()): { state: GameState; savedAt: number } | null {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isRecord(data)) return null;

  const version =
    typeof data.schemaVersion === 'number' && Number.isFinite(data.schemaVersion)
      ? data.schemaVersion
      : 1;
  if (version < 1 || version > SAVE_SCHEMA_VERSION) return null;

  // Migrationen: ältere Versionen schrittweise auf die aktuelle Struktur bringen,
  // bevor validiert wird.
  const migratedState = migrateState(data.state, version);
  const state = sanitizeState(migratedState);
  if (!state) return null;

  const savedAtRaw = data.savedAt;
  const savedAt =
    typeof savedAtRaw === 'number' && Number.isFinite(savedAtRaw) && savedAtRaw > 0
      ? Math.min(savedAtRaw, now)
      : now;

  return { state, savedAt };
}

function summaryHasActivity(summary: SimulationSummary): boolean {
  if (summary.moneyEarned > 0 || summary.thefts > 0) return true;
  for (const good of GOODS) {
    if ((summary.goodsProduced[good.id] ?? 0) > 0) return true;
    if ((summary.goodsSold[good.id] ?? 0) > 0) return true;
  }
  return false;
}

// ---------------------------------------------------------------------------
// Browser-Speicher (localStorage)
// ---------------------------------------------------------------------------

function getBrowserStorage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

/**
 * Speichert den Zustand. Gibt `false` zurück, wenn kein Speicher verfügbar ist
 * (z. B. privater Modus oder voller Speicher).
 */
export function saveGame(
  state: GameState,
  now = Date.now(),
  storage: Storage | null = getBrowserStorage(),
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(SAVE_KEY, serializeSave(state, now));
    return true;
  } catch {
    return false;
  }
}

/**
 * Lädt den Spielstand und rechnet die vergangene Zeit (max. 8 Stunden) an.
 * Gibt `null` zurück, wenn kein gültiger Spielstand existiert.
 */
export function loadGame(
  now = Date.now(),
  storage: Storage | null = getBrowserStorage(),
): LoadedGame | null {
  if (!storage) return null;
  let raw: string | null;
  try {
    raw = storage.getItem(SAVE_KEY);
  } catch {
    return null;
  }
  if (!raw) return null;

  const parsed = parseSave(raw, now);
  if (!parsed) return null;

  const elapsedSeconds = Math.max(0, (now - parsed.savedAt) / 1000);
  const { state, result } = simulateOffline(parsed.state, elapsedSeconds);
  const showReport =
    elapsedSeconds >= OFFLINE_REPORT_THRESHOLD_SECONDS && summaryHasActivity(result.summary);

  return {
    state,
    savedAt: parsed.savedAt,
    offline: showReport ? result : null,
  };
}

export function clearGame(
  storage: Storage | null = getBrowserStorage(),
): void {
  if (!storage) return;
  try {
    storage.removeItem(SAVE_KEY);
  } catch {
    // Speicher nicht verfügbar – nichts zu tun.
  }
}
