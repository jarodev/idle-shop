import {
  GOODS,
  OFFLINE_REPORT_THRESHOLD_SECONDS,
  PROCESSORS,
  PRODUCERS,
  QUALITY_TIERS,
  STAFF,
  UPGRADES,
} from './content';
import { createInitialState, simulateOffline, type OfflineResult, type SimulationSummary } from './engine';
import type { GameState } from './types';

export const SAVE_KEY = 'idle-shop.save';
export const SAVE_SCHEMA_VERSION = 4;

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
  const producersInput = isRecord(input.producers) ? input.producers : {};
  const processorsInput = isRecord(input.processors) ? input.processors : {};
  const upgradesInput = isRecord(input.upgrades) ? input.upgrades : {};
  const staffInput = isRecord(input.staff) ? input.staff : {};
  const statsInput = isRecord(input.stats) ? input.stats : {};

  const stock = { ...initial.stock };
  const maxQualityLevel = QUALITY_TIERS.length - 1;
  const quality = { ...initial.quality };
  for (const good of GOODS) {
    stock[good.id] = readNonNegativeNumber(stockInput[good.id], initial.stock[good.id]);
    quality[good.id] = Math.min(
      maxQualityLevel,
      readLevel(qualityInput[good.id], initial.quality[good.id]),
    );
  }

  const producers = { ...initial.producers };
  for (const producer of PRODUCERS) {
    producers[producer.id] = readLevel(producersInput[producer.id], initial.producers[producer.id]);
  }

  const processors = { ...initial.processors };
  for (const processor of PROCESSORS) {
    processors[processor.id] = readLevel(
      processorsInput[processor.id],
      initial.processors[processor.id],
    );
  }

  const upgrades = { ...initial.upgrades };
  for (const upgrade of UPGRADES) {
    upgrades[upgrade.id] = readLevel(upgradesInput[upgrade.id], initial.upgrades[upgrade.id]);
  }

  const staff = { ...initial.staff };
  for (const employee of STAFF) {
    staff[employee.id] = readLevel(staffInput[employee.id], initial.staff[employee.id]);
  }

  return {
    money: readNonNegativeNumber(input.money, initial.money),
    totalEarned: readNonNegativeNumber(input.totalEarned, initial.totalEarned),
    stock,
    quality,
    producers,
    processors,
    upgrades,
    staff,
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
  if (summary.moneyEarned > 0) return true;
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
