export const PROTOCOL = "CRSIS-47-P1";
export const CORPUS_ID = "CRSIS-47-P1-CORPUS-1";
export const LAST_CHECKPOINT = 47;
export const PROPOSED_THRESHOLD = 0.8;
export const THRESHOLD_STATUS = "Proposed experimental criterion. Not formally approved.";
export const INSTRUMENT_STATUS =
  "This is the instrument for the CRSIS-47-P1 empirical run. Sealed labels stay off this page until the run is filed. The 80% line is still proposed. A filed run is the session under test. It is not, by itself, a published finding.";

export type RoomId = "floor" | "method" | "watch" | "case" | "desk" | "locker" | "tests" | "verify" | "analysis";
export type Truth = "malicious" | "benign";
export type Call = Truth | "insufficient";
export type Confidence = "low" | "moderate" | "high";

export interface Packet {
  id: string;
  hour: number;
  sensor: string;
  title: string;
  body: string;
}

export interface PublicCase {
  id: string;
  name: string;
  opening: string;
  packets: Packet[];
}

export interface Scenario extends PublicCase {
  truth: Truth;
  basis: string;
}

export interface Progress {
  view: number;
  maxDisclosed: number;
  visited: number[];
  jumped: boolean;
}

export interface Observation {
  id: string;
  scenarioId: string;
  checkpoint: number;
  call: Call;
  confidence: Confidence;
  note: string;
  reliedOn: string[];
  final: boolean;
  recordedAt: string;
}

export interface ScenarioScore {
  scenarioId: string;
  filed: Call | null;
  filedAt: number | null;
  truth: Truth | null;
  basis: string | null;
  correct: boolean;
  contaminated: boolean;
  jumped: boolean;
  evidenceHours: number[];
  evidenceHoursVisited: number;
}

export interface ScoreReport {
  protocol: typeof PROTOCOL;
  corpusId: typeof CORPUS_ID;
  corpusDigest: string;
  setSize: number;
  correct: number;
  setRate: number;
  meetsProposed: boolean;
  threshold: typeof PROPOSED_THRESHOLD;
  thresholdStatus: typeof THRESHOLD_STATUS;
  rows: ScenarioScore[];
}
