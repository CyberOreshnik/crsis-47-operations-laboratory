import { scenarios } from "@/lab/corpus";
import { RECORDED_LABELS, RECORDED_PACKETS } from "@/lab/seal-record";
import { packetDigest, shortDigest } from "@/lab/preserve";
import { useLab } from "@/lab/store";
import { Note, Panel, Prose } from "./widgets";
import { ScenarioPick } from "./watch";

export function Locker() {
  const scenarioId = useLab((s) => s.scenarioId);
  const progress = useLab((s) => s.progress[scenarioId]);
  const scenario = scenarios.find((item) => item.id === scenarioId) ?? scenarios[0];
  const maxDisclosed = progress?.maxDisclosed ?? 0;

  return (
    <div className="grid gap-4">
      <Panel kicker="Preservation" title="Seals for this case" aside={<ScenarioPick />}>
        <Prose>
          Packet digests are recomputed here and compared with the frozen record. The label commitment is shown. The
          label text is not on this page. It is returned only when the run is filed.
        </Prose>
        <p className="mt-3 font-mono text-xs text-brass">Label commitment {shortDigest(RECORDED_LABELS[scenario.id] ?? "")}</p>
        <Note>Disclosure follows the furthest hour reached, T+{maxDisclosed}, not the hour currently on the watch.</Note>
      </Panel>
      <ul className="grid gap-2">
        {scenario.packets.map((packet) => {
          const recorded = RECORDED_PACKETS[packet.id];
          const computed = packetDigest(packet);
          const agrees = computed === recorded;
          const released = packet.hour <= maxDisclosed;
          return (
            <li key={packet.id} className="border border-line bg-panel px-3 py-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-mono text-xs text-mist">
                  T+{packet.hour} · {packet.id}
                </p>
                <p className={`font-mono text-xs ${agrees ? "text-brass" : "text-alert"}`}>{released ? "Released" : "Sealed"} · {agrees ? "record agrees" : "record differs"}</p>
              </div>
              <p className="mt-2 text-sm">{released ? packet.title : "Title withheld until this hour is reached."}</p>
              <p className="mt-1 break-all font-mono text-xs text-mist">{shortDigest(packetDigest(packet))}</p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
