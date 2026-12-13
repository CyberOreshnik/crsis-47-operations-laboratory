import { scenarios } from "@/lab/corpus";
import { finalObservation, visiblePackets } from "@/lab/score";
import { useLab } from "@/lab/store";
import type { Call, Confidence } from "@/lab/types";
import { Note, Panel, Prose } from "./widgets";
import { ScenarioPick } from "./watch";

const CALLS: Call[] = ["insufficient", "benign", "malicious"];
const CONFIDENCE: Confidence[] = ["low", "moderate", "high"];

export function Desk() {
  const scenarioId = useLab((s) => s.scenarioId);
  const progress = useLab((s) => s.progress[scenarioId]);
  const observations = useLab((s) => s.observations);
  const draft = useLab((s) => s.draft);
  const setDraft = useLab((s) => s.setDraft);
  const toggleRelied = useLab((s) => s.toggleRelied);
  const record = useLab((s) => s.record);
  const scenario = scenarios.find((item) => item.id === scenarioId) ?? scenarios[0];
  const view = progress?.view ?? 0;
  const packets = visiblePackets(scenario.id, view);
  const history = observations.filter((item) => item.scenarioId === scenario.id);
  const filed = finalObservation(observations, scenario.id);

  return (
    <div className="grid gap-4">
      <Panel kicker="Analyst desk" title={filed ? `Final call filed at T+${filed.checkpoint}` : "No final call"} aside={<ScenarioPick />}>
        <Prose>
          An observation is appended. It does not replace an earlier one. The final call can be filed once, and the
          scorer uses only that call.
        </Prose>
        {filed ? (
          <p className="mt-3 font-mono text-sm text-brass">
            Filed {filed.call} · {filed.confidence} · {filed.id}
          </p>
        ) : (
          <form
            className="mt-4 grid gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              record(false);
            }}
          >
            <fieldset className="grid gap-2">
              <legend className="font-mono text-xs uppercase tracking-wide text-mist">Working call</legend>
              <div className="flex flex-wrap gap-2">
                {CALLS.map((call) => (
                  <label key={call} className={`min-h-11 border px-3 py-2 text-sm ${draft.call === call ? "border-brass text-brass" : "border-line"}`}>
                    <input className="sr-only" type="radio" name="call" checked={draft.call === call} onChange={() => setDraft({ call })} />
                    {call}
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset className="grid gap-2">
              <legend className="font-mono text-xs uppercase tracking-wide text-mist">Confidence</legend>
              <div className="flex flex-wrap gap-2">
                {CONFIDENCE.map((confidence) => (
                  <label
                    key={confidence}
                    className={`min-h-11 border px-3 py-2 text-sm ${draft.confidence === confidence ? "border-brass text-brass" : "border-line"}`}
                  >
                    <input
                      className="sr-only"
                      type="radio"
                      name="confidence"
                      checked={draft.confidence === confidence}
                      onChange={() => setDraft({ confidence })}
                    />
                    {confidence}
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="grid gap-2 text-sm">
              Observation
              <textarea
                value={draft.note}
                onChange={(event) => setDraft({ note: event.target.value })}
                rows={4}
                className="border border-line bg-ink px-3 py-2 text-sm text-bone"
              />
            </label>
            <fieldset className="grid gap-2">
              <legend className="font-mono text-xs uppercase tracking-wide text-mist">Packets relied on, at T+{view}</legend>
              {packets.map((packet) => (
                <label key={packet.id} className="flex min-h-11 items-center gap-2 text-sm">
                  <input type="checkbox" checked={draft.reliedOn.includes(packet.id)} onChange={() => toggleRelied(packet.id)} />
                  <span className="font-mono text-xs text-mist">{packet.id}</span>
                  {packet.title}
                </label>
              ))}
            </fieldset>
            <div className="flex flex-wrap gap-2">
              <button type="submit" className="min-h-11 border border-line px-4 text-sm">
                Append observation
              </button>
              <button type="button" className="min-h-11 bg-brass px-4 text-sm font-medium text-ink" onClick={() => record(true)}>
                File final call
              </button>
            </div>
          </form>
        )}
      </Panel>

      <Panel kicker="Record" title="Observations for this case">
        {history.length === 0 ? <Note>Nothing recorded.</Note> : null}
        <ol className="grid gap-3">
          {history.map((item) => (
            <li key={item.id} className="border border-line px-3 py-3 text-sm">
              <p className="font-mono text-xs text-mist">
                {item.id} · T+{item.checkpoint} · {item.final ? "final" : "working"} · {item.call} · {item.confidence}
              </p>
              <p className="mt-2 leading-relaxed">{item.note || "No note."}</p>
              <p className="mt-2 font-mono text-xs text-mist">{item.reliedOn.join(", ") || "No packet cited."}</p>
            </li>
          ))}
        </ol>
      </Panel>
    </div>
  );
}
