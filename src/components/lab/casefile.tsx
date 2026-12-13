import { scenarios } from "@/lab/corpus";
import { visiblePackets } from "@/lab/score";
import { useLab } from "@/lab/store";
import { Note, Panel } from "./widgets";
import { ScenarioPick } from "./watch";

export function CaseFile() {
  const scenarioId = useLab((s) => s.scenarioId);
  const progress = useLab((s) => s.progress[scenarioId]);
  const scenario = scenarios.find((item) => item.id === scenarioId) ?? scenarios[0];
  const view = progress?.view ?? 0;
  const packets = visiblePackets(scenario.id, view);
  const later = scenario.packets.filter((packet) => packet.hour > view);

  return (
    <div className="grid gap-4">
      <Panel kicker="Case file" title={`Knowable at T+${view}`} aside={<ScenarioPick />}>
        <ol className="grid gap-3">
          {packets.map((packet) => (
            <li key={packet.id} className="border border-line px-3 py-3">
              <p className="font-mono text-xs text-mist">
                T+{packet.hour} · {packet.sensor} · {packet.id}
              </p>
              <p className="mt-1 text-sm font-medium">{packet.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-mist">{packet.body}</p>
            </li>
          ))}
        </ol>
        <Note>
          {later.length} packet{later.length === 1 ? "" : "s"} remain later than T+{view}. Their text is not on this desk.
          Stepping back hides later packets from this view. It does not reseal them in the locker.
        </Note>
      </Panel>
    </div>
  );
}
