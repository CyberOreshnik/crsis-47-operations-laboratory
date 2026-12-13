import { scenarios as cases } from "./corpus.ts";
import { labels } from "./labels.server.ts";
import type { Scenario } from "./types.ts";

export const scenarios: Scenario[] = cases.map((item) => {
  const label = labels.find((entry) => entry.id === item.id);
  if (!label) throw new Error(`missing label ${item.id}`);
  return { ...item, truth: label.truth, basis: label.basis };
});
