import { createServerFn } from "@tanstack/react-start";
import type { Observation, Progress, ScoreReport } from "./types.ts";

export interface RunInput {
  observations: Observation[];
  contaminated: string[];
  progress: Record<string, Progress>;
}

export interface SealAudit {
  corpusAgrees: boolean;
  labelsAgree: boolean;
  corpusDigest: string;
}

function isRunInput(data: unknown): data is RunInput {
  if (!data || typeof data !== "object") return false;
  const row = data as RunInput;
  return Array.isArray(row.observations) && Array.isArray(row.contaminated) && typeof row.progress === "object";
}

export const fileEmpiricalRun = createServerFn({ method: "POST" })
  .validator((data: RunInput) => {
    if (!isRunInput(data)) throw new Error("The run record is not usable.");
    return data;
  })
  .handler(async ({ data }): Promise<ScoreReport> => {
    const { evaluate } = await import("./score.server.ts");
    return evaluate(data.observations, data.contaminated, data.progress);
  });

export const auditSeals = createServerFn({ method: "GET" }).handler(async (): Promise<SealAudit> => {
  const { corpusDigest, truthDigest } = await import("./preserve.server.ts");
  const { scenarios } = await import("./corpus.server.ts");
  const { RECORDED_CORPUS, RECORDED_LABELS } = await import("./seal-record.ts");
  const digest = corpusDigest();
  const labelsAgree = scenarios.every((scenario) => truthDigest(scenario) === RECORDED_LABELS[scenario.id]);
  return { corpusAgrees: digest === RECORDED_CORPUS, labelsAgree, corpusDigest: digest };
});
