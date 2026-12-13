import { scenarios } from "./corpus.server.ts";
import { packetCanonical } from "./preserve.ts";
import { sha256 } from "./sha256.ts";
import { CORPUS_ID, PROTOCOL, type Scenario } from "./types.ts";

export function truthCanonical(scenario: Scenario) {
  return [scenario.id, scenario.truth, scenario.basis].join("\n");
}

export function truthDigest(scenario: Scenario) {
  return sha256(truthCanonical(scenario));
}

export function corpusDigest() {
  const lines = [PROTOCOL, CORPUS_ID];
  for (const scenario of scenarios) {
    lines.push(truthCanonical(scenario));
    for (const packet of scenario.packets) lines.push(packetCanonical(packet));
  }
  return sha256(lines.join("\n"));
}
