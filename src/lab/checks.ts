import { scenarios } from "./corpus.ts";
import { packetDigest } from "./preserve.ts";
import { meetsProposed, visiblePackets } from "./score.ts";
import { RECORDED_PACKETS } from "./seal-record.ts";
import { sha256 } from "./sha256.ts";
import type { Packet } from "./types.ts";

export const NIST_VECTORS = [
  { id: "empty", message: "", digest: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855" },
  { id: "abc", message: "abc", digest: "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad" },
  { id: "two-block", message: "abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq", digest: "248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1" },
];

export interface Check {
  id: string;
  pass: boolean;
  detail: string;
}

export function instrumentChecks(): Check[] {
  const checks: Check[] = NIST_VECTORS.map((vector) => {
    const got = sha256(vector.message);
    return { id: `SHA-256 ${vector.id}`, pass: got === vector.digest, detail: got };
  });
  let packetDiff = 0;
  for (const scenario of scenarios) {
    for (const packet of scenario.packets) {
      if (packetDigest(packet) !== RECORDED_PACKETS[packet.id]) packetDiff += 1;
    }
  }
  checks.push({
    id: "Packet seals",
    pass: packetDiff === 0,
    detail: packetDiff === 0 ? `${Object.keys(RECORDED_PACKETS).length} match the frozen record` : `${packetDiff} differ from the frozen record`,
  });
  const sample = scenarios[0].packets[0];
  const altered = packetDigest({ ...sample, body: `${sample.body}.` });
  checks.push({
    id: "One-character tamper",
    pass: altered !== RECORDED_PACKETS[sample.id],
    detail: "The frozen seal does not follow the altered body",
  });
  const gate = scenarios.every((scenario) => {
    const visible = visiblePackets(scenario.id, 0);
    return visible.length > 0 && visible.every((packet) => packet.hour === 0) && visible.length < scenario.packets.length;
  });
  checks.push({ id: "Disclosure gate", pass: gate, detail: "At T+0, later packets stay hidden" });
  checks.push({
    id: "Threshold boundary",
    pass: meetsProposed(5, 6) && !meetsProposed(4, 6),
    detail: "Five of six meets the proposed line. Four of six does not.",
  });
  return checks;
}

export function compareBody(packet: Packet, body: string) {
  const computed = packetDigest({ ...packet, body });
  const recorded = RECORDED_PACKETS[packet.id] ?? "";
  return { computed, recorded, match: computed === recorded && body === packet.body };
}
