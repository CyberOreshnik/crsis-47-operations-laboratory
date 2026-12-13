import { scenarios } from "@/lab/corpus";
import { finalObservation } from "@/lab/score";
import { useLab } from "@/lab/store";
import { THRESHOLD_STATUS } from "@/lab/types";
import { Note, Panel, Prose } from "./widgets";

export function Verify() {
  const observations = useLab((s) => s.observations);
  const report = useLab((s) => s.report);
  const filing = useLab((s) => s.filing);
  const fileError = useLab((s) => s.fileError);
  const contaminate = useLab((s) => s.contaminate);
  const fileRun = useLab((s) => s.fileRun);
  const scenarioId = useLab((s) => s.scenarioId);

  return (
    <div className="grid gap-4">
      <Panel kicker="File the run" title="Labels stay on the server until this is filed">
        <Prose>
          Scoring compares each filed call with the sealed label. A case with no filed call is not correct. Opening a
          seal before a final call contaminates that case. Filing returns the label for every filed or contaminated
          case, so file the run at the end. {THRESHOLD_STATUS}
        </Prose>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className="min-h-11 bg-brass px-4 text-sm font-medium text-ink disabled:opacity-50" disabled={filing} onClick={() => void fileRun()}>
            {filing ? "Scoring" : "File and score this run"}
          </button>
          <button type="button" className="min-h-11 border border-line px-4 text-sm" onClick={contaminate}>
            Mark {scenarioId} opened early
          </button>
        </div>
        {fileError ? <p className="mt-3 text-sm text-alert">{fileError}</p> : null}
        <Note>The second control marks the selected case contaminated. It does not show the label.</Note>
      </Panel>
      <ul className="grid gap-2">
        {scenarios.map((scenario) => {
          const row = report?.rows.find((item) => item.scenarioId === scenario.id);
          const filed = finalObservation(observations, scenario.id);
          return (
            <li key={scenario.id} className="border border-line bg-panel px-3 py-3">
              <p className="font-mono text-xs text-mist">
                {scenario.id} · {scenario.name}
              </p>
              <p className="mt-2 text-sm">
                Filed call: {filed ? `${filed.call} at T+${filed.checkpoint}` : "none"}
                {row?.contaminated ? " · blind broken" : ""}
                {row?.jumped ? " · clock jumped" : ""}
              </p>
              {row?.truth ? (
                <p className={`mt-2 font-mono text-xs ${row.correct ? "text-brass" : "text-alert"}`}>
                  Sealed label {row.truth}. {row.correct ? "Call matches." : "Call does not match."} {row.basis}
                </p>
              ) : (
                <p className="mt-2 font-mono text-xs text-mist">{report ? "Label withheld. No filed call." : "Label sealed."}</p>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
