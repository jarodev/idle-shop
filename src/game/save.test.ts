import { describe, expect, it } from 'vitest';
import { MAX_UPGRADE_LEVEL, OFFLINE_CAP_SECONDS } from './content';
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
    state.processors.essigerei = 1;
    state.quality.apfel = 1;
    state.quality.apfelessig = 2;
    state.qualityActive.apfel = 1;
    state.qualityActive.apfelessig = 1;
    state.stock.apfelessig = 5;
    state.upgrades.preisschild = 2;
    state.stats.clicks = 42;

    state.staff.verkaeufer = 2;
    state.staff.einkaeufer = 1;
    state.staff.sicherheitsdienst = 3;
    state.management.alarmSystem = 2;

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
    expect(state?.producers).toEqual({
      apfelbaum: 2,
      acker: 0,
      huehnerstall: 0,
      bienenstock: 0,
      milchkuh: 0,
      getreidefeld: 0,
      gemuesegarten: 0,
      gewächshaus: 0,
    });
    expect(state?.processors).toEqual({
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
    expect(state?.upgrades).toEqual({
      verkaufstheke: 0,
      preisschild: 0,
      erntekorb: 0,
      lagerhalle: 0,
    });
    expect(state?.staff).toEqual({
      verkaeufer: 0,
      lagerist: 0,
      einkaeufer: 0,
      sicherheitsdienst: 0,
    });
    expect(state?.suppliers).toEqual({
      grossmarkt: 0,
      muehle: 0,
      kaffeehandel: 0,
      fischhandel: 0,
      weinhandel: 0,
      kakaohandel: 0,
    });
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
    expect(parsed?.state.producers).toEqual({
      apfelbaum: 3,
      acker: 1,
      huehnerstall: 1,
      bienenstock: 0,
      milchkuh: 0,
      getreidefeld: 0,
      gemuesegarten: 0,
      gewächshaus: 0,
    });
    // Migration v1 → v3: Personal und Betriebe starten mit null Stufen.
    expect(parsed?.state.staff).toEqual({
      verkaeufer: 0,
      lagerist: 0,
      einkaeufer: 0,
      sicherheitsdienst: 0,
    });
    expect(parsed?.state.processors).toEqual({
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
  });

  it('migriert Spielstände der Version 4 auf Apfelessig und Essigerei', () => {
    const initial = createInitialState();
    const stock: Partial<typeof initial.stock> = { ...initial.stock };
    const quality: Partial<typeof initial.quality> = { ...initial.quality };
    const processors: Partial<typeof initial.processors> = { ...initial.processors };
    delete stock.apfelessig;
    delete quality.apfelessig;
    delete processors.essigerei;

    const saved = JSON.stringify({
      schemaVersion: 4,
      savedAt: T0,
      state: {
        ...initial,
        stock: { ...stock, apfelsaft: 12 },
        quality: { ...quality, apfelsaft: 1 },
        processors: { ...processors, kelterei: 2 },
      },
    });

    const parsed = parseSave(saved, T0);
    expect(parsed?.state.stock.apfelessig).toBe(0);
    expect(parsed?.state.stock.apfelsaft).toBe(12);
    expect(parsed?.state.quality.apfelessig).toBe(0);
    expect(parsed?.state.quality.apfelsaft).toBe(1);
    expect(parsed?.state.processors.essigerei).toBe(0);
    expect(parsed?.state.processors.kelterei).toBe(2);
  });

  it('migriert Spielstände der Version 5 auf die Lagerhalle', () => {
    const initial = createInitialState();
    const upgrades: Partial<typeof initial.upgrades> = { ...initial.upgrades };
    delete upgrades.lagerhalle;

    const saved = JSON.stringify({
      schemaVersion: 5,
      savedAt: T0,
      state: {
        ...initial,
        upgrades: { ...upgrades, preisschild: 2 },
      },
    });

    const parsed = parseSave(saved, T0);
    expect(parsed?.state.upgrades.lagerhalle).toBe(0);
    expect(parsed?.state.upgrades.preisschild).toBe(2);
  });

  it('migriert Spielstände der Version 6 auf Konzernfelder', () => {
    const initial = createInitialState();
    const legacyState: Partial<typeof initial> = { ...initial };
    delete legacyState.branches;
    delete legacyState.contracts;
    delete legacyState.research;
    delete legacyState.prestige;

    const saved = JSON.stringify({
      schemaVersion: 6,
      savedAt: T0,
      state: legacyState,
    });

    const parsed = parseSave(saved, T0);
    expect(parsed?.state.branches).toEqual({
      regionalmarkt: 0,
      hafenstadt: 0,
      hauptstadt: 0,
    });
    expect(parsed?.state.contracts).toEqual({
      apfelgrosskunde: 0,
      hofkaesevertrag: 0,
      edelwarenvertrag: 0,
    });
    expect(parsed?.state.research).toEqual({
      logistik: 0,
      marketing: 0,
      vertragswesen: 0,
      unternehmenswissen: 0,
    });
    expect(parsed?.state.prestige).toEqual({ runs: 0, points: 0 });
  });

  it('entfernt Filiallager und Handelsrouten beim Wechsel auf Schema 13', () => {
    const legacyState = {
      ...createInitialState(),
      branchStock: {
        regionalmarkt: { apfel: 40 },
        hafenstadt: { apfel: 0 },
        hauptstadt: { apfel: 0 },
      },
      routes: {
        'route-regionalmarkt': 3,
        'route-hafenstadt': 0,
        'route-hauptstadt': 0,
      },
    };

    const saved = JSON.stringify({
      schemaVersion: 12,
      savedAt: T0,
      state: legacyState,
    });

    const parsed = parseSave(saved, T0);
    expect(parsed).not.toBeNull();
    expect(parsed?.state).not.toHaveProperty('branchStock');
    expect(parsed?.state).not.toHaveProperty('routes');
    expect(parsed?.state.branches).toEqual({
      regionalmarkt: 0,
      hafenstadt: 0,
      hauptstadt: 0,
    });
  });

  it('migriert Spielstände der Version 7 auf Ladenmanagement', () => {
    const initial = createInitialState();
    const legacyState: Partial<typeof initial> = { ...initial };
    delete legacyState.management;
    delete legacyState.campaignUntil;
    delete legacyState.activeOrder;
    delete legacyState.ordersCompleted;

    const saved = JSON.stringify({
      schemaVersion: 7,
      savedAt: T0,
      state: legacyState,
    });

    const parsed = parseSave(saved, T0);
    expect(parsed?.state.management).toEqual({
      service: 0,
      atmosphere: 0,
      area: 0,
      shelves: 0,
      cashRegister: 0,
      alarmSystem: 0,
    });
    expect(parsed?.state.campaignUntil).toBe(0);
    expect(parsed?.state.activeOrder).toBeNull();
    expect(parsed?.state.ordersCompleted).toEqual({
      dorffest: 0,
      bistro: 0,
      feinkost: 0,
    });
  });

  it('migriert Spielstände der Version 8 auf Zulieferer', () => {
    const initial = createInitialState();
    const legacyState: Partial<typeof initial> = { ...initial };
    delete legacyState.suppliers;

    const saved = JSON.stringify({
      schemaVersion: 8,
      savedAt: T0,
      state: legacyState,
    });

    const parsed = parseSave(saved, T0);
    expect(parsed?.state.suppliers).toEqual({
      grossmarkt: 0,
      muehle: 0,
      kaffeehandel: 0,
      fischhandel: 0,
      weinhandel: 0,
      kakaohandel: 0,
    });
  });

  it('migriert Spielstände der Version 9 auf Warenrabatte', () => {
    const initial = createInitialState();
    const legacyState: Partial<typeof initial> = { ...initial };
    delete legacyState.discounts;

    const saved = JSON.stringify({
      schemaVersion: 9,
      savedAt: T0,
      state: legacyState,
    });

    const parsed = parseSave(saved, T0);
    expect(parsed?.state.discounts.apfel).toEqual({ percent: 0, until: 0 });
    expect(parsed?.state.discounts.gewuerze).toEqual({ percent: 0, until: 0 });
  });

  it('migriert Spielstände der Version 10 auf Produktionspausen', () => {
    const initial = createInitialState();
    const legacyState: Partial<typeof initial> = { ...initial };
    delete legacyState.pausedProducers;
    delete legacyState.pausedProcessors;
    delete legacyState.pausedSuppliers;

    const saved = JSON.stringify({
      schemaVersion: 10,
      savedAt: T0,
      state: legacyState,
    });

    const parsed = parseSave(saved, T0);
    expect(parsed?.state.pausedProducers.apfelbaum).toBe(false);
    expect(parsed?.state.pausedProcessors.kelterei).toBe(false);
    expect(parsed?.state.pausedSuppliers.grossmarkt).toBe(false);
  });

  it('migriert Spielstände der Version 11 auf M6-Quests und Einstellungen', () => {
    const initial = createInitialState();
    const legacyState: Partial<typeof initial> = { ...initial };
    delete legacyState.m6;

    const saved = JSON.stringify({
      schemaVersion: 11,
      savedAt: T0,
      state: legacyState,
    });

    const parsed = parseSave(saved, T0);
    expect(parsed?.state.m6.tutorialDismissed).toBe(false);
    expect(parsed?.state.m6.claimedQuests['erste-ernte']).toBe(false);
    expect(parsed?.state.m6.claimedAchievements['erste-ernte']).toBe(false);
    expect(parsed?.state.m6.settings).toEqual({
      graphicsEnabled: true,
      soundEnabled: true,
      musicEnabled: false,
    });
  });

  it('migriert Spielstände der Version 13 auf die zusätzlichen Erfolge', () => {
    const initial = createInitialState();
    const legacyState = {
      ...initial,
      m6: {
        ...initial.m6,
        claimedAchievements: {
          'erste-ernte': true,
          'erste-verkaeufe': true,
          'hundert-verkaeufe': false,
          dorfladen: false,
          stadtladen: false,
          handelskette: true,
          qualitaet: false,
        },
      },
    };

    const saved = JSON.stringify({
      schemaVersion: 13,
      savedAt: T0,
      state: legacyState,
    });

    const parsed = parseSave(saved, T0);
    expect(parsed?.state.m6.claimedAchievements['erste-ernte']).toBe(true);
    expect(parsed?.state.m6.claimedAchievements.handelskette).toBe(true);
    expect(parsed?.state.m6.claimedAchievements['tausend-verkaeufe']).toBe(false);
    expect(parsed?.state.m6.claimedAchievements['zehntausend-verkaeufe']).toBe(false);
    expect(parsed?.state.m6.claimedAchievements.sortimentsprofi).toBe(false);
    expect(parsed?.state.m6.claimedAchievements.hofimperium).toBe(false);
    expect(parsed?.state.m6.claimedAchievements.teamleitung).toBe(false);
    expect(parsed?.state.m6.claimedAchievements.filialist).toBe(false);
    expect(parsed?.state.m6.claimedAchievements.vertragspartner).toBe(false);
    expect(parsed?.state.m6.claimedAchievements.forschergeist).toBe(false);
    expect(parsed?.state.m6.claimedAchievements.umsatzprofi).toBe(false);
  });

  it('migriert Spielstände der Version 14 auf die neuen Zulieferketten', () => {
    const initial = createInitialState();
    const legacyState = {
      ...initial,
      money: 42_000,
      suppliers: { grossmarkt: 2 },
      processors: { kelterei: 1, essigerei: 2 },
      stock: { apfel: 13 },
      quality: { apfel: 1 },
      pausedSuppliers: { grossmarkt: true },
      pausedProcessors: { kelterei: true },
    };

    const saved = JSON.stringify({
      schemaVersion: 14,
      savedAt: T0,
      state: legacyState,
    });

    const parsed = parseSave(saved, T0);
    expect(parsed?.state.money).toBe(42_000);
    expect(parsed?.state.stock.apfel).toBe(13);
    expect(parsed?.state.quality.apfel).toBe(1);
    expect(parsed?.state.qualityActive.apfel).toBe(1);
    expect(parsed?.state.suppliers).toEqual({
      grossmarkt: 2,
      muehle: 0,
      kaffeehandel: 0,
      fischhandel: 0,
      weinhandel: 0,
      kakaohandel: 0,
    });
    expect(parsed?.state.pausedSuppliers.grossmarkt).toBe(true);
    expect(parsed?.state.pausedSuppliers.muehle).toBe(false);
    expect(parsed?.state.processors).toEqual({
      kelterei: 1,
      kaeserei: 0,
      backstube: 0,
      essigerei: 2,
      suppenkuche: 0,
      konditorei: 0,
      roesterei: 0,
      raeucherei: 0,
      weinkellerei: 0,
      schokoladenmanufaktur: 0,
    });
    expect(parsed?.state.pausedProcessors.kelterei).toBe(true);
    expect(parsed?.state.pausedProcessors.konditorei).toBe(false);
    expect(parsed?.state.stock.mehl).toBe(0);
    expect(parsed?.state.stock.kuchen).toBe(0);
    expect(parsed?.state.stock.schokolade).toBe(0);
    expect(parsed?.state.quality.kuchen).toBe(0);
    expect(parsed?.state.discounts.mehl).toEqual({ percent: 0, until: 0 });
  });

  it('migriert Spielstände der Version 15 auf Sicherheitsdienst und Alarmanlage', () => {
    const legacyState = {
      ...createInitialState(),
      money: 12_345,
      staff: { verkaeufer: 2, lagerist: 1, einkaeufer: 0 },
      management: {
        service: 1,
        atmosphere: 2,
        area: 0,
        shelves: 1,
        cashRegister: 1,
      },
    };

    const saved = JSON.stringify({
      schemaVersion: 15,
      savedAt: T0,
      state: legacyState,
    });

    const parsed = parseSave(saved, T0);
    expect(parsed).not.toBeNull();
    expect(parsed?.state.money).toBe(12_345);
    expect(parsed?.state.staff).toEqual({
      verkaeufer: 2,
      lagerist: 1,
      einkaeufer: 0,
      sicherheitsdienst: 0,
    });
    expect(parsed?.state.management).toEqual({
      service: 1,
      atmosphere: 2,
      area: 0,
      shelves: 1,
      cashRegister: 1,
      alarmSystem: 0,
    });
  });

  it('bereinigt Sicherheitswerte bei ungültigen Eingaben', () => {
    const state = sanitizeState({
      staff: { sicherheitsdienst: 2.9, verkaeufer: 1 },
      management: { alarmSystem: 1.8, service: 2 },
    });

    expect(state?.staff.sicherheitsdienst).toBe(2);
    expect(state?.staff.verkaeufer).toBe(1);
    expect(state?.management.alarmSystem).toBe(1);
    expect(state?.management.service).toBe(2);

    const invalid = sanitizeState({
      staff: { sicherheitsdienst: -3 },
      management: { alarmSystem: 'viel' },
    });
    expect(invalid?.staff.sicherheitsdienst).toBe(0);
    expect(invalid?.management.alarmSystem).toBe(0);
  });

  it('begrenzt Ausbaustufen beim Bereinigen auf die Maximalstufe', () => {
    const state = sanitizeState({
      upgrades: {
        verkaufstheke: MAX_UPGRADE_LEVEL + 5,
        preisschild: MAX_UPGRADE_LEVEL,
        erntekorb: -3,
        lagerhalle: 'viel',
      },
    });

    expect(state?.upgrades.verkaufstheke).toBe(MAX_UPGRADE_LEVEL);
    expect(state?.upgrades.preisschild).toBe(MAX_UPGRADE_LEVEL);
    expect(state?.upgrades.erntekorb).toBe(0);
    expect(state?.upgrades.lagerhalle).toBe(0);
  });

  it('migriert Spielstände der Version 16 auf Weltherrschaft und Ausbaugrenze', () => {
    const initial = createInitialState();
    const legacyAchievements = { ...initial.m6.claimedAchievements };
    delete (legacyAchievements as Partial<typeof legacyAchievements>).weltherrschaft;
    const legacyState = {
      ...initial,
      money: 12_345,
      upgrades: {
        verkaufstheke: 2,
        preisschild: MAX_UPGRADE_LEVEL + 7,
        erntekorb: 4,
        lagerhalle: 1,
      },
      m6: {
        ...initial.m6,
        claimedAchievements: legacyAchievements,
      },
    };

    const saved = JSON.stringify({
      schemaVersion: 16,
      savedAt: T0,
      state: legacyState,
    });

    const parsed = parseSave(saved, T0);
    expect(parsed).not.toBeNull();
    expect(parsed?.state.money).toBe(12_345);
    expect(parsed?.state.upgrades).toEqual({
      verkaufstheke: 2,
      preisschild: MAX_UPGRADE_LEVEL,
      erntekorb: 4,
      lagerhalle: 1,
    });
    expect(parsed?.state.m6.claimedAchievements.weltherrschaft).toBe(false);
    expect(parsed?.state.m6.claimedAchievements['erste-ernte']).toBe(false);
  });

  it('migriert Spielstände der Version 17 auf die Ausbaugrenze 20', () => {
    const initial = createInitialState();
    const legacyState = {
      ...initial,
      money: 54_321,
      upgrades: {
        verkaufstheke: 30,
        preisschild: MAX_UPGRADE_LEVEL + 7,
        erntekorb: MAX_UPGRADE_LEVEL,
        lagerhalle: MAX_UPGRADE_LEVEL + 1,
      },
    };

    const saved = JSON.stringify({
      schemaVersion: 17,
      savedAt: T0,
      state: legacyState,
    });

    const parsed = parseSave(saved, T0);
    expect(parsed).not.toBeNull();
    expect(parsed?.state.money).toBe(54_321);
    expect(parsed?.state.upgrades).toEqual({
      verkaufstheke: MAX_UPGRADE_LEVEL,
      preisschild: MAX_UPGRADE_LEVEL,
      erntekorb: MAX_UPGRADE_LEVEL,
      lagerhalle: MAX_UPGRADE_LEVEL,
    });
  });

  it('migriert Spielstände der Version 18 auf die aktive Qualitätsstufe', () => {
    const initial = createInitialState();
    const legacyState = {
      ...initial,
      money: 54_321,
      quality: { apfel: 1, mehl: 2 },
      qualityActive: undefined,
    };

    const saved = JSON.stringify({
      schemaVersion: 18,
      savedAt: T0,
      state: legacyState,
    });

    const parsed = parseSave(saved, T0);
    expect(parsed).not.toBeNull();
    expect(parsed?.state.money).toBe(54_321);
    expect(parsed?.state.quality.apfel).toBe(1);
    expect(parsed?.state.quality.mehl).toBe(2);
    expect(parsed?.state.qualityActive.apfel).toBe(1);
    expect(parsed?.state.qualityActive.mehl).toBe(2);
    expect(parsed?.state.qualityActive.kartoffel).toBe(0);
  });

  it('bereinigt ungültige Werte', () => {
    const state = sanitizeState({
      money: -10,
      totalEarned: 'viel',
      stock: { apfel: -3, kartoffel: 2.5, ei: 'x', apfelsaft: 1.5, apfelessig: 4.5 },
      producers: { apfelbaum: 2.9, acker: -1, huehnerstall: Number.NaN, getreidefeld: 2.2 },
      processors: { kelterei: 1.9, kaeserei: -2, backstube: 'x', essigerei: 3.7 },
      quality: { apfel: 9, kartoffel: -1, ei: 'x', apfelessig: 2 },
      qualityActive: { apfel: 9, kartoffel: 2, ei: -1, apfelsaft: 1.5 },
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
      apfelessig: 4.5,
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
    expect(state?.producers).toEqual({
      apfelbaum: 2,
      acker: 0,
      huehnerstall: 0,
      bienenstock: 0,
      milchkuh: 0,
      getreidefeld: 2,
      gemuesegarten: 0,
      gewächshaus: 0,
    });
    expect(state?.processors).toEqual({
      kelterei: 1,
      kaeserei: 0,
      backstube: 0,
      essigerei: 3,
      suppenkuche: 0,
      konditorei: 0,
      roesterei: 0,
      raeucherei: 0,
      weinkellerei: 0,
      schokoladenmanufaktur: 0,
    });
    expect(state?.quality).toEqual({
      apfel: 2,
      kartoffel: 0,
      ei: 0,
      honig: 0,
      apfelsaft: 0,
      milch: 0,
      getreide: 0,
      kaese: 0,
      brot: 0,
      apfelessig: 2,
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
    expect(state?.qualityActive.apfel).toBe(2);
    expect(state?.qualityActive.kartoffel).toBe(0);
    expect(state?.qualityActive.ei).toBe(0);
    expect(state?.qualityActive.apfelsaft).toBe(0);
    expect(state?.qualityActive.apfelessig).toBe(2);
    expect(state?.upgrades).toEqual({
      verkaufstheke: 0,
      preisschild: 1,
      erntekorb: 0,
      lagerhalle: 0,
    });
    expect(state?.staff).toEqual({
      verkaeufer: 2,
      lagerist: 0,
      einkaeufer: 0,
      sicherheitsdienst: 0,
    });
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
    expect(parsed?.state.staff).toEqual({
      verkaeufer: 2,
      lagerist: 1,
      einkaeufer: 0,
      sicherheitsdienst: 0,
    });
    // Migration v2 → v3: Betriebe kommen dazu und starten auf Stufe 0.
    expect(parsed?.state.processors).toEqual({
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
    // 4 Apfelbäume = 2 Äpfel/s; der Marktpreis beträgt über 120 s durchschnittlich 1,65 €.
    expect(loaded?.state.money).toBeCloseTo(11_885);
    expect(loaded?.offline?.elapsedSeconds).toBe(3600);
    expect(loaded?.offline?.capped).toBe(false);
    expect(loaded?.offline?.summary.moneyEarned).toBeCloseTo(11_880);
  });

  it('zeigt bei kurzer Abwesenheit keine Meldung, rechnet aber nach', () => {
    const storage = createMemoryStorage();
    const state = createInitialState();
    state.producers.apfelbaum = 4;
    saveGame(state, T0, storage);

    const loaded = loadGame(T0 + 2000, storage);
    expect(loaded?.offline).toBeNull();
    expect(loaded?.state.money).toBeCloseTo(6);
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
    expect(loaded?.state.money).toBeCloseTo(2 * 1.65 * OFFLINE_CAP_SECONDS);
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
