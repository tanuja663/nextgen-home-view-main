import type { HousePlan } from "@/lib/planner/types";

type Phase = { name: string; duration: (floors: number) => [number, number]; detail: string };

const phases: Phase[] = [
  { name: "Design and approvals", duration: () => [3, 6], detail: "Finalize drawings, engineering, permits and contractor selection." },
  { name: "Site preparation and foundation", duration: () => [3, 5], detail: "Survey, excavation, groundwork and foundation curing." },
  { name: "Structure and walls", duration: (floors) => [floors * 3, floors * 4], detail: "Build the frame, slabs, stairs and masonry. Allow time for concrete curing." },
  { name: "Roofing and waterproofing", duration: () => [2, 3], detail: "Complete roof, terrace waterproofing and rainwater drainage." },
  { name: "Electrical and plumbing", duration: () => [3, 5], detail: "Install concealed services and test before closing walls." },
  { name: "Finishes and fixtures", duration: () => [6, 9], detail: "Plaster, flooring, tiles, paint, doors, windows and fittings." },
  { name: "Inspection and handover", duration: () => [1, 2], detail: "Resolve snags, complete final checks and hand over the home." },
];

export function ConstructionTimeline({ plan }: { plan: HousePlan }) {
  const floors = plan.config.floors;
  const total = phases.reduce<[number, number]>(([min, max], phase) => {
    const [phaseMin, phaseMax] = phase.duration(floors);
    return [min + phaseMin, max + phaseMax];
  }, [0, 0]);

  return (
    <section className="space-y-5 rounded-2xl border border-border bg-card p-5 shadow-sm" aria-labelledby="construction-timeline-title">
      <div>
        <h2 id="construction-timeline-title" className="text-lg font-semibold">5. Construction timeline</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Indicative schedule for a {floors}-floor home: about {total[0]}–{total[1]} weeks from design approvals to handover.
          Actual timing depends on approvals, site conditions, crew size, weather and material availability.
        </p>
      </div>
      <ol className="space-y-0">
        {phases.map((phase, index) => {
          const [min, max] = phase.duration(floors);
          return (
            <li key={phase.name} className="relative flex gap-3 pb-5 last:pb-0">
              {index < phases.length - 1 ? <span aria-hidden="true" className="absolute left-3 top-7 h-[calc(100%-1.25rem)] w-px bg-border" /> : null}
              <span className="relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">{index + 1}</span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap justify-between gap-x-3 gap-y-1">
                  <h3 className="font-medium">{phase.name}</h3>
                  <span className="text-sm font-medium text-muted-foreground">{min}–{max} weeks</span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{phase.detail}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
