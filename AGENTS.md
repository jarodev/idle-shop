# Hinweise für die Arbeit am Projekt (AGENTS.md)

## Projekt

**Idle Shop – Vom Hofladen zum Handelskonzern**: Idle-Manager-Spiel (Shop-Management) im
Browser (TypeScript + Vite + React). Features werden **Schritt für Schritt** gemeinsam mit dem
Nutzer entwickelt; vor größeren Designentscheidungen kurz Rücksprache halten. Kommunikation auf
Deutsch.

**Ausrichtung:** Fokus auf Laden, Sortiment, Hofproduktion, Personal und Handel – **kein**
Bergwerk und kein Idle-Miner-Zweig.

## Befehle

```bash
npm run dev        # Entwicklungsserver (Vite)
npm run build      # tsc --noEmit + vite build
npm test           # Vitest
npm run lint       # ESLint
npm run typecheck  # tsc --noEmit
```

Vor jedem Abschluss müssen `typecheck`, `lint`, `test` und `build` grün sein.

## Architekturregeln

- `src/game/` ist reine Spiellogik ohne React/DOM. `save.ts` kapselt Browser-Speicher und ist
  über den `storage`-Parameter testbar.
- Inhalte und Balance-Werte stehen in `src/game/content.ts`, Typen in `src/game/types.ts`.
- Zustand nie mutieren: Aktionen und `advance` liefern neue `GameState`-Objekte.
- Abgeleitete Werte (Preise, Raten, Stufen) immer über `engine.ts` berechnen, nicht speichern.
- UI-Texte auf Deutsch, Zahlen über `src/game/format.ts` formatieren (deutsches Komma, Suffixe).
- Neue Spielinhalte: Typen + `content.ts` + Startzustand/`zeroGoodsRecord` in `engine.ts` + Tests.
- Save-Schema-Änderungen: `SAVE_SCHEMA_VERSION` erhöhen, Migration in `parseSave` ergänzen,
  `sanitizeState` und Tests anpassen.

## Arbeitsweise

- Aktueller Stand und nächste Schritte: `docs/ROADMAP.md`.
- Spielidee und offene Designfragen: `docs/KONZEPT.md`.
- Technische Details und Erweiterungsanleitungen: `docs/ARCHITEKTUR.md`.
- Pro Feature: Design absprechen → Engine + Tests → UI → Browser-Check → Doku/Roadmap pflegen.
- Der Speedrun bis zu allen Errungenschaften darf sich durch neue Inhalte verlängern; das
  Richtziel von 2–2,5 Stunden für den bisherigen Umfang ist keine Obergrenze und kein Grund,
  neue Features abzuschwächen.
