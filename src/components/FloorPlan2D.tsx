import type { HousePlan } from "@/lib/planner/types";

const fill: Record<string, string> = {
  bedroom: "oklch(0.88 0.05 60)",
  living: "oklch(0.9 0.04 120)",
  dining: "oklch(0.9 0.05 90)",
  kitchen: "oklch(0.88 0.06 150)",
  bathroom: "oklch(0.9 0.04 220)",
  pooja: "oklch(0.9 0.07 40)",
  study: "oklch(0.9 0.04 280)",
  balcony: "oklch(0.93 0.03 160)",
  parking: "oklch(0.88 0.01 250)",
  stairs: "oklch(0.85 0.02 300)",
};

export function FloorPlan2D({ plan, floor }: { plan: HousePlan; floor: number }) {
  const { plotWidth, plotDepth } = plan.config;
  const rooms = plan.rooms.filter((r) => r.floor === floor);

  return (
    <svg viewBox={`0 0 ${plotWidth} ${plotDepth}`} className="w-full rounded-xl border border-border bg-card">
      <rect x={0} y={0} width={plotWidth} height={plotDepth} fill="oklch(0.96 0.01 90)" />
      {rooms.map((r) => (
        <g key={r.id}>
          <rect
            x={r.x}
            y={r.y}
            width={r.width}
            height={r.depth}
            fill={fill[r.type] ?? "oklch(0.9 0 0)"}
            stroke="oklch(0.35 0.02 60)"
            strokeWidth={0.35}
          />
          <text
            x={r.x + r.width / 2}
            y={r.y + r.depth / 2}
            fontSize={Math.min(1.9, r.width / 6)}
            textAnchor="middle"
            fill="oklch(0.28 0.02 60)"
          >
            {r.name}
          </text>
          <text
            x={r.x + r.width / 2}
            y={r.y + r.depth / 2 + 2}
            fontSize={Math.min(1.5, r.width / 8)}
            textAnchor="middle"
            fill="oklch(0.5 0.02 60)"
          >
            {r.width.toFixed(2)}×{r.depth.toFixed(2)} ft
          </text>
        </g>
      ))}
    </svg>
  );
}
