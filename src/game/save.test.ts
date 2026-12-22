import { describe, expect, it } from 'vitest';
import { OFFLINE_CAP_SECONDS } from './content';
import { createInitialState } from './engine';
import {
  SAVE_KEY,
  SAVE_SCHEMA_VERSION,
  clearGame,
  loadGame,
  parseSave,
  sanitizeState,
  saveGame,
  serializeSave,
} from './save';

function createMemoryStorage(): Storage {
  const data = new Map<string, string>();
  return {
    get length() {
      return data.size;
    },
    clear: () => data.clear(),
    getItem: (key) => data.get(key) ?? null,
    key: (index) => Array.from(data.keys())[index] ?? null,
    removeItem: (key) => {
      data.delete(key);
    },
    setItem: (key, value) => {
      data.set(key, value);
    },
  };
}

const T0 = 1_700_000_000_000;

describe('Serialisierung', () => {
  it('speichert und liest einen Zustand unverändert ein', () => {
    const state = createInitialState();
    state.money = 123.45;
    state.totalEarned = 500;
    state.stock.apfel = 7;
    state.stock.apfelsaft = 2;
    state.producers.apfelbaum = 3;
    state.processors.kelterei = 2;
    state.quality.apfel = 1;
    state.upgrades.preisschild = 2;
    state.stats.clicks = 42;

    state.staff.verkaeufer = 2;
    state.staff.einkaeufer = 1;

    const raw = serializeSave(state, T0);
    expect(JSON.parse(raw).schemaVersion).toBe(SAVE_SCHEMA_VERSION);
    const parsed = parseSave(raw, T0 + 1000);

    expect(parsed).not.toBeNull();
    expect(parsed?.savedAt).toBe(T0);
    expect(parsed?.state).toEqual(state);
  });

  it('weist defekte oder unpassende Daten zurück', () => {
    expect(parseSave('kein json')).toBeNull();
    expect(parseSave('null')).toBeNull();
    expect(parseSave('[]')).toBeNull();
    expect(parseSave('{}')).toBeNull();
    expect(parseSave(JSON.stringify({ schemaVersion: 1 }))).toBeNull();
    expect(
      parseSave(JSON.stringify({ schemaVersion: 99, savedAt: T0, state: createInitialState() })),
    ).toBeNull();
  });

  it('begrenzt Speicherzeitpunkte aus der Zukunft', () => {
    const raw = JSON.stringify({
      schemaVersion: 1,
      savedAt: T0 + 10_000,
      state: createInitialState(),
    });
    const parsed = parseSave(raw, T0);
    expect(parsed?.savedAt).toBe(T0);
  });
});

describe('Validierung des Spielzustands', () => {
  it('füllt fehlende Werte mit Startwerten auf', () => {
    const state = sanitizeState({
      money: 50,
      stock: { apfel: 3 },
      producers: { apfelbaum: 2 },
    });

    expect(state).not.toBeNull();
    expect(state?.money).toBe(50);
    expect(state?.totalEarned).toBe(0);
    expect(state?.stock).toEqual({
      apfel: 3,
      kartoffel: 0,
      ei: 0,
      honig: 0,
      apfelsaft: 0,
      milch: 0,
      getreide: 0,
      kaese: 0,
      brot: 0,
      gemuese: 0,
    });
    expect(state?.producers).toEqual({
      apfelbaum: 2,
      acker: 0,
      huehnerstall: 0,
      bienenstock: 0,
      milchkuh: 0,
      getreidefeld: 0,
      gemuesegarten: 0,
    });
    expect(state?.processors).toEqual({ kelterei: 0, kaeserei: 0, backstube: 0 });
    expect(state?.quality).toEqual({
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
    });
    expect(state?.upgrades).toEqual({ verkaufstheke: 0, preisschild: 0, erntekorb: 0 });
    expect(state?.staff).toEqual({ verkaeufer: 0, lagerist: 0, einkaeufer: 0 });
    expect(state?.stats).toEqual({ playTime: 0, clicks: 0, totalSold: 0 });
  });

  it('ergänzt ältere Spielstände ohne die neuen Waren und Erzeuger', () => {
    const legacySave = JSON.stringify({
      schemaVersion: 1,
      savedAt: T0,
      state: {
        money: 42,
        totalEarned: 1_500,
        stock: { apfel: 4, kartoffel: 1, ei: 2 },
        producers: { apfelbaum: 3, acker: 1, huehnerstall: 1 },
        upgrades: { verkaufstheke: 1, preisschild: 0, erntekorb: 2 },
        stats: { playTime: 120, clicks: 15, totalSold: 80 },
      },
    });

    const parsed = parseSave(legacySave, T0);
    expect(parsed).not.toBeNull();
    expect(parsed?.state.money).toBe(42);
    expect(parsed?.state.producers.apfelbaum).toBe(3);
    expect(parsed?.state.stock).toEqual({
      apfel: 4,
      kartoffel: 1,
      ei: 2,
      honig: 0,
      apfelsaft: 0,
      milch: 0,
      getreide: 0,
      kaese: 0,
      brot: 0,
      gemuese: 0,
    });
    expect(parsed?.state.producers).toEqual({
      apfelbaum: 3,
      acker: 1,
      huehnerstall: 1,
      bienenstock: 0,
      milchkuh: 0,
      getreidefeld: 0,
      gemuesegarten: 0,
    });
    // Migration v1 → v3: Personal und Betriebe starten mit null Stufen.
    expect(parsed?.state.staff).toEqual({ verkaeufer: 0, lagerist: 0, einkaeufer: 0 });
    expect(parsed?.state.processors).toEqual({ kelterei: 0, kaeserei: 0, backstube: 0 });
    // Migration v1 → v4: Qualitätsstufen starten auf Standard (0).
    expect(parsed?.state.quality).toEqual({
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
    });
  });

  it('migriert Spielstände der Version 3 auf Qualitätsstufen', () => {
    const initial = createInitialState();
    const saved = JSON.stringify({
      schemaVersion: 3,
      savedAt: T0,
      state: {
        money: initial.money,
        totalEarned: 50_000,
        stock: initial.stock,
        producers: initial.producers,
        processors: initial.processors,
        upgrades: initial.upgrades,
        staff: initial.staff,
        stats: initial.stats,
      },
    });
    const parsed = parseSave(saved, T0);
    // Migration v3 → v4: Qualitätsstufen kommen dazu und starten auf Standard.
    expect(parsed?.state.quality).toEqual({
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
    });
  });

  it('bereinigt ungültige Werte', () => {
    const state = sanitizeState({
      money: -10,
      totalEarned: 'viel',
      stock: { apfel: -3, kartoffel: 2.5, ei: 'x', apfelsaft: 1.5 },
      producers: { apfelbaum: 2.9, acker: -1, huehnerstall: Number.NaN, getreidefeld: 2.2 },
      processors: { kelterei: 1.9, kaeserei: -2, backstube: 'x' },
      quality: { apfel: 9, kartoffel: -1, ei: 'x' },
      upgrades: { preisschild: 1.7, erntekorb: Number.POSITIVE_INFINITY },
      staff: { verkaeufer: 2.9, lagerist: -1, einkaeufer: 'x' },
      stats: { playTime: 12.5, clicks: -4, totalSold: 9 },
      unbekannt: true,
    });

    expect(state?.money).toBe(0);
    expect(state?.totalEarned).toBe(0);
    expect(state?.stock).toEqual({
      apfel: 0,
      kartoffel: 2.5,
      ei: 0,
      honig: 0,
      apfelsaft: 1.5,
      milch: 0,
      getreide: 0,
      kaese: 0,
      brot: 0,
      gemuese: 0,
    });
    expect(state?.producers).toEqual({
      apfelbaum: 2,
      acker: 0,
      huehnerstall: 0,
      bienenstock: 0,
      milchkuh: 0,
      getreidefeld: 2,
      gemuesegarten: 0,
    });
    expect(state?.processors).toEqual({ kelterei: 1, kaeserei: 0, backstube: 0 });
    expect(state?.quality).toEqual({ apfel: 2, kartoffel: 0, ei: 0, honig: 0, apfelsaft: 0, milch: 0, getreide: 0, kaese: 0, brot: 0, gemuese: 0 });
    expect(state?.upgrades).toEqual({ verkaufstheke: 0, preisschild: 1, erntekorb: 0 });
    expect(state?.staff).toEqual({ verkaeufer: 2, lagerist: 0, einkaeufer: 0 });
    expect(state?.stats).toEqual({ playTime: 12.5, clicks: 0, totalSold: 9 });
  });

  it('migriert Spielstände der Version 2 mit Personalangaben', () => {
    const initial = createInitialState();
    const saved = JSON.stringify({
      schemaVersion: 2,
      savedAt: T0,
      state: {
        money: initial.money,
        totalEarned: 30_000,
        stock: initial.stock,
        producers: initial.producers,
        upgrades: initial.upgrades,
        staff: { verkaeufer: 2, lagerist: 1, einkaeufer: 0 },
        stats: initial.stats,
      },
    });
    const parsed = parseSave(saved, T0);
    expect(parsed?.state.staff).toEqual({ verkaeufer: 2, lagerist: 1, einkaeufer: 0 });
    // Migration v2 → v3: Betriebe kommen dazu und starten auf Stufe 0.
    expect(parsed?.state.processors).toEqual({ kelterei: 0, kaeserei: 0, backstube: 0 });
    expect(parsed?.state.quality).toEqual({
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
    });
  });

  it('akzeptiert keine Nicht-Objekte', () => {
    expect(sanitizeState(null)).toBeNull();
    expect(sanitizeState('state')).toBeNull();
    expect(sanitizeState([])).toBeNull();
  });
});

describe('Speichern und Laden im Browser-Speicher', () => {
  it('speichert und lädt mit Offline-Fortschritt', () => {
    const storage = createMemoryStorage();
    const state = createInitialState();
    state.money = 5;
    state.producers.apfelbaum = 4;

    expect(saveGame(state, T0, storage)).toBe(true);
    expect(storage.getItem(SAVE_KEY)).not.toBeNull();

    const loaded = loadGame(T0 + 3600 * 1000, storage);
    expect(loaded).not.toBeNull();
    // 4 Apfelbäume = 2 Äpfel/s = 4 €/s -> 3600 s = 14.400 €.
    expect(loaded?.state.money).toBeCloseTo(14_405);
    expect(loaded?.offline?.elapsedSeconds).toBe(3600);
    expect(loaded?.offline?.capped).toBe(false);
    expect(loaded?.offline?.summary.moneyEarned).toBeCloseTo(14_400);
  });

  it('zeigt bei kurzer Abwesenheit keine Meldung, rechnet aber nach', () => {
    const storage = createMemoryStorage();
    const state = createInitialState();
    state.producers.apfelbaum = 4;
    saveGame(state, T0, storage);

    const loaded = loadGame(T0 + 2000, storage);
    expect(loaded?.offline).toBeNull();
    expect(loaded?.state.money).toBeCloseTo(8);
  });

  it('zeigt keine Meldung, wenn in der Abwesenheit nichts passiert ist', () => {
    const storage = createMemoryStorage();
    saveGame(createInitialState(), T0, storage);

    const loaded = loadGame(T0 + 3600 * 1000, storage);
    expect(loaded).not.toBeNull();
    expect(loaded?.offline).toBeNull();
    expect(loaded?.state.stats.playTime).toBe(3600);
  });

  it('kappt sehr lange Abwesenheit', () => {
    const storage = createMemoryStorage();
    const state = createInitialState();
    state.producers.apfelbaum = 4;
    saveGame(state, T0, storage);

    const loaded = loadGame(T0 + (OFFLINE_CAP_SECONDS + 7200) * 1000, storage);
    expect(loaded?.offline?.capped).toBe(true);
    expect(loaded?.offline?.appliedSeconds).toBe(OFFLINE_CAP_SECONDS);
    expect(loaded?.state.money).toBeCloseTo(2 * 2 * OFFLINE_CAP_SECONDS);
  });

  it('liefert null bei fehlendem, defektem oder zu neuem Spielstand', () => {
    const storage = createMemoryStorage();
    expect(loadGame(T0, storage)).toBeNull();

    storage.setItem(SAVE_KEY, 'kaputt');
    expect(loadGame(T0, storage)).toBeNull();

    storage.setItem(
      SAVE_KEY,
      JSON.stringify({ schemaVersion: 99, savedAt: T0, state: createInitialState() }),
    );
    expect(loadGame(T0, storage)).toBeNull();
  });

  it('kommt ohne Speicher aus', () => {
    const state = createInitialState();
    expect(saveGame(state, T0, null)).toBe(false);
    expect(loadGame(T0, null)).toBeNull();
    expect(() => clearGame(null)).not.toThrow();
  });

  it('löscht den Spielstand', () => {
    const storage = createMemoryStorage();
    saveGame(createInitialState(), T0, storage);
    clearGame(storage);
    expect(storage.getItem(SAVE_KEY)).toBeNull();
    expect(loadGame(T0, storage)).toBeNull();
  });
});
