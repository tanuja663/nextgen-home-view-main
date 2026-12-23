import { useEffect, useMemo, useState } from "react";
import type { HousePlan } from "@/lib/planner/types";
import { Input } from "@/components/ui/input";

type MaterialKey = "cement" | "steel" | "sand" | "aggregate" | "bricks" | "flooring" | "bathroomFlooring" | "bathroomTiles" | "paint";
type Material = { key: MaterialKey; name: string; amount: number; unit: string };
type Prices = Partial<Record<MaterialKey, number>>;
const STORE_KEY = "planforge-material-prices-v2";
const money = (value: number) => `₹${new Intl.NumberFormat("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)}`;
const number = (value: number, digits = 2) => new Intl.NumberFormat("en-IN", { maximumFractionDigits: digits }).format(value);

export function MaterialDemand({ plan }: { plan: HousePlan }) {
  const [prices, setPrices] = useState<Prices>({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORE_KEY);
      if (saved) setPrices(JSON.parse(saved) as Prices);
    } catch { /* Start with blank prices when saved data is unavailable. */ }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(STORE_KEY, JSON.stringify(prices));
  }, [prices, ready]);

  const rooms = plan.rooms.filter((room) => room.type !== "parking");
  const area = rooms.reduce((sum, room) => sum + room.width * room.depth, 0);
  const areaByType = rooms.reduce<Partial<Record<(typeof rooms)[number]["type"], number>>>((totals, room) => {
    totals[room.type] = (totals[room.type] ?? 0) + room.width * room.depth;
    return totals;
  }, {});
  // Use the generated room geometry to estimate partition and exterior wall surfaces.
  // Shared room edges appear twice in the room perimeters, so count half as partitions.
  const roomPerimeter = rooms.reduce((sum, room) => sum + 2 * (room.width + room.depth), 0);
  const exteriorPerimeter = rooms.length ? 2 * (plan.footprint.width + plan.footprint.depth) * plan.config.floors : 0;
  const partitionLength = Math.max(0, (roomPerimeter - exteriorPerimeter) / 2);
  const wallArea = (exteriorPerimeter + partitionLength) * plan.floorHeight;
  const bathroomArea = areaByType.bathroom ?? 0;
  const bathroomWallTileArea = rooms.filter((room) => room.type === "bathroom")
    .reduce((sum, room) => sum + 2 * (room.width + room.depth) * Math.min(plan.floorHeight * 0.7, 7), 0);
  const materials: Material[] = [
    { key: "cement", name: "Cement", amount: area * 0.4, unit: "bags (50 kg)" },
    { key: "steel", name: "Reinforcement steel", amount: area * 4, unit: "kg" },
    { key: "sand", name: "Sand", amount: area * 0.045, unit: "m³" },
    { key: "aggregate", name: "Coarse aggregate", amount: area * 0.03, unit: "m³" },
    { key: "bricks", name: "Bricks / blocks", amount: wallArea * 8, unit: "pieces (estimated)" },
    { key: "flooring", name: "General floor finish", amount: Math.max(0, area - bathroomArea) * 1.1, unit: "sq.ft (incl. 10% waste)" },
    { key: "bathroomFlooring", name: "Bathroom floor tiles", amount: bathroomArea * 1.1, unit: "sq.ft (incl. 10% waste)" },
    { key: "bathroomTiles", name: "Bathroom wall tiles", amount: bathroomWallTileArea * 1.1, unit: "sq.ft (incl. 10% waste)" },
    { key: "paint", name: "Interior / exterior paint coverage", amount: Math.max(0, wallArea - bathroomWallTileArea) * 2, unit: "sq.ft of coverage (2 coats)" },
  ];
  const total = materials.reduce((sum, material) => sum + material.amount * (Number(prices[material.key]) || 0), 0);

  return <section className="space-y-5 rounded-2xl border border-border bg-card p-5 shadow-sm" aria-labelledby="material-demand-title">
    <div>
      <h2 id="material-demand-title" className="text-lg font-semibold">4. Materials &amp; estimated cost</h2>
      <p className="text-sm text-muted-foreground">Quantities use the generated plan’s floor areas, room types and wall geometry. Update your requirements and generate the 2D plan to refresh this estimate. Enter your local price for each material to calculate the total in rupees.</p>
    </div>
    <div className="rounded-xl border border-border p-4">
      <h3 className="font-medium">House design</h3>
      <p className="mt-1 text-sm text-muted-foreground">Built-up area: <b className="text-foreground">{number(area)} sq.ft</b> · Floors: <b className="text-foreground">{plan.config.floors}</b></p>
    </div>
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full min-w-[620px] text-left text-sm">
        <thead className="bg-muted/40 text-xs text-muted-foreground"><tr><th className="p-3">Material</th><th className="p-3">Required quantity</th><th className="p-3">Your price per unit (₹)</th><th className="p-3">Material cost (₹)</th></tr></thead>
        <tbody className="divide-y divide-border">{materials.map((material) => {
          const price = Number(prices[material.key]) || 0;
          return <tr key={material.key}>
            <td className="p-3 font-medium">{material.name}</td>
            <td className="p-3">{number(material.amount)} {material.unit}</td>
            <td className="p-3"><label className="sr-only" htmlFor={`price-${material.key}`}>{material.name} price per unit in rupees</label><Input id={`price-${material.key}`} className="max-w-40" type="number" min="0" step="any" value={prices[material.key] ?? ""} placeholder="Enter price" onChange={(event) => setPrices((current) => ({ ...current, [material.key]: event.target.value === "" ? undefined : Number(event.target.value) }))} /></td>
            <td className="p-3 font-medium">{price ? money(material.amount * price) : "—"}</td>
          </tr>;
        })}</tbody>
      </table>
    </div>
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-primary/5 p-4">
      <span className="font-semibold">Estimated total material cost</span>
      <span className="text-2xl font-bold">{money(total)}</span>
    </div>
    <p className="text-xs text-muted-foreground">Quantities are concept-level estimates based on built-up area. Enter prices in rupees per displayed unit. Confirm final quantities and rates with your engineer and local suppliers.</p>
  </section>;
}
