import { scenarios } from "./corpus.ts";
import { RECORDED_CORPUS } from "./seal-record.ts";
import {
  CORPUS_ID,
  LAST_CHECKPOINT,
  PROTOCOL,
  type Observation,
  type Progress,
} from "./types.ts";

export function visiblePackets(scenarioId: string, view: number) {
  const scenario = scenarios.find((item) => item.id === scenarioId);
  if (!scenario) return [];
  return scenario.packets.filter((packet) => packet.hour <= view);
}

export function finalObservation(observations: Observation[], scenarioId: string) {
  return observations.find((item) => item.scenarioId === scenarioId && item.final) ?? null;
}

export function meetsProposed(correct: number, setSize: number) {
  return correct * 5 >= setSize * 4;
}

export function sessionRecord(observations: Observation[], contaminated: string[], progress: Record<string, Progress>) {
  return {
    protocol: PROTOCOL,
    corpusId: CORPUS_ID,
    corpusDigest: RECORDED_CORPUS,
    window: `T+0 through T+${LAST_CHECKPOINT}`,
    contaminated: [...contaminated].sort(),
    progress,
    observations,
  };
}

export interface Illustration {
  matching: number;
  mismatched: number;
  insufficient: number;
  unfiled: number;
  contaminated: number;
}

export interface Fraction {
  correct: number;
  denominator: number;
  meets: boolean | null;
}

function fraction(correct: number, denominator: number): Fraction {
  if (denominator <= 0) return { correct, denominator, meets: null };
  return { correct, denominator, meets: meetsProposed(correct, denominator) };
}

/** Protocol denominator stays the whole set. The other fractions are not the method. */
export function illustrate(row: Illustration) {
  const setSize = scenarios.length;
  const sum = row.matching + row.mismatched + row.insufficient + row.unfiled + row.contaminated;
  return {
    sum,
    setSize,
    protocol: fraction(row.matching, setSize),
    dropUnfiled: fraction(row.matching, setSize - row.unfiled),
    dropContaminated: fraction(row.matching, setSize - row.contaminated),
    dropInsufficient: fraction(row.matching, setSize - row.insufficient),
  };
}

export const ILLUSTRATIONS: { id: string; label: string; row: Illustration }[] = [
  { id: "five", label: "Five calls match", row: { matching: 5, mismatched: 1, insufficient: 0, unfiled: 0, contaminated: 0 } },
  { id: "four", label: "Four calls match", row: { matching: 4, mismatched: 2, insufficient: 0, unfiled: 0, contaminated: 0 } },
  { id: "unfiled", label: "Four match, one unfiled", row: { matching: 4, mismatched: 1, insufficient: 0, unfiled: 1, contaminated: 0 } },
  { id: "blind", label: "Five would match, one blind opened", row: { matching: 4, mismatched: 1, insufficient: 0, unfiled: 0, contaminated: 1 } },
];
