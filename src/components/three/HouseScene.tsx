import type {} from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";
import type { HousePlan, Room } from "@/lib/planner/types";
import { M, box } from "./materials";
import { B, Car, Curtain, Door, Plant, Tree } from "./furniture";
import {
  Balcony3D,
  Bathroom3D,
  Bedroom3D,
  DiningRoom3D,
  Kitchen3D,
  LivingRoom3D,
  PoojaRoom3D,
  Staircase3D,
  StudyRoom3D,
} from "./rooms";

const WALL_T = 0.5;
const WALL_H = 9.2;
const SLAB = 0.5;

const floorMaterial = (room: Room) => {
  switch (room.type) {
    case "kitchen":
      return M.tile;
    case "bathroom":
      return M.tileCool;
    case "balcony":
    case "parking":
      return M.outdoorTile;
    case "living":
    case "dining":
      return M.tile;
    default:
      return M.woodFloor;
  }
};

interface WallProps {
  wallH: number;
  length: number;
  position: [number, number, number];
  axis: "x" | "z";
  opening?: { width: number; sill: number; height: number } | null;
  material?: THREE.Material;
}

/** A thick wall, optionally with a rectangular opening for a door or window. */
function Wall({ wallH, length, position, axis, opening = null, material = M.wallInner }: WallProps) {
  const [x, y, z] = position;
  const size = (l: number, h: number): [number, number, number] =>
    axis === "x" ? [l, h, WALL_T] : [WALL_T, h, l];
  const along = (offset: number): [number, number, number] =>
    axis === "x" ? [x + offset, 0, z] : [x, 0, z + offset];

  if (!opening || opening.width >= length - 1.2) {
    return <B size={size(length, wallH)} position={[x, y + wallH / 2, z]} material={material} />;
  }

  const side = (length - opening.width) / 2;
  const belowH = opening.sill;
  const aboveH = wallH - opening.sill - opening.height;
  const [lx, , lz] = along(-(opening.width + side) / 2);
  const [rx, , rz] = along((opening.width + side) / 2);

  return (
    <group>
      <B size={size(side, wallH)} position={[lx, y + wallH / 2, lz]} material={material} />
      <B size={size(side, wallH)} position={[rx, y + wallH / 2, rz]} material={material} />
      {belowH > 0.05 && (
        <B size={size(opening.width, belowH)} position={[x, y + belowH / 2, z]} material={material} />
      )}
      {aboveH > 0.05 && (
        <B
          size={size(opening.width, aboveH)}
          position={[x, y + opening.sill + opening.height + aboveH / 2, z]}
          material={material}
        />
      )}
    </group>
  );
}

function WindowUnit({
  width,
  height,
  position,
  axis,
  night,
}: {
  width: number;
  height: number;
  position: [number, number, number];
  axis: "x" | "z";
  night: boolean;
}) {
  const rotY = axis === "x" ? 0 : Math.PI / 2;
  const glass = night ? M.lampWarm : M.glass;
  return (
    <group position={position} rotation-y={rotY}>
      <mesh geometry={box} scale={[width, height, 0.12]} material={glass} />
      {/* frame */}
      <B size={[width + 0.3, 0.28, WALL_T + 0.1]} position={[0, height / 2, 0]} material={M.wallOuter} />
      <B size={[width + 0.3, 0.28, WALL_T + 0.1]} position={[0, -height / 2, 0]} material={M.wallOuter} />
      <B size={[0.28, height, WALL_T + 0.1]} position={[-width / 2, 0, 0]} material={M.wallOuter} />
      <B size={[0.28, height, WALL_T + 0.1]} position={[width / 2, 0, 0]} material={M.wallOuter} />
      <B size={[0.16, height, 0.16]} position={[0, 0, 0]} material={M.metal} />
      <Curtain w={width * 0.95} h={height * 0.98} position={[0, 0, 0.55]} />
    </group>
  );
}

/** Door hung on a hinge inside a wall opening, swung partly open like a real house. */
function DoorLeaf({
  width,
  height,
  axis,
  position,
  open = 0.7,
}: {
  width: number;
  height: number;
  axis: "x" | "z";
  position: [number, number, number];
  /** 0 = closed, 1 = fully open */
  open?: number;
}) {
  return (
    <group position={position} rotation-y={axis === "x" ? 0 : Math.PI / 2}>
      {/* frame */}
      <B size={[0.22, height, WALL_T + 0.16]} position={[-width / 2 - 0.11, height / 2, 0]} material={M.woodDark} />
      <B size={[0.22, height, WALL_T + 0.16]} position={[width / 2 + 0.11, height / 2, 0]} material={M.woodDark} />
      <B size={[width + 0.44, 0.22, WALL_T + 0.16]} position={[0, height + 0.11, 0]} material={M.woodDark} />
      {/* hinged panel */}
      <group position={[-width / 2, 0, 0]} rotation-y={-open * (Math.PI / 2)}>
        <Door width={width} height={height} position={[width / 2, 0, 0]} />
      </group>
    </group>
  );
}

const highlight = new THREE.MeshStandardMaterial({
  color: "#ffd9a5",
  emissive: new THREE.Color("#ff9f43"),
  emissiveIntensity: 0.35,
  roughness: 0.4,
});


interface SceneProps {
  plan: HousePlan;
  night: boolean;
  showRoof: boolean;
  showCeiling: boolean;
  showWalls: boolean;
  visibleFloors: number[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  /** floor index treated as ground level, so a single selected floor drops down to the plot */
  liftBase?: number;
  /** room walk-around view active — hide all door panels so they don't block the camera */
  walkMode?: boolean;
}

function RoomInterior({ room, night, floorHeight }: { room: Room; night: boolean; floorHeight: number }) {
  switch (room.type) {
    case "bedroom":
      return <Bedroom3D room={room} night={night} />;
    case "living":
      return <LivingRoom3D room={room} night={night} />;
    case "dining":
      return <DiningRoom3D room={room} night={night} />;
    case "kitchen":
      return <Kitchen3D room={room} night={night} />;
    case "bathroom":
      return <Bathroom3D room={room} night={night} />;
    case "study":
      return <StudyRoom3D room={room} night={night} />;
    case "pooja":
      return <PoojaRoom3D room={room} night={night} />;
    case "balcony":
      return <Balcony3D room={room} night={night} />;
    case "stairs":
      return <Staircase3D room={room} night={night} floorHeight={floorHeight} />;
    default:
      return null;
  }
}

function RoomShell({
  room,
  plan,
  night,
  showCeiling,
  showWalls,
  selected,
  onSelect,
  wallH,
  liftBase = 0,
  isEntry = false,
  hideDoors = false,
  lit = true,
}: {
  room: Room;
  plan: HousePlan;
  night: boolean;
  showCeiling: boolean;
  showWalls: boolean;
  selected: boolean;
  onSelect: (id: string | null) => void;
  wallH: number;
  liftBase?: number;
  isEntry?: boolean;
  /** walk-around view: door panels hidden so they never block the camera */
  hideDoors?: boolean;
  lit?: boolean;
}) {
  const { config, footprint, floorHeight } = plan;
  const cx = room.x + room.width / 2 - config.plotWidth / 2;
  const cz = room.y + room.depth / 2 - config.plotDepth / 2;
  const baseY = (room.floor - liftBase) * floorHeight;
  const isOpen = room.type === "balcony" || room.type === "parking";

  const eps = 0.4;
  const onEdge = {
    north: Math.abs(room.y - footprint.offsetY) < eps,
    south: Math.abs(room.y + room.depth - (footprint.offsetY + footprint.depth)) < eps,
    west: Math.abs(room.x - footprint.offsetX) < eps,
    east: Math.abs(room.x + room.width - (footprint.offsetX + footprint.width)) < eps,
  };

  const walls: React.ReactNode[] = [];
  if (!isOpen && showWalls) {
    const edges: Array<{
      key: keyof typeof onEdge;
      axis: "x" | "z";
      length: number;
      pos: [number, number, number];
    }> = [
      { key: "north", axis: "x", length: room.width, pos: [cx, baseY, cz - room.depth / 2] },
      { key: "south", axis: "x", length: room.width, pos: [cx, baseY, cz + room.depth / 2] },
      { key: "west", axis: "z", length: room.depth, pos: [cx - room.width / 2, baseY, cz] },
      { key: "east", axis: "z", length: room.depth, pos: [cx + room.width / 2, baseY, cz] },
    ];

    const doorH = Math.min(7, wallH - 1.2);

    edges.forEach((edge) => {
      const exterior = onEdge[edge.key];
      const windowW = Math.min(Math.max(edge.length * 0.45, 3), 8);
      const winH = Math.min(4.6, wallH - 3.4);
      const sill = Math.min(2.6, wallH - winH - 0.8);

      // main entrance: front (south) exterior wall of the entry room
      if (exterior && isEntry && edge.key === "south") {
        const doorW = Math.min(4, edge.length * 0.45);
        walls.push(
          <group key={edge.key}>
            <Wall
              wallH={wallH}
              length={edge.length}
              position={edge.pos}
              axis={edge.axis}
              material={M.wallOuter}
              opening={{ width: doorW, sill: 0, height: doorH }}
            />
            {!hideDoors && <DoorLeaf
              width={doorW - 0.2}
              height={doorH - 0.15}
              axis={edge.axis}
              open={0.55}
              position={[edge.pos[0], baseY + 0.25, edge.pos[2]]}
            />}
          </group>,
        );
        return;
      }

      if (exterior) {
        walls.push(
          <group key={edge.key}>
            <Wall
              wallH={wallH}
              length={edge.length}
              position={edge.pos}
              axis={edge.axis}
              material={M.wallOuter}
              opening={{ width: windowW, sill, height: winH }}
            />
            {windowW < edge.length - 1.2 && (
              <WindowUnit
                width={windowW}
                height={winH}
                axis={edge.axis}
                night={night}
                position={[edge.pos[0], baseY + sill + winH / 2, edge.pos[2]]}
              />
            )}
          </group>,
        );
        return;
      }

      // interior wall: every shared wall gets a doorway so rooms actually connect.
      const doorW = Math.min(3.6, Math.max(2.8, edge.length * 0.35));
      const putDoor = edge.length > doorW + 1.6;
      // one door leaf per shared wall (the neighbour builds the same opening)
      const ownsLeaf = edge.key === "north" || edge.key === "west";
      walls.push(
        <group key={edge.key}>
          <Wall
            wallH={wallH}
            length={edge.length}
            position={edge.pos}
            axis={edge.axis}
            opening={putDoor ? { width: doorW, sill: 0, height: doorH } : null}
          />
          {putDoor && ownsLeaf && !hideDoors && room.type !== "living" && (
            <DoorLeaf
              width={doorW - 0.2}
              height={doorH - 0.15}
              axis={edge.axis}
              open={0.75}
              position={[edge.pos[0], baseY + 0.25, edge.pos[2]]}
            />
          )}
        </group>,
      );
    });
  }

  const lightY = baseY + wallH - 1.2;

  return (
    <group>
      {/* floor slab, clickable */}
      <mesh
        geometry={box}
        material={selected ? highlight : floorMaterial(room)}
        position={[cx, baseY - SLAB / 2 + 0.25, cz]}
        scale={[room.width, SLAB, room.depth]}
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          onSelect(selected ? null : room.id);
        }}
      />
      {walls}
      {showCeiling && !isOpen && (
        <B
          size={[room.width, 0.3, room.depth]}
          position={[cx, baseY + wallH, cz]}
          material={M.wallInner}
          castShadow={false}
        />
      )}
      <group position={[cx, baseY + 0.5, cz]}>
        <RoomInterior room={room} night={night} floorHeight={floorHeight} />
      </group>
      {!isOpen && lit && (
        <pointLight
          position={[cx, lightY, cz]}
          intensity={night ? Math.min(60, room.width * room.depth * 0.5) : Math.min(24, room.width * room.depth * 0.2)}
          color={night ? "#ffb765" : "#fff1dc"}
          distance={Math.max(room.width, room.depth) * 2.2}
          decay={2}
        />
      )}
    </group>
  );
}

export function HouseScene({
  plan,
  night,
  showRoof,
  showCeiling,
  showWalls,
  visibleFloors,
  selectedId,
  onSelect,
  liftBase = 0,
  walkMode = false,
}: SceneProps) {
  const { config, footprint, floorHeight } = plan;
  const wallH = showRoof ? WALL_H : 6.9;
  const topY = (config.floors - liftBase) * floorHeight;

  const parking = plan.rooms.find((r) => r.type === "parking");

  const visibleRooms = useMemo(
    () => plan.rooms.filter((r) => r.type !== "parking" && visibleFloors.includes(r.floor)),
    [plan.rooms, visibleFloors],
  );

  /** ground-floor room furthest to the front gets the main entrance door */
  const entryId = useMemo(() => {
    const ground = plan.rooms.filter((r) => r.floor === 0 && r.type !== "parking");
    if (ground.length === 0) return null;
    const front = Math.max(...ground.map((r) => r.y + r.depth));
    const candidates = ground.filter((r) => r.y + r.depth > front - 0.5);
    return (candidates.find((r) => r.type === "living") ?? candidates[0])?.id ?? null;
  }, [plan.rooms]);

  /** cap interior point lights — many dynamic lights are the main frame-rate cost */
  const litIds = useMemo(() => {
    const sorted = [...visibleRooms]
      .filter((r) => r.type !== "balcony")
      .sort((a, b) => b.width * b.depth - a.width * a.depth)
      .slice(0, night ? 8 : 4);
    return new Set(sorted.map((r) => r.id));
  }, [visibleRooms, night]);

  return (
    <group>
      {/* ---- site ---- */}
      <mesh
        rotation-x={-Math.PI / 2}
        position={[0, -0.6, 0]}
        receiveShadow
        material={config.garden ? M.grass : M.paving}
        onClick={() => onSelect(null)}
      >
        <planeGeometry args={[config.plotWidth * 2.4, config.plotDepth * 2.2]} />
      </mesh>
      {/* plot pad */}
      <B
        size={[config.plotWidth, 0.6, config.plotDepth]}
        position={[0, -0.3, 0]}
        material={M.paving}
        castShadow={false}
      />
      {/* driveway */}
      {config.parkingCars > 0 && parking && (
        <>
          <B
            size={[parking.width + 2, 0.2, parking.depth + 6]}
            position={[
              parking.x + parking.width / 2 - config.plotWidth / 2,
              0.05,
              parking.y + parking.depth / 2 - config.plotDepth / 2 + 2,
            ]}
            material={M.paving}
            castShadow={false}
          />
          {Array.from({ length: config.parkingCars }).map((_, i) => (
            <Car
              key={i}
              color={i % 2 === 0 ? "#2c3e50" : "#8c2f2f"}
              position={[
                parking.x + parking.width / 2 - config.plotWidth / 2 + (i - (config.parkingCars - 1) / 2) * 8,
                0.2,
                parking.y + parking.depth / 2 - config.plotDepth / 2,
              ]}
            />
          ))}
        </>
      )}
      {config.garden && (
        <group>
          {[
            [-config.plotWidth / 2 - 5, config.plotDepth / 2 - 6],
            [config.plotWidth / 2 + 5, -config.plotDepth / 2 + 10],
            [config.plotWidth / 2 + 6, config.plotDepth / 2 - 4],
          ].map(([x, z], i) => (
            <Tree key={i} position={[x!, 0, z!]} scale={1 + (i % 2) * 0.25} />
          ))}
          {Array.from({ length: 8 }).map((_, i) => (
            <Plant
              key={i}
              position={[
                -config.plotWidth / 2 + 1.5 + Math.floor(i / 4) * 2.6,
                0.1,
                -config.plotDepth / 2 + 4 + (i % 4) * 3.2,
              ]}
              scale={0.45}
            />
          ))}
        </group>
      )}

      {/* ---- rooms ---- */}
      {visibleRooms.map((room) => (
        <RoomShell
          key={room.id}
          room={room}
          plan={plan}
          night={night}
          showCeiling={showCeiling}
          showWalls={showWalls}
          wallH={wallH}
          liftBase={liftBase}
          isEntry={room.id === entryId}
          lit={litIds.has(room.id)}
          hideDoors={walkMode}
          selected={selectedId === room.id}
          onSelect={onSelect}
        />
      ))}

      {/* ---- roof ---- */}
      {showRoof && (
        <group>
          <B
            size={[footprint.width + 2, 0.8, footprint.depth + 2]}
            position={[
              footprint.offsetX + footprint.width / 2 - config.plotWidth / 2,
              topY + 0.4,
              footprint.offsetY + footprint.depth / 2 - config.plotDepth / 2,
            ]}
            material={M.roof}
          />
          {/* parapet */}
          {[
            [0, -1],
            [0, 1],
          ].map(([, s], i) => (
            <B
              key={`p${i}`}
              size={[footprint.width + 2, 2, 0.5]}
              position={[
                footprint.offsetX + footprint.width / 2 - config.plotWidth / 2,
                topY + 1.8,
                footprint.offsetY + footprint.depth / 2 - config.plotDepth / 2 + (s! * (footprint.depth + 2)) / 2,
              ]}
              material={M.wallOuter}
            />
          ))}
        </group>
      )}
    </group>
  );
}
