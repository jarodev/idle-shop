import { describe, expect, it } from 'vitest';
import {
  formatAmount,
  formatBonusPercent,
  formatDuration,
  formatMoney,
  formatNumber,
  formatPercent,
  formatRate,
} from './format';

const NBSP = '\u00A0';

describe('formatNumber', () => {
  it('formatiert kleine Zahlen im deutschen Format', () => {
    expect(formatNumber(0)).toBe('0');
    expect(formatNumber(12.345)).toBe('12,35');
    expect(formatNumber(999.5)).toBe('999,5');
    expect(formatNumber(-12.345)).toBe('-12,35');
    expect(formatNumber(1.2345, 1)).toBe('1,2');
  });

  it('kürzt große Zahlen mit Suffix', () => {
    expect(formatNumber(1000)).toBe(`1${NBSP}K`);
    expect(formatNumber(1234)).toBe(`1,23${NBSP}K`);
    expect(formatNumber(12_345)).toBe(`12,3${NBSP}K`);
    expect(formatNumber(123_456)).toBe(`123${NBSP}K`);
    expect(formatNumber(1_500_000)).toBe(`1,5${NBSP}M`);
    expect(formatNumber(2_000_000_000)).toBe(`2${NBSP}B`);
    expect(formatNumber(-1500)).toBe(`-1,5${NBSP}K`);
  });

  it('rundet an Einheitengrenzen korrekt auf', () => {
    expect(formatNumber(999_950)).toBe(`1${NBSP}M`);
  });

  it('behandelt ungültige Werte', () => {
    expect(formatNumber(Number.NaN)).toBe('–');
    expect(formatNumber(Number.POSITIVE_INFINITY)).toBe('∞');
    expect(formatNumber(Number.NEGATIVE_INFINITY)).toBe('-∞');
  });
});

describe('Formatierung von Geld, Mengen und Raten', () => {
  it('hängt Euro-Zeichen mit geschütztem Leerzeichen an', () => {
    expect(formatMoney(12)).toBe(`12${NBSP}€`);
    expect(formatMoney(1234.5)).toBe(`1,23${NBSP}K${NBSP}€`);
  });

  it('formatiert Mengen, Raten und Boni', () => {
    expect(formatAmount(3.456)).toBe('3,5');
    expect(formatRate(0.5)).toBe(`0,5${NBSP}/s`);
    expect(formatBonusPercent(0.2)).toBe(`+20${NBSP}%`);
    expect(formatBonusPercent(-0.05)).toBe(`-5${NBSP}%`);
    expect(formatBonusPercent(0)).toBe(`0${NBSP}%`);
    expect(formatPercent(0.05)).toBe(`5${NBSP}%`);
    expect(formatPercent(0.075)).toBe(`7,5${NBSP}%`);
  });
});

describe('formatDuration', () => {
  it('formatiert Sekunden, Minuten, Stunden und Tage', () => {
    expect(formatDuration(-5)).toBe('0 s');
    expect(formatDuration(0)).toBe('0 s');
    expect(formatDuration(45.9)).toBe('45 s');
    expect(formatDuration(125)).toBe('2 Min. 5 Sek.');
    expect(formatDuration(3600)).toBe('1 Std. 0 Min.');
    expect(formatDuration(3 * 3600 + 12 * 60)).toBe('3 Std. 12 Min.');
    expect(formatDuration(25 * 3600)).toBe('1 T 1 Std.');
    expect(formatDuration(Number.NaN)).toBe('0 s');
  });
});
