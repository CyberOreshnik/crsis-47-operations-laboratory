import { scenarios } from "./corpus.server.ts";
import { corpusDigest } from "./preserve.server.ts";
import { finalObservation, meetsProposed } from "./score.ts";
import { CORPUS_ID, PROTOCOL, PROPOSED_THRESHOLD, THRESHOLD_STATUS, type Observation, type Progress, type ScoreReport, type ScenarioScore } from "./types.ts";

/** Scores a run. Labels for unfiled, uncontaminated cases are not returned. */
export function evaluate(observations: Observation[], contaminated: string[], progress: Record<string, Progress>): ScoreReport {
  const rows: ScenarioScore[] = scenarios.map((scenario) => {
    const filed = finalObservation(observations, scenario.id);
    const state = progress[scenario.id];
    const evidenceHours = scenario.packets.map((packet) => packet.hour);
    const visited = new Set(state?.visited ?? []);
    const opened = Boolean(filed) || contaminated.includes(scenario.id);
    const correct = Boolean(filed && filed.call === scenario.truth && !contaminated.includes(scenario.id));
    return {
      scenarioId: scenario.id,
      filed: filed?.call ?? null,
      filedAt: filed?.checkpoint ?? null,
      truth: opened ? scenario.truth : null,
      basis: opened ? scenario.basis : null,
      correct,
      contaminated: contaminated.includes(scenario.id),
      jumped: state?.jumped ?? false,
      evidenceHours,
      evidenceHoursVisited: evidenceHours.filter((hour) => visited.has(hour)).length,
    };
  });
  const correct = rows.filter((row) => row.correct).length;
  return {
    protocol: PROTOCOL,
    corpusId: CORPUS_ID,
    corpusDigest: corpusDigest(),
    setSize: scenarios.length,
    correct,
    setRate: correct / scenarios.length,
    meetsProposed: meetsProposed(correct, scenarios.length),
    threshold: PROPOSED_THRESHOLD,
    thresholdStatus: THRESHOLD_STATUS,
    rows,
  };
}
