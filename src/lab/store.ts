import { create } from "zustand";
import { persist } from "zustand/middleware";
import { scenarios } from "./corpus.ts";
import { fileEmpiricalRun } from "./run.ts";
import type { Call, Confidence, Observation, Progress, RoomId, ScoreReport } from "./types.ts";
import { LAST_CHECKPOINT } from "./types.ts";

function freshProgress(): Record<string, Progress> {
  return Object.fromEntries(
    scenarios.map((scenario) => [scenario.id, { view: 0, maxDisclosed: 0, visited: [0], jumped: false }]),
  );
}

interface Draft {
  call: Call;
  confidence: Confidence;
  note: string;
  reliedOn: string[];
}

interface LabState {
  room: RoomId;
  scenarioId: string;
  progress: Record<string, Progress>;
  observations: Observation[];
  revealed: string[];
  contaminated: string[];
  report: ScoreReport | null;
  filing: boolean;
  fileError: string | null;
  sequence: number;
  draft: Draft;
  setRoom: (room: RoomId) => void;
  setScenario: (scenarioId: string) => void;
  setView: (checkpoint: number) => void;
  setDraft: (patch: Partial<Draft>) => void;
  toggleRelied: (packetId: string) => void;
  record: (asFinal: boolean) => void;
  revealFiled: () => void;
  contaminate: () => void;
  fileRun: () => Promise<void>;
  clearSession: () => void;
}

const emptyDraft: Draft = { call: "insufficient", confidence: "moderate", note: "", reliedOn: [] };

export const useLab = create<LabState>()(
  persist(
    (set, get) => ({
      room: "floor",
      scenarioId: scenarios[0].id,
      progress: freshProgress(),
      observations: [],
      revealed: [],
      contaminated: [],
      report: null,
      filing: false,
      fileError: null,
      sequence: 1,
      draft: emptyDraft,
      setRoom: (room) => set({ room }),
      setScenario: (scenarioId) => set({ scenarioId, draft: emptyDraft }),
      setView: (checkpoint) => {
        const clamped = Math.max(0, Math.min(LAST_CHECKPOINT, checkpoint));
        const { scenarioId, progress } = get();
        const current = progress[scenarioId] ?? { view: 0, maxDisclosed: 0, visited: [0], jumped: false };
        const visited = current.visited.includes(clamped) ? current.visited : [...current.visited, clamped].sort((a, b) => a - b);
        set({
          progress: {
            ...progress,
            [scenarioId]: {
              view: clamped,
              maxDisclosed: Math.max(current.maxDisclosed, clamped),
              visited,
              jumped: current.jumped || clamped > current.maxDisclosed + 1,
            },
          },
        });
      },
      setDraft: (patch) => set({ draft: { ...get().draft, ...patch } }),
      toggleRelied: (packetId) => {
        const reliedOn = get().draft.reliedOn.includes(packetId)
          ? get().draft.reliedOn.filter((id) => id !== packetId)
          : [...get().draft.reliedOn, packetId];
        set({ draft: { ...get().draft, reliedOn } });
      },
      record: (asFinal) => {
        const { scenarioId, progress, observations, sequence, draft } = get();
        if (asFinal && observations.some((item) => item.scenarioId === scenarioId && item.final)) return;
        const checkpoint = progress[scenarioId]?.view ?? 0;
        const observation: Observation = {
          id: `OBS-${String(sequence).padStart(3, "0")}`,
          scenarioId,
          checkpoint,
          call: draft.call,
          confidence: draft.confidence,
          note: draft.note.trim(),
          reliedOn: draft.reliedOn,
          final: asFinal,
          recordedAt: new Date().toISOString(),
        };
        set({ observations: [...observations, observation], sequence: sequence + 1, draft: { ...draft, note: "", reliedOn: [] }, report: null });
      },
      revealFiled: () => {
        const filed = new Set(get().observations.filter((item) => item.final).map((item) => item.scenarioId));
        const next = scenarios.map((item) => item.id).filter((id) => filed.has(id) && !get().contaminated.includes(id));
        set({ revealed: [...new Set([...get().revealed, ...next])] });
      },
      contaminate: () => {
        const { scenarioId, contaminated } = get();
        set({
          contaminated: contaminated.includes(scenarioId) ? contaminated : [...contaminated, scenarioId],
          report: null,
        });
      },
      fileRun: async () => {
        const { observations, contaminated, progress } = get();
        set({ filing: true, fileError: null });
        try {
          const report = await fileEmpiricalRun({ data: { observations, contaminated, progress } });
          const revealed = report.rows.filter((row) => row.truth !== null).map((row) => row.scenarioId);
          set({ report, revealed, filing: false });
        } catch {
          set({ filing: false, fileError: "The run could not be scored." });
        }
      },
      clearSession: () =>
        set({
          progress: freshProgress(),
          observations: [],
          revealed: [],
          contaminated: [],
          report: null,
          filing: false,
          fileError: null,
          sequence: 1,
          draft: emptyDraft,
          scenarioId: scenarios[0].id,
          room: "floor",
        }),
    }),
    { name: "crsis-47-p1", version: 2 },
  ),
);
