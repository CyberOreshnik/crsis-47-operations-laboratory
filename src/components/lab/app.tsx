import { scenarios } from "@/lab/corpus";
import { useLab } from "@/lab/store";
import { LAST_CHECKPOINT, PROTOCOL } from "@/lab/types";
import type { RoomId } from "@/lab/types";
import { Analysis } from "./analysis";
import { CaseFile } from "./casefile";
import { Desk } from "./desk";
import { Floor } from "./floor";
import { Locker } from "./locker";
import { Methodology } from "./methodology";
import { Tests } from "./tests";
import { Verify } from "./verify";
import { Watch } from "./watch";

const NAV: { id: RoomId; label: string }[] = [
  { id: "floor", label: "Floor" },
  { id: "method", label: "Method" },
  { id: "watch", label: "Watch" },
  { id: "case", label: "Case file" },
  { id: "desk", label: "Desk" },
  { id: "locker", label: "Locker" },
  { id: "tests", label: "Tests" },
  { id: "verify", label: "Verify" },
  { id: "analysis", label: "Analysis" },
];

export function LabApp() {
  const room = useLab((s) => s.room);
  const setRoom = useLab((s) => s.setRoom);
  const scenarioId = useLab((s) => s.scenarioId);
  const view = useLab((s) => s.progress[scenarioId]?.view ?? 0);
  const scenario = scenarios.find((item) => item.id === scenarioId) ?? scenarios[0];

  return (
    <div className="flex h-dvh flex-col bg-ink text-bone">
      <header className="border-b border-line bg-panel">
        <div className="h-0.5 bg-brass" />
        <div className="flex flex-wrap items-end justify-between gap-3 px-4 py-3">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-brass">{PROTOCOL}</p>
            <h1 className="text-xl font-medium tracking-tight">CRSIS-47 Operations Laboratory</h1>
            <p className="text-sm text-mist">Instrument for the empirical run.</p>
          </div>
          <div className="text-left sm:text-right">
            <p className="font-mono text-xs uppercase tracking-widest text-mist">
              {scenario.id} · T+{view} of T+{LAST_CHECKPOINT}
            </p>
            <p className="text-sm">{scenario.name}</p>
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-2 pb-2" aria-label="Laboratory rooms">
          {NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-current={item.id === room ? "page" : undefined}
              onClick={() => setRoom(item.id)}
              className={`min-h-11 shrink-0 px-3 text-sm ${item.id === room ? "bg-brass text-ink" : "text-mist"}`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </header>
      <main className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-5xl px-4 py-5">
          {room === "floor" ? <Floor /> : null}
          {room === "method" ? <Methodology /> : null}
          {room === "watch" ? <Watch /> : null}
          {room === "case" ? <CaseFile /> : null}
          {room === "desk" ? <Desk /> : null}
          {room === "locker" ? <Locker /> : null}
          {room === "tests" ? <Tests /> : null}
          {room === "verify" ? <Verify /> : null}
          {room === "analysis" ? <Analysis /> : null}
        </div>
      </main>
    </div>
  );
}
