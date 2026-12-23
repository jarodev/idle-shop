import type {
  AchievementDefinition,
  AchievementId,
  BranchDefinition,
  BranchId,
  ContractDefinition,
  ContractId,
  CustomerTypeDefinition,
  CustomerTypeId,
  ManagementEventDefinition,
  GoodDefinition,
  GoodId,
  MarketEventDefinition,
  PhaseId,
  ProducerDefinition,
  ProducerId,
  ProcessorDefinition,
  ProcessorId,
  OrderDefinition,
  OrderId,
  QuestDefinition,
  QuestId,
  ResearchDefinition,
  ResearchId,
  RouteDefinition,
  RouteId,
  SupplierDefinition,
  SupplierId,
  QualityTierDefinition,
  ShopPhaseDefinition,
  ShopManagementDefinition,
  ShopManagementId,
  StaffDefinition,
  StaffId,
  StageDefinition,
  TutorialStepDefinition,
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
  {
    id: 'apfelessig',
    name: 'Apfelessig',
    description: 'Gereifter Apfelessig aus hauseigenem Apfelsaft – für die Gourmet-Küche.',
    icon: '🍾',
    basePrice: 35,
    unlockLevel: 3,
  },
  {
    id: 'tomate',
    name: 'Tomate',
    description: 'Sonnenreife Tomaten aus dem Gewächshaus.',
    icon: '🍅',
    basePrice: 12,
    unlockLevel: 3,
  },
  {
    id: 'tomatensuppe',
    name: 'Tomatensuppe',
    description: 'Eine würzige Hofspezialität aus eigenen Tomaten.',
    icon: '🥣',
    basePrice: 48,
    unlockLevel: 3,
  },
  {
    id: 'gewuerze',
    name: 'Gewürze',
    description: 'Ausgewählte Gewürze vom Großmarkt für besondere Rezepte.',
    icon: '🧂',
    basePrice: 45,
    unlockLevel: 3,
    supplierOnly: true,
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

/** Basis-Lagerplatz je Ware. */
export const BASE_STORAGE_CAPACITY = 50;
/** Zusätzlicher Lagerplatz je Ausbaustufe. */
export const STORAGE_CAPACITY_PER_STAGE = 50;
/** Zusätzlicher Lagerplatz je Lagerhallen-Stufe. */
export const STORAGE_CAPACITY_PER_UPGRADE = 100;
/** Zuschlag je späterer Ladenphase für automatische Marktpreise. */
export const MARKET_PRICE_PHASE_BONUS = 0.1;
/** Lagerplatz je Filialstufe. */
export const BRANCH_STORAGE_CAPACITY_PER_LEVEL = 100;
/** Dauer des saisonalen Ereigniszyklus. */
export const MARKET_EVENT_CYCLE_SECONDS = 600;
/** Dauer einer Marketingkampagne in Spielsekunden. */
export const MARKETING_CAMPAIGN_DURATION_SECONDS = 120;
/** Kosten einer Marketingkampagne. */
export const MARKETING_CAMPAIGN_COST = 500;
/** Nachfrage-Multiplikator einer aktiven Kampagne. */
export const MARKETING_CAMPAIGN_MULTIPLIER = 1.5;
/** Dauer des M3-Event-Zyklus. */
export const MANAGEMENT_EVENT_CYCLE_SECONDS = 600;
/** Höchster Warenrabatt. */
export const GOOD_DISCOUNT_MAX_PERCENT = 0.75;
/** Maximale Nachfrage durch einen Warenrabatt. */
export const GOOD_DISCOUNT_MAX_DEMAND_MULTIPLIER = 2;
/** Maximale Dauer eines Warenrabatts in Spielsekunden. */
export const GOOD_DISCOUNT_MAX_DURATION_SECONDS = 3600;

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
  {
    id: 'gewächshaus',
    name: 'Gewächshaus',
    description: 'Erzeugt ganzjährig sonnengereifte Tomaten.',
    icon: '🪴',
    goodId: 'tomate',
    baseCost: 80_000,
    costGrowth: 1.2,
    baseRate: 0.25,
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
  {
    id: 'essigerei',
    name: 'Essigerei',
    description: 'Lässt Apfelsaft zu edlem Apfelessig reifen – eine weitere Veredelungsstufe.',
    icon: '🍶',
    inputGoodId: 'apfelsaft',
    outputGoodId: 'apfelessig',
    inputPerOutput: 2,
    baseOutputRate: 0.1,
    baseCost: 25_000,
    costGrowth: 1.9,
    unlockLevel: 3,
  },
  {
    id: 'suppenkuche',
    name: 'Suppenküche',
    description: 'Verarbeitet Tomaten zu einer beliebten Hofspezialität.',
    icon: '🍲',
    inputGoodId: 'tomate',
    outputGoodId: 'tomatensuppe',
    inputPerOutput: 3,
    baseOutputRate: 0.18,
    baseCost: 35_000,
    costGrowth: 1.9,
    unlockLevel: 3,
  },
];

export const SUPPLIERS: readonly SupplierDefinition[] = [
  {
    id: 'grossmarkt',
    name: 'Großmarkt',
    description: 'Liefert Gewürze regelmäßig an den Hofladen.',
    icon: '🏬',
    goodId: 'gewuerze',
    baseCost: 40_000,
    costGrowth: 1.85,
    baseRate: 0.12,
    unlockLevel: 3,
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
  {
    id: 'lagerhalle',
    name: 'Lagerhalle',
    description: 'Erweitert den Lagerplatz für alle Waren.',
    icon: '🏚️',
    baseCost: 500,
    costGrowth: 1.8,
    effect: 'storageCapacity',
    effectPerLevel: STORAGE_CAPACITY_PER_UPGRADE,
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

export const SHOP_MANAGEMENT: readonly ShopManagementDefinition[] = [
  {
    id: 'service',
    name: 'Service',
    description: 'Besserer Service steigert die Kundenzufriedenheit.',
    icon: '🤝',
    baseCost: 3_000,
    costGrowth: 1.75,
    effect: 'satisfaction',
    effectPerLevel: 0.05,
    unlockLevel: 2,
  },
  {
    id: 'atmosphere',
    name: 'Ladenatmosphäre',
    description: 'Ein angenehmer Laden macht Kundschaft länger zufrieden.',
    icon: '✨',
    baseCost: 4_000,
    costGrowth: 1.8,
    effect: 'satisfaction',
    effectPerLevel: 0.03,
    unlockLevel: 2,
  },
  {
    id: 'area',
    name: 'Ladenfläche',
    description: 'Mehr Fläche erlaubt höhere Nachfrage.',
    icon: '🏠',
    baseCost: 5_000,
    costGrowth: 1.85,
    effect: 'demandMultiplier',
    effectPerLevel: 0.1,
    unlockLevel: 2,
  },
  {
    id: 'shelves',
    name: 'Regale',
    description: 'Mehr Regale erhöhen die globale Lagerkapazität.',
    icon: '🗄️',
    baseCost: 3_500,
    costGrowth: 1.8,
    effect: 'storageCapacity',
    effectPerLevel: 25,
    unlockLevel: 2,
  },
  {
    id: 'cashRegister',
    name: 'Kasse',
    description: 'Eine moderne Kasse verbessert die Verkaufspreise.',
    icon: '💳',
    baseCost: 6_000,
    costGrowth: 1.9,
    effect: 'priceMultiplier',
    effectPerLevel: 0.05,
    unlockLevel: 2,
  },
];

export const ORDERS: readonly OrderDefinition[] = [
  {
    id: 'dorffest',
    name: 'Dorffest-Bestellung',
    description: 'Liefere Äpfel für den Dorffeststand.',
    icon: '🎪',
    goodId: 'apfel',
    amount: 50,
    reward: 250,
    durationSeconds: 300,
    unlockLevel: 2,
  },
  {
    id: 'bistro',
    name: 'Bistro-Auftrag',
    description: 'Liefer frisches Brot an ein Bistro.',
    icon: '🥖',
    goodId: 'brot',
    amount: 30,
    reward: 2_000,
    durationSeconds: 420,
    unlockLevel: 2,
  },
  {
    id: 'feinkost',
    name: 'Feinkost-Auftrag',
    description: 'Liefer Apfelessig an einen Feinkosthändler.',
    icon: '🍾',
    goodId: 'apfelessig',
    amount: 20,
    reward: 10_000,
    durationSeconds: 600,
    unlockLevel: 3,
  },
];

export const MANAGEMENT_EVENTS: readonly ManagementEventDefinition[] = [
  {
    id: 'markttag',
    name: 'Markttag',
    description: 'Die Gemeinde kommt zum Markt – mehr Nachfrage und Zufriedenheit.',
    icon: '🎪',
    start: 0,
    end: 180,
    demandMultiplier: 1.25,
    satisfactionBonus: 0.05,
  },
  {
    id: 'dorfjahrmarkt',
    name: 'Dorffahrmarkt',
    description: 'Ein großes Fest bringt starke Nachfrage und gute Stimmung.',
    icon: '🎡',
    start: 180,
    end: 360,
    demandMultiplier: 1.5,
    satisfactionBonus: 0.1,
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
      apfelessig: 0.1,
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
      apfelessig: 0.15,
      tomate: 0.25,
      tomatensuppe: 0.2,
      gewuerze: 0.12,
      kaese: 0.3,
      brot: 0.25,
    },
    peak: { phaseId: 'mittag', multiplier: 1.5 },
  },
];

export const BRANCHES: readonly BranchDefinition[] = [
  {
    id: 'regionalmarkt',
    name: 'Regionalmarkt',
    description: 'Eine zweite Verkaufsfläche mit eigener Nachfrage nach Hofwaren.',
    icon: '🏘️',
    baseCost: 2_000_000,
    costGrowth: 1.8,
    unlockLevel: 4,
    demand: {
      apfel: 2,
      kartoffel: 1,
      ei: 0.6,
      honig: 0.4,
      apfelsaft: 0.3,
      brot: 0.4,
    },
    marketMultiplier: 1,
  },
  {
    id: 'hafenstadt',
    name: 'Hafenstadt-Filiale',
    description: 'Eine lebhafte Filiale für Milch, Käse und hochwertige Waren.',
    icon: '⚓',
    baseCost: 8_000_000,
    costGrowth: 1.85,
    unlockLevel: 4,
    demand: {
      milch: 1,
      kaese: 0.5,
      brot: 0.6,
      honig: 0.35,
      apfelsaft: 0.4,
      gemuese: 0.25,
    },
    marketMultiplier: 1.15,
  },
  {
    id: 'hauptstadt',
    name: 'Hauptstadt-Filiale',
    description: 'Die größte Filiale mit hoher Nachfrage nach Premiumwaren.',
    icon: '🏙️',
    baseCost: 50_000_000,
    costGrowth: 1.9,
    unlockLevel: 5,
    demand: {
      gemuese: 1,
      kaese: 0.8,
      apfelessig: 0.5,
      brot: 0.7,
      honig: 0.6,
      apfelsaft: 0.5,
    },
    marketMultiplier: 1.35,
  },
];

export const ROUTES: readonly RouteDefinition[] = [
  {
    id: 'route-regionalmarkt',
    branchId: 'regionalmarkt',
    name: 'Regionalroute',
    description: 'Liefert Äpfel an den Regionalmarkt.',
    icon: '🛣️',
    goodId: 'apfel',
    baseCost: 250_000,
    costGrowth: 1.75,
    baseTransferRate: 0.5,
    unlockLevel: 4,
  },
  {
    id: 'route-hafenstadt',
    branchId: 'hafenstadt',
    name: 'Hafenroute',
    description: 'Liefert Milch an die Hafenstadt-Filiale.',
    icon: '🚢',
    goodId: 'milch',
    baseCost: 1_000_000,
    costGrowth: 1.8,
    baseTransferRate: 0.25,
    unlockLevel: 4,
  },
  {
    id: 'route-hauptstadt',
    branchId: 'hauptstadt',
    name: 'Konzernroute',
    description: 'Liefert Käse an die Hauptstadt-Filiale.',
    icon: '🚛',
    goodId: 'kaese',
    baseCost: 10_000_000,
    costGrowth: 1.85,
    baseTransferRate: 0.15,
    unlockLevel: 5,
  },
];

export const CONTRACTS: readonly ContractDefinition[] = [
  {
    id: 'apfelgrosskunde',
    name: 'Apfel-Großkunde',
    description: 'Liefer 100 Äpfel für eine feste Vergütung.',
    icon: '📦',
    goodId: 'apfel',
    amount: 100,
    reward: 50_000,
    unlockLevel: 4,
  },
  {
    id: 'hofkaesevertrag',
    name: 'Hofkäse-Vertrag',
    description: 'Liefer 50 Käse an eine regionale Hotelkette.',
    icon: '🧀',
    goodId: 'kaese',
    amount: 50,
    reward: 200_000,
    unlockLevel: 4,
  },
  {
    id: 'edelwarenvertrag',
    name: 'Edelwaren-Vertrag',
    description: 'Liefer 20 Apfelessig an einen Feinkosthändler.',
    icon: '🍾',
    goodId: 'apfelessig',
    amount: 20,
    reward: 1_000_000,
    unlockLevel: 5,
  },
];

export const RESEARCH: readonly ResearchDefinition[] = [
  {
    id: 'logistik',
    name: 'Logistiknetz',
    description: 'Erhöht die Transportmenge aller Handelsrouten.',
    icon: '🗺️',
    effect: 'routeCapacityMultiplier',
    effectPerLevel: 0.15,
    baseCost: 1_000_000,
    costGrowth: 1.8,
    unlockLevel: 4,
  },
  {
    id: 'marketing',
    name: 'Marktforschung',
    description: 'Erhöht den Umsatz aller Filialen.',
    icon: '📈',
    effect: 'branchIncomeMultiplier',
    effectPerLevel: 0.1,
    baseCost: 1_500_000,
    costGrowth: 1.85,
    unlockLevel: 4,
  },
  {
    id: 'vertragswesen',
    name: 'Vertragswesen',
    description: 'Erhöht die Vergütung aller Lieferverträge.',
    icon: '📑',
    effect: 'contractRewardMultiplier',
    effectPerLevel: 0.2,
    baseCost: 2_000_000,
    costGrowth: 1.9,
    unlockLevel: 4,
  },
  {
    id: 'unternehmenswissen',
    name: 'Unternehmenswissen',
    description: 'Erhöht den dauerhaften Neugründungsbonus.',
    icon: '🎓',
    effect: 'prestigeMultiplier',
    effectPerLevel: 0.1,
    baseCost: 20_000_000,
    costGrowth: 2,
    unlockLevel: 5,
  },
];

export const MARKET_EVENTS: readonly MarketEventDefinition[] = [
  {
    id: 'jahrmarkt',
    name: 'Jahrmarkt',
    description: 'Alle Märkte fragen 20 % mehr Ware nach.',
    icon: '🎡',
    start: 0,
    end: 180,
    demandMultiplier: 1.2,
  },
  {
    id: 'stadtfest',
    name: 'Stadtfest',
    description: 'Ein großes Fest steigert die Nachfrage um 40 %.',
    icon: '🎉',
    start: 180,
    end: 360,
    demandMultiplier: 1.4,
  },
];

export const TUTORIAL_STEPS: readonly TutorialStepDefinition[] = [
  {
    id: 'ernten',
    title: 'Erste Ernte',
    description: 'Klicke auf „Äpfel ernten“, um deinen ersten Vorrat anzulegen.',
    icon: '🍎',
    target: 'clicks',
    targetValue: 1,
  },
  {
    id: 'erzeuger',
    title: 'Erzeuger kaufen',
    description: 'Kaufe einen Apfelbaum, damit Äpfel automatisch produziert werden.',
    icon: '🌳',
    target: 'producerLevels',
    targetValue: 1,
  },
  {
    id: 'verkaufen',
    title: 'Ersten Verkauf erzielen',
    description: 'Lass die Nachfrage deinen Vorrat verkaufen.',
    icon: '🛒',
    target: 'totalSold',
    targetValue: 1,
  },
  {
    id: 'ausbauen',
    title: 'Laden ausbauen',
    description: 'Kaufe einen Ausbau, um deinen Laden stärker zu machen.',
    icon: '🛠️',
    target: 'upgradeLevels',
    targetValue: 1,
  },
];

export const QUESTS: readonly QuestDefinition[] = [
  {
    id: 'erste-ernte',
    name: 'Erste Ernte',
    description: 'Ernte einmal aktiv.',
    icon: '🍎',
    target: 'clicks',
    targetValue: 1,
    reward: 50,
  },
  {
    id: 'erster-erzeuger',
    name: 'Automatisch produzieren',
    description: 'Kaufe deine erste Erzeugerstufe.',
    icon: '🌱',
    target: 'producerLevels',
    targetValue: 1,
    reward: 100,
  },
  {
    id: 'erste-verkaeufe',
    name: 'Laden in Bewegung',
    description: 'Verkaufe 10 Waren.',
    icon: '🛒',
    target: 'totalSold',
    targetValue: 10,
    reward: 250,
  },
  {
    id: 'dorfladen',
    name: 'Dorfladen erreichen',
    description: 'Erreiche 25.000 € Gesamtumsatz.',
    icon: '🏪',
    target: 'totalEarned',
    targetValue: 25_000,
    reward: 1_000,
  },
  {
    id: 'qualitaet',
    name: 'Qualität steigern',
    description: 'Kaufe eine Qualitätsstufe.',
    icon: '✨',
    target: 'qualityLevels',
    targetValue: 1,
    reward: 750,
  },
  {
    id: 'team',
    name: 'Team aufbauen',
    description: 'Stelle einen Mitarbeiter ein.',
    icon: '👥',
    target: 'staffLevels',
    targetValue: 1,
    reward: 1_500,
  },
  {
    id: 'konzern',
    name: 'Erste Filiale',
    description: 'Eröffne deine erste Filiale.',
    icon: '🏢',
    target: 'branchLevels',
    targetValue: 1,
    reward: 5_000,
  },
];

export const ACHIEVEMENTS: readonly AchievementDefinition[] = [
  {
    id: 'erste-ernte',
    name: 'Erster Griff',
    description: 'Ernte zum ersten Mal.',
    icon: '🍎',
    target: 'clicks',
    targetValue: 1,
    reward: 25,
  },
  {
    id: 'erste-verkaeufe',
    name: 'Erster Verkauf',
    description: 'Verkaufe eine Ware.',
    icon: '🛍️',
    target: 'totalSold',
    targetValue: 1,
    reward: 50,
  },
  {
    id: 'hundert-verkaeufe',
    name: 'Hundert Verkäufe',
    description: 'Verkaufe 100 Waren.',
    icon: '💯',
    target: 'totalSold',
    targetValue: 100,
    reward: 500,
  },
  {
    id: 'dorfladen',
    name: 'Dorfladen',
    description: 'Erreiche die Ausbaustufe Dorfladen.',
    icon: '🏪',
    target: 'totalEarned',
    targetValue: 25_000,
    reward: 1_000,
  },
  {
    id: 'stadtladen',
    name: 'Stadtladen',
    description: 'Erreiche die Ausbaustufe Stadtladen.',
    icon: '🏬',
    target: 'totalEarned',
    targetValue: 500_000,
    reward: 5_000,
  },
  {
    id: 'handelskette',
    name: 'Handelskette',
    description: 'Erreiche die Ausbaustufe Handelskette.',
    icon: '🏢',
    target: 'totalEarned',
    targetValue: 10_000_000,
    reward: 25_000,
  },
  {
    id: 'qualitaet',
    name: 'Qualitätsbewusstsein',
    description: 'Erreiche eine Qualitätsstufe 2.',
    icon: '👑',
    target: 'qualityLevels',
    targetValue: 2,
    reward: 2_000,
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

export const SUPPLIER_BY_ID: Record<SupplierId, SupplierDefinition> = Object.fromEntries(
  SUPPLIERS.map((supplier) => [supplier.id, supplier]),
) as Record<SupplierId, SupplierDefinition>;

export const SHOP_MANAGEMENT_BY_ID: Record<
  ShopManagementId,
  ShopManagementDefinition
> = Object.fromEntries(
  SHOP_MANAGEMENT.map((entry) => [entry.id, entry]),
) as Record<ShopManagementId, ShopManagementDefinition>;

export const ORDER_BY_ID: Record<OrderId, OrderDefinition> = Object.fromEntries(
  ORDERS.map((order) => [order.id, order]),
) as Record<OrderId, OrderDefinition>;

export const BRANCH_BY_ID: Record<BranchId, BranchDefinition> = Object.fromEntries(
  BRANCHES.map((branch) => [branch.id, branch]),
) as Record<BranchId, BranchDefinition>;

export const ROUTE_BY_ID: Record<RouteId, RouteDefinition> = Object.fromEntries(
  ROUTES.map((route) => [route.id, route]),
) as Record<RouteId, RouteDefinition>;

export const CONTRACT_BY_ID: Record<ContractId, ContractDefinition> = Object.fromEntries(
  CONTRACTS.map((contract) => [contract.id, contract]),
) as Record<ContractId, ContractDefinition>;

export const RESEARCH_BY_ID: Record<ResearchId, ResearchDefinition> = Object.fromEntries(
  RESEARCH.map((research) => [research.id, research]),
) as Record<ResearchId, ResearchDefinition>;

export const SHOP_PHASE_BY_ID: Record<PhaseId, ShopPhaseDefinition> = Object.fromEntries(
  SHOP_PHASES.map((phase) => [phase.id, phase]),
) as Record<PhaseId, ShopPhaseDefinition>;

export const CUSTOMER_TYPE_BY_ID: Record<CustomerTypeId, CustomerTypeDefinition> = Object.fromEntries(
  CUSTOMER_TYPES.map((customer) => [customer.id, customer]),
) as Record<CustomerTypeId, CustomerTypeDefinition>;

export const QUEST_BY_ID: Record<QuestId, QuestDefinition> = Object.fromEntries(
  QUESTS.map((quest) => [quest.id, quest]),
) as Record<QuestId, QuestDefinition>;

export const ACHIEVEMENT_BY_ID: Record<AchievementId, AchievementDefinition> = Object.fromEntries(
  ACHIEVEMENTS.map((achievement) => [achievement.id, achievement]),
) as Record<AchievementId, AchievementDefinition>;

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
