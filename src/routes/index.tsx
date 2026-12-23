import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Box, Shuffle } from "lucide-react";
import { PlannerForm } from "@/components/PlannerForm";
import { FloorPlan2D } from "@/components/FloorPlan2D";
import { HouseViewer3D } from "@/components/HouseViewer3D";
import { generatePlan } from "@/lib/planner/generatePlan";
import { defaultConfig, type HousePlan } from "@/lib/planner/types";
import { Button } from "@/components/ui/button";
import { MaterialDemand } from "@/components/MaterialDemand";
import { ConstructionTimeline } from "@/components/ConstructionTimeline";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AI Home Planner — Furnished 3D Home Visualisation" },
        {
          name: "description",
        content:
          "Design a house plan and see it as a realistic furnished 3D home: bedrooms, kitchen, bathrooms, balcony, staircase, parking and garden.",
      },
      { property: "og:title", content: "AI Home Planner — Furnished 3D Home Visualisation" },
      {
        property: "og:description",
        content: "Turn a floor plan into a realistic furnished 3D house you can orbit, cut away and light day or night.",
      },
    ],
  }),
  component: Planner,
});

function Planner() {
  const [config, setConfig] = useState(defaultConfig);
  const [variant, setVariant] = useState(0);
  const [planFloor, setPlanFloor] = useState(0);
  const [plan, setPlan] = useState<HousePlan | null>(null);
  const [show3D, setShow3D] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [floorVariants, setFloorVariants] = useState<number[]>([]);

  const build2D = (v: number) => {
    setVariant(v);
    setFloorVariants([]);
    setPlan(generatePlan(config, v));
    setShow3D(false);
    setDirty(false);
    setPlanFloor(0);
  };

  const rebuildFloor = (f: number) => {
    if (!plan) return;
    const next = [...floorVariants];
    next[f] = (next[f] ?? 0) + 1;
    setFloorVariants(next);
    setPlan(generatePlan(plan.config, variant, next));
  };

  const area = plan
    ? plan.rooms.filter((r) => r.type !== "parking").reduce((s, r) => s + r.width * r.depth, 0)
    : 0;
  const floors = plan?.config.floors ?? config.floors;

  return (
    <main className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/60">
        <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-3 px-5 py-6">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">AI Home Planner</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight md:text-3xl">
              Plan in 2D, then see it furnished in 3D
            </h1>
          </div>
          {plan ? (
            <p className="text-sm text-muted-foreground">
              {plan.config.plotWidth} × {plan.config.plotDepth} ft plot · {floors} floor
              {floors > 1 ? "s" : ""} · {new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(area)} sq.ft built-up
            </p>
          ) : null}
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-5 py-6 lg:grid-cols-[360px_1fr]">
        <PlannerForm
          config={config}
          onChange={(c) => {
            setConfig(c);
            setDirty(true);
          }}
          onGenerate2D={() => build2D(variant)}
          onReset={() => {
            setConfig(defaultConfig);
            setVariant(0);
            setPlan(null);
            setShow3D(false);
          }}
        />

        <div className="space-y-6">
          <div className="space-y-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold">2. 2D floor plan</h2>
              {plan ? (
                <div className="flex flex-wrap gap-1">
                  {Array.from({ length: floors }).map((_, f) => (
                    <Button key={f} size="sm" variant={planFloor === f ? "default" : "ghost"} onClick={() => setPlanFloor(f)}>
                      {f === 0 ? "Ground" : f === 1 ? "First" : "Second"}
                    </Button>
                  ))}
                </div>
              ) : null}
            </div>
            {plan ? (
              <>
                {dirty ? (
                  <p className="rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">
                    You changed your requirements — press "Generate 2D plan" to update.
                  </p>
                ) : null}
                <div className="mx-auto max-w-xl">
                  <FloorPlan2D plan={plan} floor={Math.min(planFloor, floors - 1)} />
                </div>
                <div className="grid gap-2 sm:grid-cols-3">
                  <Button variant="outline" onClick={() => rebuildFloor(Math.min(planFloor, floors - 1))}>
                    <Shuffle className="mr-2 h-4 w-4" />
                    New layout for {["Ground", "First", "Second"][Math.min(planFloor, floors - 1)]} floor
                  </Button>
                  <Button variant="outline" onClick={() => build2D(variant + 1)}>
                    <Shuffle className="mr-2 h-4 w-4" />
                    Try another layout (all floors)
                  </Button>
                  <Button onClick={() => setShow3D(true)}>
                    <Box className="mr-2 h-4 w-4" />
                    Generate 3D plan
                  </Button>
                </div>
              </>
            ) : (
              <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-border text-sm text-muted-foreground">
                Enter your requirements and press "Generate 2D plan".
              </div>
            )}
          </div>

          {plan && show3D ? (
            <div className="space-y-3">
              <h2 className="text-lg font-semibold">3. 3D house</h2>
              <HouseViewer3D plan={plan} />
            </div>
          ) : null}
          {plan ? <MaterialDemand plan={plan} /> : null}
          {plan ? <ConstructionTimeline plan={plan} /> : null}
        </div>
      </div>
    </main>
  );
}
