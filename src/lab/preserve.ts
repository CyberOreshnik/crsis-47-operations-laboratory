import { sha256 } from "./sha256.ts";
import type { Packet } from "./types.ts";

export function packetCanonical(packet: Packet) {
  return [packet.id, String(packet.hour), packet.sensor, packet.title, packet.body].join("\n");
}

export function packetDigest(packet: Packet) {
  return sha256(packetCanonical(packet));
}

export function shortDigest(hex: string) {
  return hex.slice(0, 12);
}

