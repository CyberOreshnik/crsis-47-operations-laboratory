import { scenarios } from "@/lab/corpus";
import { useLab } from "@/lab/store";
import { LAST_CHECKPOINT } from "@/lab/types";
import { Note, Panel, Prose } from "./widgets";

export function Watch() {
  const scenarioId = useLab((s) => s.scenarioId);
  const progress = useLab((s) => s.progress[scenarioId]);
  const setView = useLab((s) => s.setView);
  const scenario = scenarios.find((item) => item.id === scenarioId) ?? scenarios[0];
  const view = progress?.view ?? 0;
  const here = scenario.packets.filter((packet) => packet.hour === view);
  const sensors = [...new Set(scenario.packets.map((packet) => packet.sensor))];

  return (
    <div className="grid gap-4">
      <Panel kicker="Watch floor" title={`${scenario.id} · ${scenario.name}`} aside={<ScenarioPick />}>
        <Prose>{scenario.opening}</Prose>
        <p className="mt-4 font-mono text-4xl tabular-nums text-brass">T+{view}</p>
        <p className="font-mono text-xs text-mist">
          Disclosed through T+{progress?.maxDisclosed ?? 0}
          {progress?.jumped ? " · clock was jumped" : ""}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className="min-h-11 border border-line px-3 text-sm" onClick={() => setView(view - 1)} disabled={view === 0}>
            Earlier
          </button>
          <button
            type="button"
            className="min-h-11 bg-brass px-3 text-sm font-medium text-ink"
            onClick={() => setView(view + 1)}
            disabled={view === LAST_CHECKPOINT}
          >
            Step one hour
          </button>
        </div>
        <div className="mt-4 overflow-x-auto">
          <div className="flex w-max gap-1">
            {Array.from({ length: LAST_CHECKPOINT + 1 }, (_, hour) => {
              const hasEvidence = scenario.packets.some((packet) => packet.hour === hour);
              const current = hour === view;
              return (
                <button
                  key={hour}
                  type="button"
                  onClick={() => setView(hour)}
                  aria-label={`T+${hour}${hasEvidence ? ", evidence" : ""}`}
                  className={`h-11 w-11 font-mono text-[10px] ${current ? "bg-brass text-ink" : hasEvidence ? "border border-brass text-brass" : "border border-line text-mist"}`}
                >
                  {hour}
                </button>
              );
            })}
          </div>
        </div>
        <label className="mt-4 block text-sm text-mist">
          Jump the clock. A jump of more than one hour is recorded. It does not change the score.
          <input
            className="mt-2 block w-full accent-[var(--color-brass)]"
            type="range"
            min={0}
            max={LAST_CHECKPOINT}
            value={view}
            onChange={(event) => setView(Number(event.target.value))}
          />
        </label>
      </Panel>

      <Panel kicker="Sensors" title="What is reporting at this hour">
        <ul className="flex flex-wrap gap-2">
          {sensors.map((sensor) => {
            const live = here.some((packet) => packet.sensor === sensor);
            return (
              <li key={sensor} className={`border px-2 py-2 font-mono text-xs ${live ? "border-brass text-brass" : "border-line text-mist"}`}>
                {sensor}
              </li>
            );
          })}
        </ul>
        {here.length === 0 ? <Note>No new evidence at T+{view}. The absence is part of the record.</Note> : null}
        <ul className="mt-4 grid gap-3">
          {here.map((packet) => (
            <li key={packet.id} className="border border-line px-3 py-3">
              <p className="font-mono text-xs text-brass">
                {packet.id} · {packet.sensor}
              </p>
              <p className="mt-1 text-sm font-medium">{packet.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-mist">{packet.body}</p>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}

function ScenarioPick() {
  const scenarioId = useLab((s) => s.scenarioId);
  const setScenario = useLab((s) => s.setScenario);
  return (
    <div className="flex flex-wrap gap-1">
      {scenarios.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => setScenario(item.id)}
          className={`min-h-11 border px-2 font-mono text-xs ${item.id === scenarioId ? "border-brass bg-brass text-ink" : "border-line"}`}
        >
          {item.id}
        </button>
      ))}
    </div>
  );
}

export { ScenarioPick };
