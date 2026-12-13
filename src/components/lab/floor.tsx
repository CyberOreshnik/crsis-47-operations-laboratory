import { scenarios } from "@/lab/corpus";
import { useLab } from "@/lab/store";
import { CORPUS_ID, INSTRUMENT_STATUS, LAST_CHECKPOINT, PROTOCOL, THRESHOLD_STATUS } from "@/lab/types";
import { RECORDED_CORPUS } from "@/lab/seal-record";
import type { RoomId } from "@/lab/types";
import { Note, Panel, Prose } from "./widgets";

const ROOMS: { id: RoomId; name: string; detail: string }[] = [
  { id: "method", name: "Method", detail: "The protocol rules, and the denominators this study refuses to drop." },
  { id: "watch", name: "Watch floor", detail: "Clock, sensors, and the alert that exists at this checkpoint." },
  { id: "case", name: "Case file", detail: "Evidence knowable at the checkpoint you are viewing." },
  { id: "desk", name: "Analyst desk", detail: "Observations and the classification you are willing to file." },
  { id: "locker", name: "Preservation", detail: "Digests of every packet. Bodies stay sealed until their hour." },
  { id: "tests", name: "Tests", detail: "Frozen seals, a one-character tamper, and the protocol boundaries." },
  { id: "verify", name: "Verification", detail: "Independent score against the sealed label." },
  { id: "analysis", name: "Analysis", detail: "The set score, the proposed criterion, and the notes." },
];

export function Floor() {
  const setRoom = useLab((s) => s.setRoom);
  const observations = useLab((s) => s.observations);
  const filed = scenarios.filter((scenario) => observations.some((item) => item.scenarioId === scenario.id && item.final)).length;

  return (
    <div className="grid gap-4">
      <Panel kicker={PROTOCOL} title="Synthetic SOC, forty-eight checkpoints">
        <Prose>
          Six constructed cases run from T+0 through T+{LAST_CHECKPOINT}. Evidence arrives at its hour and not before. The
          label, malicious or benign, stays sealed until a final call is filed and the verification room is opened. The
          comparison line is eighty percent. {THRESHOLD_STATUS}
        </Prose>
        <Note>
          {INSTRUMENT_STATUS} This floor is not a live operations center. The cases are synthetic. Reading the program
          defeats the blind; the seal is the session’s blind, not a defense against the source. Changing a packet and
          the frozen seal together would still agree. Corpus {CORPUS_ID}, digest {RECORDED_CORPUS.slice(0, 12)}. Final
          calls filed: {filed} of {scenarios.length}.
        </Note>
      </Panel>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {ROOMS.map((room) => (
          <button
            key={room.id}
            type="button"
            onClick={() => setRoom(room.id)}
            className="border border-line bg-panel p-3 text-left hover:border-brass"
          >
            <span className="font-mono text-xs uppercase tracking-widest text-brass">{room.name}</span>
            <span className="mt-3 block border border-line bg-ink p-2">
              <RoomSketch room={room.id} />
            </span>
            <span className="mt-3 block text-sm leading-relaxed text-mist">{room.detail}</span>
          </button>
        ))}
      </div>

      <Panel kicker="Pathway" title="How a run moves">
        <ol className="grid gap-2 text-sm leading-relaxed">
          <li>1. The corpus is fixed. Packet digests and the sealed label digests do not depend on the analyst.</li>
          <li>2. The watch clock discloses a packet only when its hour has been reached.</li>
          <li>3. The desk appends observations. A final call can be filed once.</li>
          <li>4. Verification compares that call with the seal. It does not read the note as evidence.</li>
          <li>5. Analysis scores correct calls over the six cases. Unfiled and contaminated cases count as not correct.</li>
        </ol>
      </Panel>
    </div>
  );
}

function RoomSketch({ room }: { room: RoomId }) {
  if (room === "method") {
    return (
      <span className="grid gap-1">
        <span className="h-2 w-full bg-brass" />
        <span className="h-2 w-4/5 bg-line" />
        <span className="h-2 w-3/5 bg-line" />
      </span>
    );
  }
  if (room === "watch") {
    return (
      <span className="grid grid-cols-6 gap-1">
        {Array.from({ length: 12 }, (_, index) => (
          <span key={index} className={`h-3 ${index % 5 === 0 ? "bg-brass" : "bg-line"}`} />
        ))}
      </span>
    );
  }
  if (room === "case") {
    return (
      <span className="grid gap-1">
        <span className="h-2 w-3/4 bg-bone" />
        <span className="h-2 w-full bg-line" />
        <span className="h-2 w-5/6 bg-line" />
      </span>
    );
  }
  if (room === "desk") {
    return (
      <span className="flex items-end gap-2">
        <span className="h-6 w-10 bg-line" />
        <span className="h-8 w-4 bg-brass" />
        <span className="h-6 flex-1 bg-line" />
      </span>
    );
  }
  if (room === "locker") {
    return (
      <span className="grid grid-cols-4 gap-1">
        {Array.from({ length: 8 }, (_, index) => (
          <span key={index} className="h-4 border border-line" />
        ))}
      </span>
    );
  }
  if (room === "verify") {
    return (
      <span className="grid grid-cols-2 gap-2">
        <span className="h-8 border border-dashed border-mist" />
        <span className="h-8 bg-brass" />
      </span>
    );
  }
  return (
    <span className="relative block h-8 border border-line">
      <span className="absolute inset-y-0 left-0 w-2/3 bg-brass/40" />
      <span className="absolute inset-y-0 left-[80%] w-px bg-bone" />
    </span>
  );
}
