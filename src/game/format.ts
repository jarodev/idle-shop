const SUFFIXES = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];

const NBSP = '\u00A0';

const formatterCache = new Map<number, Intl.NumberFormat>();

function getFormatter(maximumFractionDigits: number): Intl.NumberFormat {
  let formatter = formatterCache.get(maximumFractionDigits);
  if (!formatter) {
    formatter = new Intl.NumberFormat('de-DE', { maximumFractionDigits });
    formatterCache.set(maximumFractionDigits, formatter);
  }
  return formatter;
}

/**
 * Formatiert Zahlen im deutschen Format, große Werte kompakt mit Suffix:
 *   1234.5  -> "1,23 K"
 *   12345   -> "12,3 K"
 *   1234567 -> "1,23 M"
 */
export function formatNumber(value: number, maximumFractionDigits = 2): string {
  if (Number.isNaN(value)) return '–';
  if (!Number.isFinite(value)) return value > 0 ? '∞' : '-∞';

  const abs = Math.abs(value);
  if (abs < 1000) {
    return getFormatter(maximumFractionDigits).format(value);
  }

  let tier = Math.min(Math.floor(Math.log10(abs) / 3), SUFFIXES.length - 1);
  let scaled = value / 1000 ** tier;
  let digits = Math.min(
    maximumFractionDigits,
    Math.abs(scaled) >= 100 ? 0 : Math.abs(scaled) >= 10 ? 1 : 2,
  );

  // Rundung auf 1000,000 soll in die nächste Einheit springen (z. B. 999,96 K -> 1 M).
  if (digits === 0 && Math.round(Math.abs(scaled)) >= 1000 && tier < SUFFIXES.length - 1) {
    tier += 1;
    scaled = value / 1000 ** tier;
    digits = Math.min(maximumFractionDigits, Math.abs(scaled) >= 100 ? 0 : Math.abs(scaled) >= 10 ? 1 : 2);
  }

  return `${getFormatter(digits).format(scaled)}${NBSP}${SUFFIXES[tier]}`;
}

export function formatMoney(value: number): string {
  return `${formatNumber(value)}${NBSP}€`;
}

export function formatAmount(value: number): string {
  return formatNumber(value, 1);
}

/** Rate wie "0,50 /s" bzw. "1,23 M /s". */
export function formatRate(value: number): string {
  return `${formatNumber(value)}${NBSP}/s`;
}

/** Prozentangabe aus einem Faktor, z. B. 0.2 -> "+20 %". */
export function formatBonusPercent(fraction: number): string {
  const percent = fraction * 100;
  const sign = percent > 0 ? '+' : '';
  return `${sign}${formatNumber(percent, 1)}${NBSP}%`;
}

/** Prozentangabe ohne Vorzeichen, z. B. 0.05 -> "5 %". */
export function formatPercent(fraction: number): string {
  return `${formatNumber(fraction * 100, 1)}${NBSP}%`;
}

/** Dauer in deutscher Kurzform: "45 s", "2 Min. 5 Sek.", "3 Std. 12 Min.", "2 T 4 Std.". */
export function formatDuration(seconds: number): string {
  const total = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  if (total < 60) return `${total} s`;

  const minutes = Math.floor(total / 60);
  if (minutes < 60) return `${minutes} Min. ${total % 60} Sek.`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} Std. ${minutes % 60} Min.`;

  const days = Math.floor(hours / 24);
  return `${days} T ${hours % 24} Std.`;
}
