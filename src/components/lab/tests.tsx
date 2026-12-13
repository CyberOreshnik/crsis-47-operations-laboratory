import { useEffect, useState } from "react";
import { scenarios } from "@/lab/corpus";
import { compareBody, instrumentChecks } from "@/lab/checks";
import { publishedMd5Collision } from "@/lab/md5-collision";
import { auditSeals, type SealAudit } from "@/lab/run";
import { useLab } from "@/lab/store";
import { Note, Panel, Prose } from "./widgets";

export function Tests() {
  const scenarioId = useLab((s) => s.scenarioId);
  const progress = useLab((s) => s.progress[scenarioId]);
  const scenario = scenarios.find((item) => item.id === scenarioId) ?? scenarios[0];
  const released = scenario.packets.filter((packet) => packet.hour <= (progress?.maxDisclosed ?? 0));
  const checks = instrumentChecks();
  const [audit, setAudit] = useState<SealAudit | null>(null);
  const [auditError, setAuditError] = useState("");
  useEffect(() => {
    let live = true;
    auditSeals()
      .then((result) => {
        if (live) setAudit(result);
      })
      .catch(() => {
        if (live) setAuditError("The server seal check did not return.");
      });
    return () => {
      live = false;
    };
  }, []);
  const failed = checks.filter((item) => !item.pass).length + (audit && (!audit.corpusAgrees || !audit.labelsAgree) ? 1 : 0);
  const [packetId, setPacketId] = useState("");
  const packet = released.find((item) => item.id === packetId) ?? released[0];
  const [body, setBody] = useState<string | null>(null);
  const draft = body ?? packet?.body ?? "";
  const comparison = packet ? compareBody(packet, draft) : null;
  const collision = publishedMd5Collision();

  function choose(id: string) {
    setPacketId(id);
    setBody(null);
  }

  return (
    <div className="grid gap-4">
      <Panel
        kicker="Instrument tests"
        title={!audit && !auditError ? "Checking seals" : failed === 0 ? "All checks passed" : `${failed} checks failed`}
      >
        <Prose>
          These checks recompute SHA-256 and compare it with digests frozen apart from the packets. A packet that changes
          and leaves the frozen digest behind fails. Updating both together would still pass. That limit is stated here
          so the green row is not read as an outside audit.
        </Prose>
        <ul className="mt-4 grid gap-2">
          {checks.map((item) => (
            <li key={item.id} className="grid gap-1 border-b border-line py-2 sm:grid-cols-[14rem_1fr]">
              <span className={`font-mono text-xs ${item.pass ? "text-brass" : "text-alert"}`}>{item.pass ? "Pass" : "Fail"} · {item.id}</span>
              <span className="break-all font-mono text-xs text-mist">{item.detail}</span>
            </li>
          ))}
          {audit ? (
            <li className="grid gap-1 border-b border-line py-2 sm:grid-cols-[14rem_1fr]">
              <span className={`font-mono text-xs ${audit.corpusAgrees && audit.labelsAgree ? "text-brass" : "text-alert"}`}>
                {audit.corpusAgrees && audit.labelsAgree ? "Pass" : "Fail"} · Server seals
              </span>
              <span className="break-all font-mono text-xs text-mist">
                Corpus {audit.corpusAgrees ? "agrees" : "differs"}. Labels {audit.labelsAgree ? "agree" : "differ"}. {audit.corpusDigest}
              </span>
            </li>
          ) : (
            <li className="py-2 font-mono text-xs text-mist">{auditError || "Checking sealed labels on the server."}</li>
          )}
        </ul>
      </Panel>

      <Panel kicker="Client and server" title="What this page is allowed to hold">
        <Prose>
          The browser program may import the case packets and the scoring function. It may not import a module whose name
          ends in <span className="font-mono">.server.ts</span>. Publishing fails if a page does. The seal check is a
          request to the server. The handler, not this page, loads the labels.
        </Prose>
        <p className="mt-3 break-all font-mono text-xs text-mist">Seal request {auditSeals.url}</p>
        <Note>
          On the development server, asking for a server module by its address returns an error stand-in, and that
          stand-in can still carry the original file in its sourcemap. The published client assets do not. A blind run
          uses the published build.
        </Note>
      </Panel>

      <Panel kicker="Tamper a released packet" title={packet ? packet.id : "No packet released yet"}>
        {packet && comparison ? (
          <>
            <div className="flex flex-wrap gap-2">
              {released.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => choose(item.id)}
                  className={`min-h-11 border px-2 font-mono text-xs ${item.id === packet.id ? "border-brass bg-brass text-ink" : "border-line"}`}
                >
                  {item.id}
                </button>
              ))}
            </div>
            <label className="mt-4 block text-sm">
              Body under test
              <textarea
                value={draft}
                onChange={(event) => setBody(event.target.value)}
                rows={5}
                className="mt-2 w-full border border-line bg-ink px-3 py-2 text-sm text-bone"
              />
            </label>
            <p className={`mt-3 font-mono text-xs ${comparison.match ? "text-brass" : "text-alert"}`}>
              {comparison.match ? "Recomputation matches the frozen seal." : "Recomputation does not match the frozen seal."}
            </p>
            <p className="mt-2 break-all font-mono text-xs text-mist">Frozen {comparison.recorded}</p>
            <p className="mt-1 break-all font-mono text-xs text-mist">Now {comparison.computed}</p>
        <Note>Only packets already reached on the clock can be edited here. Later bodies stay off this page.</Note>
          </>
        ) : (
          <Note>Advance the watch clock to release a packet, then alter its body here.</Note>
        )}
      </Panel>

      <Panel kicker="Published MD5 collision" title="Same MD5, different SHA-256">
        <Prose>
          These two 128-byte blocks were published in 2004. They differ in {collision.differing.length} bytes. MD5 gives them
          one digest. SHA-256, the function this laboratory seals with, gives them two. The page recomputes both. It does
          not search for collisions.
        </Prose>
        <p className={`mt-3 font-mono text-xs ${collision.md5Collides ? "text-alert" : "text-brass"}`}>
          MD5 {collision.md5Collides ? "collides" : "does not collide"} · {collision.leftMd5}
        </p>
        <p className="mt-2 break-all font-mono text-xs text-mist">SHA-256 left {collision.leftSha}</p>
        <p className="mt-1 break-all font-mono text-xs text-mist">SHA-256 right {collision.rightSha}</p>
        <Note>
          An identical-prefix collision means the attacker does not choose the meaningful text. A chosen-prefix collision,
          found for MD5 in 2007, lets the two beginnings differ. That is what made an MD5 certificate forgery possible.
          Neither result is a way to collide SHA-256.
        </Note>
      </Panel>
    </div>
  );
}
