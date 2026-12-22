import type {
  CustomerTypeDefinition,
  CustomerTypeId,
  GoodDefinition,
  GoodId,
  PhaseId,
  ProducerDefinition,
  ProducerId,
  ProcessorDefinition,
  ProcessorId,
  QualityTierDefinition,
  ShopPhaseDefinition,
  StaffDefinition,
  StaffId,
  StageDefinition,
  UpgradeDefinition,
  UpgradeId,
} from './types';

/**
 * Zentrale Spielinhalte (Daten statt Logik).
 * Neue Waren, Erzeuger, Ausbauten, Personal, Kunden oder Stufen werden hier ergänzt.
 */

export const GOODS: readonly GoodDefinition[] = [
  {
    id: 'apfel',
    name: 'Äpfel',
    description: 'Frisch vom Baum – das Fundament deines Hofladens.',
    icon: '🍎',
    basePrice: 2,
    unlockLevel: 0,
  },
  {
    id: 'kartoffel',
    name: 'Kartoffeln',
    description: 'Bodenständig, beliebt und ein solides Standbein.',
    icon: '🥔',
    basePrice: 4,
    unlockLevel: 0,
  },
  {
    id: 'ei',
    name: 'Eier',
    description: 'Frische Eier vom Hof bringen deutlich mehr pro Stück.',
    icon: '🥚',
    basePrice: 9,
    unlockLevel: 0,
  },
  {
    id: 'honig',
    name: 'Honig',
    description: 'Süßer Luxus aus dem Bienenstock – bringt einen kräftigen Aufpreis.',
    icon: '🍯',
    basePrice: 14,
    unlockLevel: 1,
  },
  {
    id: 'apfelsaft',
    name: 'Apfelsaft',
    description: 'Frisch gekelterter Saft aus Hofäpfeln – ein edler Ladenhit.',
    icon: '🧃',
    basePrice: 18,
    unlockLevel: 1,
  },
  {
    id: 'milch',
    name: 'Milch',
    description: 'Frische Milch vom Hof – ein hochwertiger Ladenklassiker.',
    icon: '🥛',
    basePrice: 30,
    unlockLevel: 2,
  },
  {
    id: 'getreide',
    name: 'Getreide',
    description: 'Frisches Getreide vom Feld – Rohstoff für die Backstube.',
    icon: '🌾',
    basePrice: 5,
    unlockLevel: 2,
    processingOnly: true,
  },
  {
    id: 'kaese',
    name: 'Käse',
    description: 'Herzhafter Hofkäse aus frischer Milch – bringt deutlich mehr pro Stück.',
    icon: '🧀',
    basePrice: 90,
    unlockLevel: 2,
  },
  {
    id: 'brot',
    name: 'Brot',
    description: 'Knuspriges Brot aus eigenem Getreide – beliebt und ertragreich.',
    icon: '🍞',
    basePrice: 24,
    unlockLevel: 2,
  },
  {
    id: 'gemuese',
    name: 'Gemüse',
    description: 'Erntefrisches Gemüse für anspruchsvolle Kundschaft.',
    icon: '🥕',
    basePrice: 65,
    unlockLevel: 3,
  },
];

/** Qualitätsstufen für verkaufbare Waren (ab Dorfladen). */
export const QUALITY_UNLOCK_LEVEL = 2;

export const QUALITY_TIERS: readonly QualityTierDefinition[] = [
  {
    level: 0,
    name: 'Standard',
    icon: '⭐',
    description: 'Solide Hofware ohne Zuschlag.',
    priceMultiplier: 1,
    demandMultiplier: 1,
  },
  {
    level: 1,
    name: 'Fein',
    icon: '✨',
    description: 'Sorgfältig ausgewählt: 25 % höherer Preis, 10 % weniger Nachfrage.',
    priceMultiplier: 1.25,
    demandMultiplier: 0.9,
  },
  {
    level: 2,
    name: 'Premium',
    icon: '👑',
    description: 'Beste Hofqualität: 60 % höherer Preis, 25 % weniger Nachfrage.',
    priceMultiplier: 1.6,
    demandMultiplier: 0.75,
  },
];

/** Grundkosten der ersten Qualitätsstufe je Basispreis-Euro. */
export const QUALITY_COST_PER_BASE_PRICE = 60;
/** Mindestkosten der ersten Qualitätsstufe. */
export const QUALITY_MIN_COST = 200;
/** Kostenfaktor je weiterer Qualitätsstufe. */
export const QUALITY_COST_GROWTH = 5;

export const PRODUCERS: readonly ProducerDefinition[] = [
  {
    id: 'apfelbaum',
    name: 'Apfelbaum',
    description: 'Liefert das ganze Jahr über knackige Äpfel.',
    icon: '🌳',
    goodId: 'apfel',
    baseCost: 15,
    costGrowth: 1.15,
    baseRate: 0.5,
  },
  {
    id: 'acker',
    name: 'Kartoffelacker',
    description: 'Ein Stück Land, das zuverlässig Kartoffeln abwirft.',
    icon: '🌾',
    goodId: 'kartoffel',
    baseCost: 120,
    costGrowth: 1.16,
    baseRate: 0.4,
  },
  {
    id: 'huehnerstall',
    name: 'Hühnerstall',
    description: 'Fleißige Hühner für ein hochwertiges Sortiment.',
    icon: '🐔',
    goodId: 'ei',
    baseCost: 600,
    costGrowth: 1.17,
    baseRate: 0.25,
  },
  {
    id: 'bienenstock',
    name: 'Bienenstock',
    description: 'Fleißige Bienen sammeln Honig für dein Sortiment.',
    icon: '🐝',
    goodId: 'honig',
    baseCost: 1_200,
    costGrowth: 1.18,
    baseRate: 0.22,
  },
  {
    id: 'milchkuh',
    name: 'Milchkuh',
    description: 'Gibt täglich frische Milch und macht dein Sortiment edler.',
    icon: '🐄',
    goodId: 'milch',
    baseCost: 15_000,
    costGrowth: 1.19,
    baseRate: 0.2,
  },
  {
    id: 'getreidefeld',
    name: 'Getreidefeld',
    description: 'Ein Feld voller Getreide – die Grundlage für die Backstube.',
    icon: '🚜',
    goodId: 'getreide',
    baseCost: 1_200,
    costGrowth: 1.18,
    baseRate: 0.4,
  },
  {
    id: 'gemuesegarten',
    name: 'Gemüsegarten',
    description: 'Ein gepflegter Garten liefert erntefrisches Gemüse.',
    icon: '🥬',
    goodId: 'gemuese',
    baseCost: 120_000,
    costGrowth: 1.2,
    baseRate: 0.15,
  },
];

export const PROCESSORS: readonly ProcessorDefinition[] = [
  {
    id: 'kelterei',
    name: 'Kelterei',
    description: 'Presst frische Äpfel zu aromatischem Apfelsaft.',
    icon: '🥤',
    inputGoodId: 'apfel',
    outputGoodId: 'apfelsaft',
    inputPerOutput: 3,
    baseOutputRate: 0.2,
    baseCost: 2_000,
    costGrowth: 1.75,
    unlockLevel: 1,
  },
  {
    id: 'kaeserei',
    name: 'Käserei',
    description: 'Verwandelt frische Milch in würzigen Hofkäse.',
    icon: '🧈',
    inputGoodId: 'milch',
    outputGoodId: 'kaese',
    inputPerOutput: 2,
    baseOutputRate: 0.15,
    baseCost: 12_000,
    costGrowth: 1.85,
    unlockLevel: 2,
  },
  {
    id: 'backstube',
    name: 'Backstube',
    description: 'Backt aus eigenem Getreide knusprige Brote.',
    icon: '🥖',
    inputGoodId: 'getreide',
    outputGoodId: 'brot',
    inputPerOutput: 2,
    baseOutputRate: 0.3,
    baseCost: 3_000,
    costGrowth: 1.8,
    unlockLevel: 2,
  },
];

export const UPGRADES: readonly UpgradeDefinition[] = [
  {
    id: 'verkaufstheke',
    name: 'Verkaufstheke',
    description: 'Mehr Platz im Laden: Kunden fragen 20 % mehr Ware nach.',
    icon: '🛒',
    baseCost: 60,
    costGrowth: 1.6,
    effect: 'demandMultiplier',
    effectPerLevel: 0.2,
  },
  {
    id: 'preisschild',
    name: 'Preisschild',
    description: 'Gute Aufmachung erlaubt 10 % höhere Preise.',
    icon: '🏷️',
    baseCost: 100,
    costGrowth: 1.9,
    effect: 'priceMultiplier',
    effectPerLevel: 0.1,
  },
  {
    id: 'erntekorb',
    name: 'Erntekorb',
    description: 'Du erntest pro Klick einen Apfel mehr.',
    icon: '🧺',
    baseCost: 40,
    costGrowth: 1.8,
    effect: 'clickYield',
    effectPerLevel: 1,
  },
];

export const STAFF: readonly StaffDefinition[] = [
  {
    id: 'verkaeufer',
    name: 'Verkäufer',
    description: 'Berät die Kundschaft und sorgt für mehr Nachfrage im Laden.',
    icon: '🧑‍💼',
    baseCost: 2_500,
    costGrowth: 1.75,
    effect: 'demandMultiplier',
    effectPerLevel: 0.12,
    wageSharePerLevel: 0.05,
    unlockLevel: 2,
  },
  {
    id: 'lagerist',
    name: 'Lagerist',
    description: 'Hält die Regale gefüllt und steigert Produktion und Veredelung.',
    icon: '📦',
    baseCost: 3_000,
    costGrowth: 1.8,
    effect: 'productionMultiplier',
    effectPerLevel: 0.1,
    wageSharePerLevel: 0.04,
    unlockLevel: 2,
  },
  {
    id: 'einkaeufer',
    name: 'Einkäufer',
    description: 'Verhandelt beim Einkauf und senkt die Anschaffungskosten.',
    icon: '🧾',
    baseCost: 2_000,
    costGrowth: 1.7,
    effect: 'costDiscount',
    effectPerLevel: 0.05,
    wageSharePerLevel: 0.03,
    unlockLevel: 2,
  },
];

/** Längster Kundenzyklus in Sekunden: Vormittag → Mittagsandrang → Feierabend. */
export const CUSTOMER_CYCLE_SECONDS = 120;

export const SHOP_PHASES: readonly ShopPhaseDefinition[] = [
  { id: 'vormittag', name: 'Ruhiger Vormittag', icon: '🌤️', start: 0, end: 40 },
  { id: 'mittag', name: 'Mittagsandrang', icon: '🌞', start: 40, end: 80 },
  { id: 'feierabend', name: 'Feierabend-Andrang', icon: '🌆', start: 80, end: 120 },
];

export const CUSTOMER_TYPES: readonly CustomerTypeDefinition[] = [
  {
    id: 'stammkunden',
    name: 'Stammkunden',
    description: 'Die treue Dorfschaft kauft vor allem Grundnahrungsmittel.',
    icon: '🧑‍🌾',
    unlockLevel: 0,
    demand: {
      apfel: 2,
      kartoffel: 1.5,
      ei: 1,
      brot: 0.3,
    },
    peak: { phaseId: 'feierabend', multiplier: 1.5 },
  },
  {
    id: 'marktbesucher',
    name: 'Marktbesucher',
    description: 'Entdecken auf dem Markt gern Süßes und Besonderes.',
    icon: '🎪',
    unlockLevel: 1,
    demand: {
      honig: 0.8,
      apfel: 0.4,
      ei: 0.2,
      apfelsaft: 0.12,
    },
    peak: { phaseId: 'mittag', multiplier: 1.5 },
  },
  {
    id: 'geniesser',
    name: 'Genießer',
    description: 'Legen Wert auf frische Milch und feine Hofprodukte.',
    icon: '🍽️',
    unlockLevel: 2,
    demand: {
      milch: 0.6,
      honig: 0.25,
      ei: 0.2,
      apfel: 0.15,
      apfelsaft: 0.15,
      kaese: 0.18,
      brot: 0.12,
    },
    peak: { phaseId: 'feierabend', multiplier: 1.5 },
  },
  {
    id: 'stadtkunden',
    name: 'Stadtkunden',
    description: 'Kaufen mittags gern Gemüse und Milch für die Küche.',
    icon: '🏙️',
    unlockLevel: 3,
    demand: {
      gemuese: 0.5,
      milch: 0.25,
      kartoffel: 0.3,
      honig: 0.15,
      apfelsaft: 0.2,
      kaese: 0.3,
      brot: 0.25,
    },
    peak: { phaseId: 'mittag', multiplier: 1.5 },
  },
];

export const STAGES: readonly StageDefinition[] = [
  {
    level: 0,
    name: 'Hofladen',
    icon: '🏡',
    description: 'Ein kleiner Laden am Hof – hier beginnt deine Geschichte.',
    threshold: 0,
  },
  {
    level: 1,
    name: 'Wochenmarkt',
    icon: '🎪',
    description: 'Dein Sortiment überzeugt auch auf dem Markt.',
    threshold: 1_000,
  },
  {
    level: 2,
    name: 'Dorfladen',
    icon: '🏪',
    description: 'Ein fester Laden mitten im Dorf mit treuer Kundschaft.',
    threshold: 25_000,
  },
  {
    level: 3,
    name: 'Stadtladen',
    icon: '🏬',
    description: 'Jetzt kaufen auch die Städter bei dir ein.',
    threshold: 500_000,
  },
  {
    level: 4,
    name: 'Handelskette',
    icon: '🏢',
    description: 'Mehrere Filialen, ein wachsender Warenstrom.',
    threshold: 10_000_000,
  },
  {
    level: 5,
    name: 'Handelskonzern',
    icon: '🌍',
    description: 'Dein Unternehmen handelt weit über die Region hinaus.',
    threshold: 250_000_000,
  },
];

export const QUALITY_TIER_BY_LEVEL: Record<number, QualityTierDefinition> = Object.fromEntries(
  QUALITY_TIERS.map((tier) => [tier.level, tier]),
) as Record<number, QualityTierDefinition>;

export const GOOD_BY_ID: Record<GoodId, GoodDefinition> = Object.fromEntries(
  GOODS.map((good) => [good.id, good]),
) as Record<GoodId, GoodDefinition>;

export const PRODUCER_BY_ID: Record<ProducerId, ProducerDefinition> = Object.fromEntries(
  PRODUCERS.map((producer) => [producer.id, producer]),
) as Record<ProducerId, ProducerDefinition>;

export const PROCESSOR_BY_ID: Record<ProcessorId, ProcessorDefinition> = Object.fromEntries(
  PROCESSORS.map((processor) => [processor.id, processor]),
) as Record<ProcessorId, ProcessorDefinition>;

export const UPGRADE_BY_ID: Record<UpgradeId, UpgradeDefinition> = Object.fromEntries(
  UPGRADES.map((upgrade) => [upgrade.id, upgrade]),
) as Record<UpgradeId, UpgradeDefinition>;

export const STAFF_BY_ID: Record<StaffId, StaffDefinition> = Object.fromEntries(
  STAFF.map((staff) => [staff.id, staff]),
) as Record<StaffId, StaffDefinition>;

export const SHOP_PHASE_BY_ID: Record<PhaseId, ShopPhaseDefinition> = Object.fromEntries(
  SHOP_PHASES.map((phase) => [phase.id, phase]),
) as Record<PhaseId, ShopPhaseDefinition>;

export const CUSTOMER_TYPE_BY_ID: Record<CustomerTypeId, CustomerTypeDefinition> = Object.fromEntries(
  CUSTOMER_TYPES.map((customer) => [customer.id, customer]),
) as Record<CustomerTypeId, CustomerTypeDefinition>;

/** Ware, die beim aktiven Ernten in den Laden wandert. */
export const CLICK_GOOD_ID: GoodId = 'apfel';
export const BASE_CLICK_YIELD = 1;

/** Maximale Lohnquote des Personals (Anteil am Umsatz). */
export const MAX_WAGE_SHARE = 0.7;
/** Maximaler Rabatt des Einkäufers auf Anschaffungskosten. */
export const MAX_COST_DISCOUNT = 0.6;

/** Maximale Zeit, die beim Offline-Fortschritt angerechnet wird (8 Stunden). */
export const OFFLINE_CAP_SECONDS = 8 * 60 * 60;
/** Ab dieser Abwesenheit wird eine "Willkommen zurück"-Meldung angezeigt. */
export const OFFLINE_REPORT_THRESHOLD_SECONDS = 5;
