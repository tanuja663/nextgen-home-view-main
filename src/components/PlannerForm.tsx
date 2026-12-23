import { useState } from "react";
import { emptyFloor, type FloorSpec, type HouseConfig } from "@/lib/planner/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { LayoutGrid, Minus, Plus } from "lucide-react";

interface Props {
  config: HouseConfig;
  onChange: (config: HouseConfig) => void;
  onReset: () => void;
  onGenerate2D: () => void;
}

const floorName = (f: number) => (f === 0 ? "Ground" : f === 1 ? "First" : "Second");

const roomFields: { key: keyof FloorSpec; label: string; max: number }[] = [
  { key: "bedrooms", label: "Bedrooms", max: 5 },
  { key: "bathrooms", label: "Bathrooms", max: 4 },
  { key: "living", label: "Living rooms", max: 2 },
  { key: "kitchen", label: "Kitchens", max: 2 },
  { key: "dining", label: "Dining rooms", max: 2 },
  { key: "pooja", label: "Pooja rooms", max: 1 },
  { key: "study", label: "Study rooms", max: 2 },
  { key: "balcony", label: "Balconies", max: 2 },
];

/** keep totals/flags in sync so the rest of the app sees consistent values */
function withFloors(config: HouseConfig, floorRooms: FloorSpec[]): HouseConfig {
  const sum = (k: keyof FloorSpec) => floorRooms.reduce((s, f) => s + f[k], 0);
  return {
    ...config,
    floorRooms,
    bedrooms: sum("bedrooms"),
    bathrooms: sum("bathrooms"),
    living: sum("living") > 0,
    kitchen: sum("kitchen") > 0,
    dining: sum("dining") > 0,
    pooja: sum("pooja") > 0,
    study: sum("study") > 0,
    balcony: sum("balcony") > 0,
  };
}

function Num({
  label,
  value,
  min,
  max,
  step = 1,
  suffix,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
  onChange: (v: number) => void;
}) {
  const clamp = (v: number) => Math.min(max, Math.max(min, v));
  return (
    <div className="space-y-1.5">
      <Label className="text-sm">
        {label}
        {suffix ? <span className="text-muted-foreground"> ({suffix})</span> : null}
      </Label>
      <div className="flex items-center gap-1">
        <Button
          type="button"
          size="icon"
          variant="outline"
          className="h-9 w-9 shrink-0"
          aria-label={`Decrease ${label}`}
          disabled={value <= min}
          onClick={() => onChange(clamp(value - step))}
        >
          <Minus className="h-4 w-4" />
        </Button>
        <Input
          type="number"
          inputMode="numeric"
          className="h-9 text-center"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => {
            const n = Number(e.target.value);
            if (!Number.isNaN(n)) onChange(clamp(n));
          }}
        />
        <Button
          type="button"
          size="icon"
          variant="outline"
          className="h-9 w-9 shrink-0"
          aria-label={`Increase ${label}`}
          disabled={value >= max}
          onClick={() => onChange(clamp(value + step))}
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2">
      <Label className="text-sm">{label}</Label>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

export function PlannerForm({ config, onChange, onReset, onGenerate2D }: Props) {
  const [tab, setTab] = useState(0);
  const set = <K extends keyof HouseConfig>(key: K, value: HouseConfig[K]) => onChange({ ...config, [key]: value });
  const floorRooms = Array.from({ length: config.floors }, (_, i) => config.floorRooms?.[i] ?? { ...emptyFloor });
  const activeTab = Math.min(tab, config.floors - 1);
  const spec = floorRooms[activeTab]!;

  const setFloors = (n: number) => {
    const next = Array.from({ length: n }, (_, i) => config.floorRooms?.[i] ?? { ...emptyFloor, bedrooms: 1, bathrooms: 1 });
    onChange(withFloors({ ...config, floors: n }, next));
  };
  const setRoom = (key: keyof FloorSpec, v: number) => {
    const next = floorRooms.map((f, i) => (i === activeTab ? { ...f, [key]: v } : f));
    onChange(withFloors(config, next));
  };
  const totalRooms = floorRooms.reduce((s, f) => s + Object.values(f).reduce((a, b) => a + b, 0), 0);

  return (
    <div className="space-y-5 rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div>
        <h2 className="text-lg font-semibold">1. Your requirements</h2>
        <p className="text-sm text-muted-foreground">Set the plot, then choose which rooms go on each floor.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Num label="Plot width" value={config.plotWidth} min={20} max={80} suffix="ft" onChange={(v) => set("plotWidth", v)} />
        <Num label="Plot depth" value={config.plotDepth} min={25} max={100} suffix="ft" onChange={(v) => set("plotDepth", v)} />
        <Num label="Floors" value={config.floors} min={1} max={3} onChange={setFloors} />
        <Num label="Parking" value={config.parkingCars} min={0} max={3} suffix="cars" onChange={(v) => set("parkingCars", v)} />
      </div>

      <div className="space-y-3 rounded-xl border border-border p-3">
        <div className="flex flex-wrap gap-1">
          {floorRooms.map((_, f) => (
            <Button key={f} size="sm" variant={activeTab === f ? "default" : "outline"} onClick={() => setTab(f)}>
              {floorName(f)} floor
            </Button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          Rooms on the {floorName(activeTab).toLowerCase()} floor
          {config.floors > 1 ? " (a staircase is added automatically)" : ""}
        </p>
        <div className="grid grid-cols-2 gap-3">
          {roomFields.map((r) => (
            <Num key={r.key} label={r.label} value={spec[r.key]} min={0} max={r.max} onChange={(v) => setRoom(r.key, v)} />
          ))}
        </div>
      </div>

      <Toggle label="Garden" checked={config.garden} onChange={(v) => set("garden", v)} />

      <div className="grid gap-2">
        <Button className="w-full" onClick={onGenerate2D} disabled={totalRooms === 0}>
          <LayoutGrid className="mr-2 h-4 w-4" />
          Generate 2D plan
        </Button>
        <Button variant="secondary" className="w-full" onClick={onReset}>
          Reset to sample plan
        </Button>
      </div>
    </div>
  );
}
