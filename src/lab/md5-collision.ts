import { md5, md5Bytes } from "./md5.ts";
import { sha256Bytes } from "./sha256.ts";

/** Wang and Yu's published identical-prefix pair, 2004. Six bytes differ. Not an attack program. */
const LEFT =
  "d131dd02c5e6eec4693d9a0698aff95c2fcab58712467eab4004583eb8fb7f89" +
  "55ad340609f4b30283e488832571415a085125e8f7cdc99fd91dbdf280373c5b" +
  "d8823e3156348f5bae6dacd436c919c6dd53e2b487da03fd02396306d248cda0" +
  "e99f33420f577ee8ce54b67080a80d1ec69821bcb6a8839396f9652b6ff72a70";
const RIGHT =
  "d131dd02c5e6eec4693d9a0698aff95c2fcab50712467eab4004583eb8fb7f89" +
  "55ad340609f4b30283e4888325f1415a085125e8f7cdc99fd91dbd7280373c5b" +
  "d8823e3156348f5bae6dacd436c919c6dd53e23487da03fd02396306d248cda0" +
  "e99f33420f577ee8ce54b67080280d1ec69821bcb6a8839396f965ab6ff72a70";

function fromHex(hex: string) {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return out;
}

export function publishedMd5Collision() {
  const left = fromHex(LEFT);
  const right = fromHex(RIGHT);
  const differing: number[] = [];
  for (let i = 0; i < left.length; i++) if (left[i] !== right[i]) differing.push(i);
  const leftMd5 = md5Bytes(left);
  const rightMd5 = md5Bytes(right);
  const leftSha = sha256Bytes(left);
  const rightSha = sha256Bytes(right);
  return {
    length: left.length,
    differing,
    leftMd5,
    rightMd5,
    md5Collides: leftMd5 === rightMd5,
    leftSha,
    rightSha,
    shaSeparates: leftSha !== rightSha,
    abc: md5("abc"),
  };
}
