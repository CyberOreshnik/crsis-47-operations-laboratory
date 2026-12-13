import { scenarios } from "@/lab/corpus";
import { sessionRecord } from "@/lab/score";
import { RECORDED_CORPUS } from "@/lab/seal-record";
import { useLab } from "@/lab/store";
import { PROPOSED_THRESHOLD, THRESHOLD_STATUS } from "@/lab/types";
import { Note, Panel, Prose } from "./widgets";

export function Analysis() {
  const observations = useLab((s) => s.observations);
  const contaminated = useLab((s) => s.contaminated);
  const progress = useLab((s) => s.progress);
  const report = useLab((s) => s.report);
  const clearSession = useLab((s) => s.clearSession);
  const percent = report ? Math.round(report.setRate * 1000) / 10 : 0;
  const record = JSON.stringify(sessionRecord(observations, contaminated, progress), null, 2);

  return (
    <div className="grid gap-4">
      <Panel kicker="Quantitative" title={report ? `${report.correct} of ${report.setSize} correct on this run` : "Run not filed"}>
        <Prose>
          {report
            ? `Set score ${percent}%. The proposed criterion is ${PROPOSED_THRESHOLD * 100}% of the six cases. This run ${report.meetsProposed ? "meets" : "does not meet"} that proposed criterion.`
            : "Correctness is not on this page until Verification files the run. The server holds the labels until then."}{" "}
          {THRESHOLD_STATUS} The score describes this run on the constructed set. It is not an estimate for any real queue, and it is not a published finding.
        </Prose>
        <div className="relative mt-4 h-10 border border-line bg-ink">
          {report ? <div className="absolute inset-y-0 left-0 bg-brass/50" style={{ width: `${Math.min(100, percent)}%` }} /> : null}
          <div className="absolute inset-y-0 w-px bg-bone" style={{ left: "80%" }} />
        </div>
        <p className="mt-2 font-mono text-xs text-mist">The line is the proposed criterion. The bar appears after the run is filed.</p>
        <ul className="mt-4 grid gap-2">
          {scenarios.map((scenario) => {
            const row = report?.rows.find((item) => item.scenarioId === scenario.id);
            const filed = observations.find((item) => item.scenarioId === scenario.id && item.final);
            return (
              <li key={scenario.id} className="grid gap-1 border-b border-line py-2 text-sm sm:grid-cols-[8rem_1fr]">
                <span className="font-mono text-xs text-mist">{scenario.id}</span>
                <span>
                  {scenario.name}. Filed {filed?.call ?? "nothing"}.{" "}
                  {row?.truth
                    ? `Label ${row.truth}. ${row.correct ? "Correct." : "Not correct."}`
                    : report
                      ? "Counts as not correct. Label withheld."
                      : "Label sealed."}{" "}
                  {row ? `Evidence hours visited ${row.evidenceHoursVisited} of ${row.evidenceHours.length}.` : null}
                  {row?.jumped ? " Clock jumped." : ""}
                  {row?.contaminated ? " Blind broken." : ""}
                </span>
              </li>
            );
          })}
        </ul>
      </Panel>

      <Panel kicker="Qualitative" title="Notes, uncoded">
        <Prose>The laboratory does not assign themes. The notes are the qualitative record.</Prose>
        <ol className="mt-3 grid gap-3">
          {observations.length === 0 ? <Note>No observations yet.</Note> : null}
          {observations.map((item) => (
            <li key={item.id} className="text-sm leading-relaxed">
              <span className="font-mono text-xs text-mist">
                {item.id} · {item.scenarioId} · T+{item.checkpoint} · {item.call}
                {item.final ? " · final" : ""}
              </span>
              <span className="mt-1 block">{item.note || "No note."}</span>
            </li>
          ))}
        </ol>
      </Panel>

      <Panel kicker="Reproducibility" title={report?.corpusId ?? "CRSIS-47-P1-CORPUS-1"}>
        <Prose>
          Protocol {report?.protocol ?? "CRSIS-47-P1"}. Corpus digest {report?.corpusDigest ?? RECORDED_CORPUS}. The same
          observations scored again produce the same set score. Clearing the session returns every clock to T+0 and
          discards the record in this browser.
        </Prose>
        <pre className="mt-3 max-h-64 overflow-auto whitespace-pre-wrap break-all border border-line bg-ink p-3 font-mono text-xs text-mist">
          {record}
        </pre>
        <button type="button" className="mt-3 min-h-11 border border-line px-4 text-sm" onClick={clearSession}>
          Clear this session
        </button>
      </Panel>
    </div>
  );
}
