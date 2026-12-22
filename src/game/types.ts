export type GoodId =
  | 'apfel'
  | 'kartoffel'
  | 'ei'
  | 'honig'
  | 'apfelsaft'
  | 'milch'
  | 'getreide'
  | 'kaese'
  | 'brot'
  | 'gemuese';

export type ProducerId =
  | 'apfelbaum'
  | 'acker'
  | 'huehnerstall'
  | 'bienenstock'
  | 'milchkuh'
  | 'getreidefeld'
  | 'gemuesegarten';

export type ProcessorId = 'kelterei' | 'kaeserei' | 'backstube';

export type UpgradeId = 'verkaufstheke' | 'preisschild' | 'erntekorb';

export type StaffId = 'verkaeufer' | 'lagerist' | 'einkaeufer';

export type CustomerTypeId = 'stammkunden' | 'marktbesucher' | 'geniesser' | 'stadtkunden';

export type PhaseId = 'vormittag' | 'mittag' | 'feierabend';

export interface GoodDefinition {
  id: GoodId;
  name: string;
  description: string;
  icon: string;
  /** Grundpreis pro Einheit in Euro. */
  basePrice: number;
  /** Ab dieser Ausbaustufe sind Ware und zugehörige Erzeuger freigeschaltet. */
  unlockLevel: number;
  /** Wird nicht direkt im Laden verkauft, sondern nur in der Veredelung verarbeitet. */
  processingOnly?: boolean;
}

export interface QualityTierDefinition {
  level: number;
  name: string;
  icon: string;
  description: string;
  /** Preisfaktor gegenüber der Standardqualität. */
  priceMultiplier: number;
  /** Nachfragefaktor gegenüber der Standardqualität. */
  demandMultiplier: number;
}

export interface ProducerDefinition {
  id: ProducerId;
  name: string;
  description: string;
  icon: string;
  goodId: GoodId;
  baseCost: number;
  /** Kostenfaktor pro weiterer Stufe: cost = baseCost * costGrowth ^ level. */
  costGrowth: number;
  /** Erzeugte Menge pro Sekunde und Stufe. */
  baseRate: number;
}

export interface ProcessorDefinition {
  id: ProcessorId;
  name: string;
  description: string;
  icon: string;
  inputGoodId: GoodId;
  outputGoodId: GoodId;
  /** Rohwareneinsatz je erzeugter Einheit (z. B. 3 Äpfel je Apfelsaft). */
  inputPerOutput: number;
  /** Erzeugte Menge der Veredelungsware pro Sekunde und Stufe. */
  baseOutputRate: number;
  baseCost: number;
  /** Kostenfaktor pro weiterer Stufe: cost = baseCost * costGrowth ^ level. */
  costGrowth: number;
  /** Ab dieser Ausbaustufe sind Betrieb und Rezept freigeschaltet. */
  unlockLevel: number;
}

export type UpgradeEffect = 'priceMultiplier' | 'demandMultiplier' | 'clickYield';

export interface UpgradeDefinition {
  id: UpgradeId;
  name: string;
  description: string;
  icon: string;
  baseCost: number;
  costGrowth: number;
  effect: UpgradeEffect;
  /** Zuschlag je Stufe (0.1 = +10 %, bei clickYield absolute Menge). */
  effectPerLevel: number;
}

export type StaffEffect = 'demandMultiplier' | 'productionMultiplier' | 'costDiscount';

export interface StaffDefinition {
  id: StaffId;
  name: string;
  description: string;
  icon: string;
  baseCost: number;
  costGrowth: number;
  effect: StaffEffect;
  /** Wirkung je Mitarbeiter (0.1 = +10 %, bei costDiscount 0.05 = -5 % Kosten). */
  effectPerLevel: number;
  /** Lohnanteil am Umsatz je Mitarbeiter (0.05 = 5 %). */
  wageSharePerLevel: number;
  /** Ab dieser Ausbaustufe kann das Personal eingestellt werden. */
  unlockLevel: number;
}

export interface ShopPhaseDefinition {
  id: PhaseId;
  name: string;
  icon: string;
  /** Startsekunde innerhalb des Kundenzyklus (inklusive). */
  start: number;
  /** Endsekunde innerhalb des Kundenzyklus (exklusive). */
  end: number;
}

export interface CustomerPeak {
  phaseId: PhaseId;
  multiplier: number;
}

export interface CustomerTypeDefinition {
  id: CustomerTypeId;
  name: string;
  description: string;
  icon: string;
  /** Ab dieser Ausbaustufe kauft dieser Kundentyp mit. */
  unlockLevel: number;
  /** Nachfrage je Ware in Einheiten pro Sekunde (Basiswert ohne Stoßzeit). */
  demand: Partial<Record<GoodId, number>>;
  /** Optional: Stoßzeit, in der dieser Kundentyp mehr nachfragt. */
  peak?: CustomerPeak;
}

export interface StageDefinition {
  level: number;
  name: string;
  icon: string;
  description: string;
  /** Ab diesem Gesamtumsatz (totalEarned) ist die Stufe erreicht. */
  threshold: number;
}

export interface GameStats {
  /** Gesamte gespielte Zeit in Sekunden (inkl. angerechneter Offline-Zeit). */
  playTime: number;
  clicks: number;
  totalSold: number;
}

export interface GameState {
  money: number;
  /** Lebenszeit-Umsatz; bestimmt die Ausbaustufe. */
  totalEarned: number;
  /** Lagerbestand je Ware. */
  stock: Record<GoodId, number>;
  /** Gekaufte Qualitätsstufe je Ware (0 = Standard). */
  quality: Record<GoodId, number>;
  /** Gekaufte Stufen je Erzeuger. */
  producers: Record<ProducerId, number>;
  /** Gekaufte Stufen je Verarbeitungsbetrieb. */
  processors: Record<ProcessorId, number>;
  /** Gekaufte Stufen je Ausbau. */
  upgrades: Record<UpgradeId, number>;
  /** Eingestellte Mitarbeiter je Rolle. */
  staff: Record<StaffId, number>;
  stats: GameStats;
}
