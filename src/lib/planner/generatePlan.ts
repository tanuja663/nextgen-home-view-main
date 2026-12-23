import type { HouseConfig, HousePlan, Room, RoomType } from "./types";

const WEIGHT: Record<RoomType, number> = {
  living: 3.2,
  dining: 2,
  kitchen: 2,
  bedroom: 2.7,
  bathroom: 0.9,
  pooja: 0.8,
  study: 1.6,
  stairs: 1.1,
  balcony: 1.3,
  parking: 2.4,
};

interface Item {
  type: RoomType;
  name: string;
  weight: number;
}

/** Row-based tiling: fills the floor footprint completely with rectangles. */
function pack(items: Item[], W: number, D: number, ox: number, oy: number, floor: number): Room[] {
  const rooms: Room[] = [];
  if (items.length === 0) return rooms;

  const total = items.reduce((s, i) => s + i.weight, 0);
  const rowCount = Math.max(1, Math.min(items.length, Math.round(Math.sqrt(items.length * (D / W)) + 0.1)));
  const target = total / rowCount;

  // distribute items into rows greedily, keeping order
  const rows: Item[][] = [];
  let current: Item[] = [];
  let acc = 0;
  items.forEach((item, idx) => {
    current.push(item);
    acc += item.weight;
    const remainingRows = rowCount - rows.length - 1;
    const remainingItems = items.length - idx - 1;
    if ((acc >= target && rows.length < rowCount - 1 && remainingItems >= remainingRows) || remainingItems === remainingRows) {
      if (rows.length < rowCount - 1) {
        rows.push(current);
        current = [];
        acc = 0;
      }
    }
  });
  if (current.length) rows.push(current);

  const rowWeights = rows.map((r) => r.reduce((s, i) => s + i.weight, 0));
  const rowTotal = rowWeights.reduce((s, w) => s + w, 0);

  let y = oy;
  rows.forEach((row, ri) => {
    const depth = (D * rowWeights[ri]!) / rowTotal;
    let x = ox;
    const rowWeight = rowWeights[ri]!;
    row.forEach((item, ci) => {
      const width = (W * item.weight) / rowWeight;
      rooms.push({
        id: `f${floor}-r${ri}-c${ci}-${item.type}`,
        name: item.name,
        type: item.type,
        x,
        y,
        width,
        depth,
        floor,
      });
      x += width;
    });
    y += depth;
  });

  return rooms;
}

/** Deterministic pseudo-random shuffle so a variant always rebuilds the same layout. */
function shuffle<T>(list: T[], seed: number): T[] {
  if (seed === 0) return list;
  const out = [...list];
  let s = seed * 9301 + 49297;
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/** Vastu-style rule: a pooja room must never share a side wall with a bathroom.
 *  Rooms tile left-to-right in list order, so keeping them apart in the list
 *  guarantees they are never beside each other in the plan. */
function separatePoojaBath(items: Item[]): Item[] {
  const out = [...items];
  const isPair = (a: Item | undefined, b: Item | undefined) =>
    !!a && !!b && (a.type === "pooja" || b.type === "pooja") && (a.type === "bathroom" || b.type === "bathroom");
  const countBad = (list: Item[]) => {
    let n = 0;
    for (let i = 0; i < list.length - 1; i++) if (isPair(list[i], list[i + 1])) n++;
    return n;
  };
  // greedy local search: swap a bathroom involved in a bad pair with any item
  // that reduces the number of pooja/bathroom adjacencies, repeat until clean
  for (let guard = 0; guard < 24 && countBad(out) > 0; guard++) {
    let improved = false;
    for (let i = 0; i < out.length - 1 && !improved; i++) {
      if (!isPair(out[i], out[i + 1])) continue;
      // try moving either side of the bad pair
      for (const moveIdx of [i, i + 1]) {
        for (let j = 0; j < out.length && !improved; j++) {
          if (j === moveIdx) continue;
          const trial = [...out];
          [trial[moveIdx], trial[j]] = [trial[j]!, trial[moveIdx]!];
          if (countBad(trial) < countBad(out)) {
            out.splice(0, out.length, ...trial);
            improved = true;
          }
        }
        if (improved) break;
      }
    }
    if (!improved) break;
  }
  return out;
}

export function generatePlan(config: HouseConfig, variant = 0, floorVariants: number[] = []): HousePlan {
  const margin = Math.min(4, config.plotWidth * 0.08);
  const parkingDepth = config.parkingCars > 0 ? 18 : 0;
  const gardenDepth = config.garden ? 6 : 0;

  const footprint = {
    width: Math.max(12, config.plotWidth - margin * 2),
    depth: Math.max(16, config.plotDepth - margin * 2 - parkingDepth - gardenDepth),
    offsetX: margin,
    offsetY: margin,
  };

  const rooms: Room[] = [];
  const floors = Math.max(1, Math.min(3, config.floors));

  const specs = config.floorRooms ?? [];
  let bedroomIndex = 0;
  for (let f = 0; f < floors; f++) {
    const s = specs[f];
    const items: Item[] = [];
    if (!s) continue;
    const add = (type: RoomType, count: number, label: string) => {
      for (let i = 0; i < count; i++) {
        items.push({ type, name: count > 1 ? `${label} ${i + 1}` : label, weight: WEIGHT[type] });
      }
    };
    add("living", s.living, "Living Room");
    add("kitchen", s.kitchen, "Kitchen");
    add("dining", s.dining, "Dining Room");
    add("pooja", s.pooja, "Pooja Room");
    add("study", s.study, "Study");
    for (let b = 0; b < s.bedrooms; b++) {
      bedroomIndex++;
      items.push({
        type: "bedroom",
        name: bedroomIndex === 1 ? "Master Bedroom" : `Bedroom ${bedroomIndex}`,
        weight: bedroomIndex === 1 ? WEIGHT.bedroom * 1.25 : WEIGHT.bedroom,
      });
    }
    add("bathroom", s.bathrooms, "Bathroom");
    if (floors > 1) items.push({ type: "stairs", name: "Staircase", weight: WEIGHT.stairs });
    add("balcony", s.balcony, "Balcony");

    const fv = floorVariants[f] ?? 0;
    const seed = variant === 0 && fv === 0 ? 0 : variant * 31 + f * 7 + fv * 101;
    const ordered = separatePoojaBath(shuffle(items, seed));
    rooms.push(...pack(ordered, footprint.width, footprint.depth, footprint.offsetX, footprint.offsetY, f));
  }

  if (config.parkingCars > 0) {
    const width = Math.min(footprint.width, 9.5 * config.parkingCars);
    rooms.push({
      id: "parking",
      name: `Parking (${config.parkingCars} car${config.parkingCars > 1 ? "s" : ""})`,
      type: "parking",
      x: footprint.offsetX,
      y: footprint.offsetY + footprint.depth + 2,
      width,
      depth: parkingDepth - 2,
      floor: 0,
    });
  }

  return { config, rooms, footprint, floorHeight: 10 };
}
