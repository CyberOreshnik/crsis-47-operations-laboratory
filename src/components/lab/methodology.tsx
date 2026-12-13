import { useState } from "react";
import { scenarios } from "@/lab/corpus";
import { ILLUSTRATIONS, illustrate } from "@/lab/score";
import { useLab } from "@/lab/store";
import { LAST_CHECKPOINT, PROPOSED_THRESHOLD, THRESHOLD_STATUS } from "@/lab/types";
import { Note, Panel, Prose } from "./widgets";

const STEPS = [
  {
    id: "set",
    name: "Fixed set",
    text: "Six synthetic cases, three sealed malicious and three sealed benign. The balance is part of the design. Which case is which is not. The set is not a sample of a real queue.",
  },
  {
    id: "clock",
    name: "Progressive disclosure",
    text: `The case file shows a packet only when the clock is at or past its hour. The window is T+0 through T+${LAST_CHECKPOINT}. An empty hour is a real checkpoint. Stepping backward hides later packets from the case file. It does not reseal them.`,
  },
  {
    id: "record",
    name: "Append-only record",
    text: "Observations accumulate. A later note does not erase an earlier one. Confidence and the packets cited are recorded. Neither one enters the score.",
  },
  {
    id: "call",
    name: "One final call",
    text: "The scored act is the single filed call: malicious, benign, or insufficient. Working calls are not scored. Insufficient does not match either sealed label, so it is not correct.",
  },
  {
    id: "deviations",
    name: "Process, not penalty",
    text: "Jumping the clock, or skipping an evidence hour, is stored on the case. The protocol does not subtract for either one. Opening a seal before a final call does count: that case is not correct.",
  },
  {
    id: "score",
    name: "Independent comparison",
    text: "Verification compares the filed call with the sealed label. The note is not an input. The set score is matching calls divided by six. Unfiled cases and broken blinds stay in the denominator and count as not correct.",
  },
  {
    id: "line",
    name: "Proposed line",
    text: `The comparison is ${PROPOSED_THRESHOLD * 100}% of the six cases, tested as an integer relation: correct × 5 ≥ 6 × 4. Five meets it. Four does not. ${THRESHOLD_STATUS}`,
  },
];

function percent(correct: number, denominator: number) {
  if (denominator <= 0) return "no cases left";
  return `${correct} / ${denominator} = ${Math.round((correct / denominator) * 1000) / 10}%`;
}

export function Methodology() {
  const [step, setStep] = useState(STEPS[0].id);
  const [picture, setPicture] = useState(ILLUSTRATIONS[2].id);
  const observations = useLab((s) => s.observations);
  const contaminated = useLab((s) => s.contaminated);
  const progress = useLab((s) => s.progress);
  const current = STEPS.find((item) => item.id === step) ?? STEPS[0];
  const chosen = ILLUSTRATIONS.find((item) => item.id === picture) ?? ILLUSTRATIONS[0];
  const pictureResult = illustrate(chosen.row);
  const filed = scenarios.filter((scenario) => observations.some((item) => item.scenarioId === scenario.id && item.final)).length;
  const jumped = scenarios.filter((scenario) => progress[scenario.id]?.jumped).length;
  const notes = observations.length;

  return (
    <div className="grid gap-4">
      <Panel kicker="CRSIS-47-P1" title="The method this floor actually runs">
        <Prose>
          The working question is whether a final call, made under progressive disclosure, matches the sealed label often
          enough to meet the proposed line on this fixed set. The laboratory does not answer that question by itself.
          A session does, and only for these six cases.
        </Prose>
        <Note>This page does not open seals and does not say whether a filed call matched.</Note>
      </Panel>

      <div className="grid gap-3 lg:grid-cols-[16rem_1fr]">
        <div className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
          {STEPS.map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setStep(item.id)}
              className={`min-h-11 shrink-0 border px-3 text-left text-sm lg:w-full ${item.id === step ? "border-brass text-brass" : "border-line"}`}
            >
              {index + 1}. {item.name}
            </button>
          ))}
        </div>
        <Panel kicker="Rule" title={current.name}>
          <Prose>{current.text}</Prose>
        </Panel>
      </div>

      <Panel kicker="Denominator" title="What the protocol refuses to drop">
        <Prose>
          Each picture sums to six. Only the first fraction is CRSIS-47-P1. Dropping unfiled cases, broken blinds, or
          insufficient calls makes the line easier to meet. That is why they stay in.
        </Prose>
        <div className="mt-3 flex flex-wrap gap-2">
          {ILLUSTRATIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setPicture(item.id)}
              className={`min-h-11 border px-3 text-sm ${item.id === picture ? "border-brass bg-brass text-ink" : "border-line"}`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <dl className="mt-4 grid gap-2">
          <RuleRow name="Protocol" detail={percent(pictureResult.protocol.correct, pictureResult.protocol.denominator)} meets={pictureResult.protocol.meets} primary />
          <RuleRow name="If unfiled cases were removed" detail={percent(pictureResult.dropUnfiled.correct, pictureResult.dropUnfiled.denominator)} meets={pictureResult.dropUnfiled.meets} />
          <RuleRow name="If a broken blind were removed" detail={percent(pictureResult.dropContaminated.correct, pictureResult.dropContaminated.denominator)} meets={pictureResult.dropContaminated.meets} />
          <RuleRow name="If insufficient calls were removed" detail={percent(pictureResult.dropInsufficient.correct, pictureResult.dropInsufficient.denominator)} meets={pictureResult.dropInsufficient.meets} />
        </dl>
      </Panel>

      <Panel kicker="This session" title="Process counts, not the score">
        <ul className="grid gap-2 text-sm sm:grid-cols-2">
          <li>Final calls filed: {filed} of {scenarios.length}</li>
          <li>Observations appended: {notes}</li>
          <li>Cases whose clock was jumped: {jumped}</li>
          <li>Blinds opened early: {contaminated.length}</li>
        </ul>
        <Note>Match or mismatch is shown only in Verification, after a seal is opened, and then in Analysis for those cases.</Note>
      </Panel>
    </div>
  );
}

function RuleRow({ name, detail, meets, primary = false }: { name: string; detail: string; meets: boolean | null; primary?: boolean }) {
  const verdict = meets === null ? "undefined" : meets ? "meets the proposed line" : "does not meet it";
  return (
    <div className={`grid gap-1 border-b border-line py-2 sm:grid-cols-[16rem_1fr] ${primary ? "text-bone" : "text-mist"}`}>
      <dt className="text-sm">{name}</dt>
      <dd className="font-mono text-xs">
        {detail}. {verdict}.{primary ? " This is the protocol." : " Not the protocol."}
      </dd>
    </div>
  );
}
