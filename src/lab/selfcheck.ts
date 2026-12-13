import { scenarios as publicCases } from "./corpus.ts";
import { scenarios } from "./corpus.server.ts";
import { readFileSync } from "node:fs";
import { instrumentChecks } from "./checks.ts";
import { publishedMd5Collision } from "./md5-collision.ts";
import { corpusDigest, truthDigest } from "./preserve.server.ts";
import { packetDigest } from "./preserve.ts";
import { illustrate, meetsProposed, visiblePackets } from "./score.ts";
import { evaluate } from "./score.server.ts";
import type { Call, Observation, Progress } from "./types.ts";
import { LAST_CHECKPOINT } from "./types.ts";

const failures: string[] = [];
function check(cond: boolean, msg: string) {
  if (!cond) failures.push(msg);
}

check(scenarios.length === 6, "set size");
check(!readFileSync(new URL("./corpus.ts", import.meta.url), "utf8").includes("basis"), "public corpus has no basis");
check(publicCases.every((item) => !("truth" in item)), "public cases have no label");
check(scenarios.filter((item) => item.truth === "malicious").length === 3, "malicious count");
check(scenarios.filter((item) => item.truth === "benign").length === 3, "benign count");

for (const scenario of scenarios) {
  check(scenario.packets.every((packet) => packet.hour >= 0 && packet.hour <= LAST_CHECKPOINT), `${scenario.id} hour range`);
  check(scenario.packets[0]?.hour === 0, `${scenario.id} opens at T+0`);
  const visible = `${scenario.opening}\n${scenario.packets.map((packet) => `${packet.title}\n${packet.body}`).join("\n")}`;
  check(!/malicious|benign|ground truth/i.test(visible), `${scenario.id} leaks the label`);
  check(visiblePackets(scenario.id, 0).every((packet) => packet.hour === 0), `${scenario.id} T+0 gate`);
  check(visiblePackets(scenario.id, LAST_CHECKPOINT).length === scenario.packets.length, `${scenario.id} T+47 gate`);
  check(packetDigest(scenario.packets[0]) === packetDigest(scenario.packets[0]), `${scenario.id} digest stable`);
  check(truthDigest(scenario).length === 64, `${scenario.id} truth digest`);
}

check(corpusDigest() === corpusDigest(), "corpus digest stable");
check(meetsProposed(5, 6) && !meetsProposed(4, 6), "80 percent boundary");
const unfiled = illustrate({ matching: 4, mismatched: 1, insufficient: 0, unfiled: 1, contaminated: 0 });
check(unfiled.sum === 6 && !unfiled.protocol.meets && unfiled.dropUnfiled.meets === true, "dropping an unfiled case is not the method");
const blind = illustrate({ matching: 4, mismatched: 1, insufficient: 0, unfiled: 0, contaminated: 1 });
check(!blind.protocol.meets && blind.dropContaminated.meets === true, "dropping a broken blind is not the method");
for (const item of instrumentChecks()) check(item.pass, item.id);
const collision = publishedMd5Collision();
check(collision.abc === "900150983cd24fb0d6963f7d28e17f72", "md5 abc");
check(collision.md5Collides && collision.shaSeparates && collision.differing.length === 6, "published md5 collision");

function progressAll(view: number): Record<string, Progress> {
  return Object.fromEntries(
    scenarios.map((scenario) => [scenario.id, { view, maxDisclosed: view, visited: [0, view], jumped: view > 1 }]),
  );
}

function finals(calls: Record<string, Observation["call"]>): Observation[] {
  return scenarios.map((scenario, index) => ({
    id: `OBS-${index}`,
    scenarioId: scenario.id,
    checkpoint: LAST_CHECKPOINT,
    call: calls[scenario.id],
    confidence: "high",
    note: "",
    reliedOn: [],
    final: true,
    recordedAt: "2026-12-13T00:00:00.000Z",
  }));
}

const truthCalls: Record<string, Call> = Object.fromEntries(scenarios.map((scenario) => [scenario.id, scenario.truth]));
const perfect = evaluate(finals(truthCalls), [], progressAll(LAST_CHECKPOINT));
check(perfect.correct === 6 && perfect.meetsProposed, "six of six meets the proposed criterion");

const four: Record<string, Call> = {
  ...truthCalls,
  [scenarios[0].id]: scenarios[0].truth === "malicious" ? "benign" : "malicious",
  [scenarios[1].id]: "insufficient",
};
const partial = evaluate(finals(four), [], progressAll(LAST_CHECKPOINT));
check(partial.correct === 4 && !partial.meetsProposed, "four of six does not meet it");

const contaminated = evaluate(finals(truthCalls), [scenarios[0].id], progressAll(LAST_CHECKPOINT));
check(contaminated.correct === 5 && contaminated.meetsProposed, "a broken blind is not correct");
check(contaminated.rows[0].contaminated && !contaminated.rows[0].correct, "contaminated row");

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log("crsis-47 selfcheck ok");
console.log(perfect.correct, partial.correct, contaminated.correct, perfect.corpusDigest.slice(0, 12));
