import type {} from "@react-three/fiber";
import type { Room } from "@/lib/planner/types";
import {
  Armchair,
  Bed,
  BedsideTable,
  CoffeeTable,
  Desk,
  DiningTable,
  KitchenCounter,
  KitchenIsland,
  Lamp,
  OutdoorSet,
  PendantLight,
  Plant,
  PoojaShrine,
  Railing,
  Refrigerator,
  Rug,
  Shower,
  SideTable,
  Sink,
  Sofa,
  Staircase,
  Stove,
  TVUnit,
  Toilet,
  WallArt,
  Wardrobe,
  WashBasin,
} from "./furniture";

/** Everything is authored in room-local space: origin at room centre, y = floor level. */
export interface RoomProps {
  room: Room;
  night: boolean;
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export function Bedroom3D({ room }: RoomProps) {
  const w = room.width;
  const d = room.depth;
  const size = w > 13 ? "king" : w > 9 ? "queen" : "single";
  return (
    <group>
      <Rug w={clamp(w * 0.6, 4, 11)} d={clamp(d * 0.45, 3, 8)} position={[0, 0.03, d * 0.1]} />
      <Bed size={size} position={[0, 0, -d / 2 + 4.2]} />
      <BedsideTable position={[-(size === "king" ? 4 : 3.4), 0, -d / 2 + 1.8]} />
      <BedsideTable position={[size === "king" ? 4 : 3.4, 0, -d / 2 + 1.8]} />
      <Wardrobe width={clamp(w * 0.4, 3.5, 7)} position={[w / 2 - 1.3, 0, d * 0.12]} rotationY={-Math.PI / 2} />
      <WallArt w={clamp(w * 0.3, 2, 4)} h={2.2} position={[0, 6.2, -d / 2 + 0.4]} />
      <Plant position={[-w / 2 + 1.6, 0, d / 2 - 2]} scale={0.9} />
      {d > 12 && <Desk position={[-w / 2 + 3.4, 0, d / 2 - 3]} rotationY={Math.PI / 2} />}
    </group>
  );
}

export function LivingRoom3D({ room }: RoomProps) {
  const w = room.width;
  const d = room.depth;
  return (
    <group>
      <Rug w={clamp(w * 0.65, 5, 14)} d={clamp(d * 0.5, 4, 10)} />
      <Sofa len={clamp(w * 0.55, 5, 9)} position={[0, 0, d / 2 - 3]} rotationY={Math.PI} />
      <Armchair position={[-w / 2 + 3, 0, 0]} rotationY={Math.PI / 2} />
      {w > 14 && <Armchair position={[w / 2 - 3, 0, 0]} rotationY={-Math.PI / 2} />}
      <CoffeeTable position={[0, 0, d * 0.08]} />
      <TVUnit position={[0, 0, -d / 2 + 1.4]} />
      <SideTable position={[-w * 0.3, 0, d / 2 - 4.5]} />
      <Plant position={[w / 2 - 2, 0, -d / 2 + 3]} />
      <Plant position={[-w / 2 + 2, 0, d / 2 - 2]} scale={0.8} />
      <WallArt w={clamp(w * 0.28, 2.4, 5)} h={2.6} position={[w / 2 - 0.4, 6, 0]} rotationY={-Math.PI / 2} />
      <PendantLight position={[0, 7.4, d * 0.1]} count={1} />
    </group>
  );
}

export function DiningRoom3D({ room }: RoomProps) {
  const seats = room.width * room.depth > 150 ? 8 : room.width * room.depth > 100 ? 6 : 4;
  return (
    <group>
      <Rug w={clamp(room.width * 0.7, 5, 12)} d={clamp(room.depth * 0.6, 4, 9)} color="cool" />
      <DiningTable seats={seats} rotationY={room.depth > room.width ? Math.PI / 2 : 0} />
      <Plant position={[room.width / 2 - 1.8, 0, room.depth / 2 - 1.8]} scale={0.85} />
      <WallArt position={[0, 6, -room.depth / 2 + 0.4]} />
    </group>
  );
}

export function Kitchen3D({ room }: RoomProps) {
  const w = room.width;
  const d = room.depth;
  const runLen = clamp(d - 3, 4, 16);
  return (
    <group>
      <KitchenCounter len={runLen} position={[-w / 2 + 1.4, 0, 0]} rotationY={Math.PI / 2} />
      <Sink position={[-w / 2 + 1.4, 0, -d * 0.15]} rotationY={Math.PI / 2} />
      <Stove position={[-w / 2 + 1.4, 0, d * 0.2]} rotationY={Math.PI / 2} />
      <KitchenCounter len={clamp(w - 5, 3, 12)} upper={false} position={[1, 0, -d / 2 + 1.4]} />
      <Refrigerator position={[w / 2 - 2, 0, -d / 2 + 2]} />
      {w > 12 && d > 12 && <KitchenIsland len={clamp(w * 0.45, 4, 8)} position={[w * 0.1, 0, d * 0.15]} />}
      <PendantLight position={[0, 7.4, 0]} count={2} />
    </group>
  );
}

export function Bathroom3D({ room }: RoomProps) {
  const w = room.width;
  const d = room.depth;
  return (
    <group>
      <Toilet position={[-w / 2 + 1.6, 0, d / 2 - 2]} rotationY={Math.PI / 2} />
      <WashBasin position={[0, 0, -d / 2 + 1.2]} />
      <Shower w={clamp(w * 0.4, 2.6, 4.5)} d={clamp(d * 0.35, 2.6, 4.5)} position={[w / 2 - clamp(w * 0.2, 1.4, 2.4), 0, d / 2 - clamp(d * 0.18, 1.4, 2.4)]} />
      <Plant position={[w / 2 - 1.2, 0, -d / 2 + 1.2]} scale={0.5} />
    </group>
  );
}

export function StudyRoom3D({ room }: RoomProps) {
  return (
    <group>
      <Rug w={clamp(room.width * 0.6, 4, 9)} d={clamp(room.depth * 0.5, 3, 7)} color="cool" />
      <Desk position={[0, 0, -room.depth / 2 + 2.4]} />
      <Wardrobe width={clamp(room.width * 0.35, 3, 5)} position={[room.width / 2 - 1.3, 0, 0]} rotationY={-Math.PI / 2} />
      <Plant position={[-room.width / 2 + 1.6, 0, room.depth / 2 - 2]} scale={0.8} />
      <WallArt position={[0, 6, -room.depth / 2 + 0.4]} />
    </group>
  );
}

export function PoojaRoom3D({ room }: RoomProps) {
  return (
    <group>
      <PoojaShrine position={[0, 0, -room.depth / 2 + 1.6]} />
      <Rug w={clamp(room.width * 0.6, 2.5, 5)} d={clamp(room.depth * 0.4, 2, 4)} position={[0, 0.03, room.depth * 0.15]} />
      <Lamp position={[room.width / 2 - 1.2, 0, room.depth / 2 - 1.2]} scale={0.8} />
    </group>
  );
}

export function Balcony3D({ room }: RoomProps) {
  return (
    <group>
      <OutdoorSet position={[0, 0, 0]} />
      <Plant position={[-room.width / 2 + 1.4, 0, -room.depth / 2 + 1.4]} scale={0.9} />
      <Plant position={[room.width / 2 - 1.4, 0, room.depth / 2 - 1.4]} scale={0.7} />
      <Railing len={room.width - 0.6} position={[0, 0, room.depth / 2 - 0.3]} />
    </group>
  );
}

export function Staircase3D({ room, floorHeight }: RoomProps & { floorHeight: number }) {
  return (
    <group>
      <Staircase height={floorHeight} width={clamp(room.width * 0.55, 3.2, 5)} position={[0, 0, 0]} />
      <Plant position={[room.width / 2 - 1.4, 0, -room.depth / 2 + 1.6]} scale={0.7} />
    </group>
  );
}
