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
  | 'apfelessig'
  | 'gemuese'
  | 'tomate'
  | 'tomatensuppe'
  | 'gewuerze';

export type ProducerId =
  | 'apfelbaum'
  | 'acker'
  | 'huehnerstall'
  | 'bienenstock'
  | 'milchkuh'
  | 'getreidefeld'
  | 'gemuesegarten'
  | 'gewächshaus';

export type ProcessorId =
  | 'kelterei'
  | 'kaeserei'
  | 'backstube'
  | 'essigerei'
  | 'suppenkuche';

export type SupplierId = 'grossmarkt';

export type UpgradeId = 'verkaufstheke' | 'preisschild' | 'erntekorb' | 'lagerhalle';

export type StaffId = 'verkaeufer' | 'lagerist' | 'einkaeufer';

export type ShopManagementId =
  | 'service'
  | 'atmosphere'
  | 'area'
  | 'shelves'
  | 'cashRegister';

export type OrderId = 'dorffest' | 'bistro' | 'feinkost';

export type ManagementEventId = 'markttag' | 'dorfjahrmarkt';

export type CustomerTypeId = 'stammkunden' | 'marktbesucher' | 'geniesser' | 'stadtkunden';

export type PhaseId = 'vormittag' | 'mittag' | 'feierabend';

export type BranchId = 'regionalmarkt' | 'hafenstadt' | 'hauptstadt';

export type RouteId = 'route-regionalmarkt' | 'route-hafenstadt' | 'route-hauptstadt';

export type ContractId = 'apfelgrosskunde' | 'hofkaesevertrag' | 'edelwarenvertrag';

export type ResearchId = 'logistik' | 'marketing' | 'vertragswesen' | 'unternehmenswissen';

export type MarketEventId = 'jahrmarkt' | 'stadtfest';

export type QuestId =
  | 'erste-ernte'
  | 'erster-erzeuger'
  | 'erste-verkaeufe'
  | 'dorfladen'
  | 'qualitaet'
  | 'team'
  | 'konzern';

export type AchievementId =
  | 'erste-ernte'
  | 'erste-verkaeufe'
  | 'hundert-verkaeufe'
  | 'dorfladen'
  | 'stadtladen'
  | 'handelskette'
  | 'qualitaet';

export type M6SettingId = 'graphicsEnabled' | 'soundEnabled' | 'musicEnabled';

export type ProgressTarget =
  | 'clicks'
  | 'totalSold'
  | 'totalEarned'
  | 'producerLevels'
  | 'upgradeLevels'
  | 'qualityLevels'
  | 'staffLevels'
  | 'branchLevels';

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
  /** Wird ausschließlich über einen Zulieferer geliefert. */
  supplierOnly?: boolean;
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

export interface SupplierDefinition {
  id: SupplierId;
  name: string;
  description: string;
  icon: string;
  goodId: GoodId;
  baseCost: number;
  costGrowth: number;
  /** Gelieferte Menge pro Sekunde und Stufe. */
  baseRate: number;
  unlockLevel: number;
}

export type UpgradeEffect =
  | 'priceMultiplier'
  | 'demandMultiplier'
  | 'clickYield'
  | 'storageCapacity';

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

export type ShopManagementEffect =
  | 'satisfaction'
  | 'demandMultiplier'
  | 'storageCapacity'
  | 'priceMultiplier';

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

export interface ShopManagementDefinition {
  id: ShopManagementId;
  name: string;
  description: string;
  icon: string;
  baseCost: number;
  costGrowth: number;
  effect: ShopManagementEffect;
  effectPerLevel: number;
  unlockLevel: number;
}

export interface OrderDefinition {
  id: OrderId;
  name: string;
  description: string;
  icon: string;
  goodId: GoodId;
  amount: number;
  reward: number;
  durationSeconds: number;
  unlockLevel: number;
}

export interface ManagementEventDefinition {
  id: ManagementEventId;
  name: string;
  description: string;
  icon: string;
  start: number;
  end: number;
  demandMultiplier: number;
  satisfactionBonus: number;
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

export interface BranchDefinition {
  id: BranchId;
  name: string;
  description: string;
  icon: string;
  baseCost: number;
  costGrowth: number;
  unlockLevel: number;
  /** Nachfrage je Ware in Einheiten pro Sekunde und Stufe. */
  demand: Partial<Record<GoodId, number>>;
  /** Marktpreis-Multiplikator der Filiale. */
  marketMultiplier: number;
}

export interface RouteDefinition {
  id: RouteId;
  branchId: BranchId;
  name: string;
  description: string;
  icon: string;
  goodId: GoodId;
  baseCost: number;
  costGrowth: number;
  /** Übertragene Menge pro Sekunde und Stufe. */
  baseTransferRate: number;
  unlockLevel: number;
}

export interface ContractDefinition {
  id: ContractId;
  name: string;
  description: string;
  icon: string;
  goodId: GoodId;
  /** Grundmenge je Lieferung. */
  amount: number;
  /** Grundvergütung je Lieferung. */
  reward: number;
  unlockLevel: number;
}

export type ResearchEffect =
  | 'branchIncomeMultiplier'
  | 'routeCapacityMultiplier'
  | 'contractRewardMultiplier'
  | 'prestigeMultiplier';

export interface ResearchDefinition {
  id: ResearchId;
  name: string;
  description: string;
  icon: string;
  effect: ResearchEffect;
  effectPerLevel: number;
  baseCost: number;
  costGrowth: number;
  unlockLevel: number;
}

export interface MarketEventDefinition {
  id: MarketEventId;
  name: string;
  description: string;
  icon: string;
  start: number;
  end: number;
  demandMultiplier: number;
}

export interface QuestDefinition {
  id: QuestId;
  name: string;
  description: string;
  icon: string;
  target: ProgressTarget;
  targetValue: number;
  reward: number;
}

export interface AchievementDefinition {
  id: AchievementId;
  name: string;
  description: string;
  icon: string;
  target: ProgressTarget;
  targetValue: number;
  reward: number;
}

export interface TutorialStepDefinition {
  id: string;
  title: string;
  description: string;
  icon: string;
  target: ProgressTarget;
  targetValue: number;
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

export interface GoodDiscount {
  /** Preisnachlass in Prozent (0.2 = 20 %). */
  percent: number;
  /** Ablaufzeit in Spielsekunden. */
  until: number;
}

export interface GameState {
  money: number;
  /** Lebenszeit-Umsatz; bestimmt die Ausbaustufe. */
  totalEarned: number;
  /** Lagerbestand je Ware. */
  stock: Record<GoodId, number>;
  /** Gekaufte Qualitätsstufe je Ware (0 = Standard). */
  quality: Record<GoodId, number>;
  /** Aktive Warenrabatte je Ware. */
  discounts: Record<GoodId, GoodDiscount>;
  /** Gekaufte Stufen je Erzeuger. */
  producers: Record<ProducerId, number>;
  /** Pausierte Erzeuger. */
  pausedProducers: Record<ProducerId, boolean>;
  /** Gekaufte Stufen je Verarbeitungsbetrieb. */
  processors: Record<ProcessorId, number>;
  /** Pausierte Verarbeitungsbetriebe. */
  pausedProcessors: Record<ProcessorId, boolean>;
  /** Gekaufte Stufen je Ausbau. */
  upgrades: Record<UpgradeId, number>;
  /** Eingestellte Mitarbeiter je Rolle. */
  staff: Record<StaffId, number>;
  /** Ausbaustufen je Zulieferer. */
  suppliers: Record<SupplierId, number>;
  /** Pausierte Zulieferer. */
  pausedSuppliers: Record<SupplierId, boolean>;
  /** Service- und Ladenausbau-Stufen. */
  management: Record<ShopManagementId, number>;
  /** Ablaufzeit der aktiven Marketingkampagne (Spielzeit). */
  campaignUntil: number;
  /** Aktiver Sonderauftrag inklusive Ablaufzeit. */
  activeOrder: { id: OrderId; deadline: number } | null;
  /** Abgeschlossene Sonderaufträge je Typ. */
  ordersCompleted: Record<OrderId, number>;
  /** Ausgebaute Filialen je Standort. */
  branches: Record<BranchId, number>;
  /** Lagerbestand je Filiale. */
  branchStock: Record<BranchId, Record<GoodId, number>>;
  /** Ausbaustufen je Handelsroute. */
  routes: Record<RouteId, number>;
  /** Erfüllte Lieferungen je Vertrag. */
  contracts: Record<ContractId, number>;
  /** Erforschung je Technologie. */
  research: Record<ResearchId, number>;
  /** Dauerhafter Neugründungsfortschritt. */
  prestige: { runs: number; points: number };
  /** Quests, Erfolge, Tutorial und Präsentationseinstellungen. */
  m6: {
    tutorialDismissed: boolean;
    claimedQuests: Record<QuestId, boolean>;
    claimedAchievements: Record<AchievementId, boolean>;
    settings: {
      graphicsEnabled: boolean;
      soundEnabled: boolean;
      musicEnabled: boolean;
    };
  };
  stats: GameStats;
}
