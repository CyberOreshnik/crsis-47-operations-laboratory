import type { ReactNode } from "react";

export function Panel({
  kicker,
  title,
  aside,
  children,
}: {
  kicker?: string;
  title?: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="border border-line bg-panel">
      {title || kicker ? (
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-4 py-3">
          <div className="min-w-0">
            {kicker ? <p className="font-mono text-xs uppercase tracking-widest text-mist">{kicker}</p> : null}
            {title ? <h2 className="mt-1 text-base font-medium text-balance text-bone">{title}</h2> : null}
          </div>
          {aside}
        </header>
      ) : null}
      <div className="px-4 py-4">{children}</div>
    </section>
  );
}

export function Prose({ children }: { children: ReactNode }) {
  return <p className="text-sm leading-relaxed text-pretty text-bone">{children}</p>;
}

export function Note({ children }: { children: ReactNode }) {
  return <p className="mt-3 text-sm leading-relaxed text-pretty text-mist">{children}</p>;
}
