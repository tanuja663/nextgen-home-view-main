import type {} from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { HouseScene } from "./three/HouseScene";
import type { HousePlan } from "@/lib/planner/types";
import { roomLabels } from "@/lib/planner/types";
import { Button } from "@/components/ui/button";

type ViewMode = "interior" | "exterior";
type CamPreset = "iso" | "top" | "room";
type Side = "north" | "east" | "south" | "west";

const floorNames = ["Ground Floor", "First Floor", "Second Floor"];
const sideLabels: Record<Side, string> = { north: "North", east: "East", south: "South", west: "West" };
const sides: Side[] = ["north", "east", "south", "west"];

/** Camera placement for the room walk-around view: stand inside, look at one wall. */
export interface RoomFocus {
  cx: number;
  cz: number;
  y: number;
  width: number;
  depth: number;
}

/** Moves the camera to the isometric, top-down, or single-wall room angle. */
function CameraRig({
  preset,
  distance,
  targetY,
  nonce,
  focus,
  side,
}: {
  preset: CamPreset;
  distance: number;
  targetY: number;
  nonce: number;
  focus: RoomFocus | null;
  side: Side;
}) {
  const camera = useThree((s) => s.camera);
  const invalidate = useThree((s) => s.invalidate);
  const controls = useThree((s) => s.controls) as { target: THREE.Vector3; update: () => void } | null;

  useEffect(() => {
    let target = new THREE.Vector3(0, targetY, 0);

    if (preset === "room" && focus) {
      const eye = focus.y + 5.2;
      const halfW = Math.max(1, focus.width / 2);
      const halfD = Math.max(1, focus.depth / 2);
      // stand in the diagonal corner, aiming across at the chosen wall
      if (side === "north") {
        camera.position.set(focus.cx + halfW * 0.55, eye, focus.cz + halfD - 1.2);
        target = new THREE.Vector3(focus.cx - halfW * 0.3, eye - 1.6, focus.cz - halfD);
      } else if (side === "south") {
        camera.position.set(focus.cx - halfW * 0.55, eye, focus.cz - halfD + 1.2);
        target = new THREE.Vector3(focus.cx + halfW * 0.3, eye - 1.6, focus.cz + halfD);
      } else if (side === "west") {
        camera.position.set(focus.cx + halfW - 1.2, eye, focus.cz - halfD * 0.55);
        target = new THREE.Vector3(focus.cx - halfW, eye - 1.6, focus.cz + halfD * 0.3);
      } else {
        camera.position.set(focus.cx - halfW + 1.2, eye, focus.cz + halfD * 0.55);
        target = new THREE.Vector3(focus.cx + halfW, eye - 1.6, focus.cz - halfD * 0.3);
      }
      const persp = camera as THREE.PerspectiveCamera;
      if (persp.isPerspectiveCamera && persp.fov !== 58) {
        persp.fov = 58;
        persp.updateProjectionMatrix();
      }
    } else {
      const persp = camera as THREE.PerspectiveCamera;
      if (persp.isPerspectiveCamera && persp.fov !== 38) {
        persp.fov = 38;
        persp.updateProjectionMatrix();
      }
      if (preset === "top") {
        camera.position.set(0.01, distance * 1.75, 0.02);
      } else {
        camera.position.set(distance * 0.78, distance * 0.8, distance * 0.95);
      }
    }

    camera.lookAt(target);
    if (controls) {
      controls.target.copy(target);
      controls.update();
    }
    invalidate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preset, side, focus, distance, targetY, nonce, camera, controls, invalidate]);

  return null;
}



export function HouseViewer3D({ plan }: { plan: HousePlan }) {
  const [mode, setMode] = useState<ViewMode>("interior");
  const [night, setNight] = useState(false);
  const [showRoof, setShowRoof] = useState(false);
  const [showCeiling, setShowCeiling] = useState(false);
  const [showWalls, setShowWalls] = useState(true);
  const [floorFilter, setFloorFilter] = useState<number | "all">("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [resetKey, setResetKey] = useState(0);
  const [preset, setPreset] = useState<CamPreset>("iso");
  const [side, setSide] = useState<Side>("north");

  const floors = Array.from({ length: plan.config.floors }, (_, i) => i);
  const visibleFloors = floorFilter === "all" ? floors : [floorFilter];
  const liftBase = floorFilter === "all" ? 0 : floorFilter;

  const selected = plan.rooms.find((r) => r.id === selectedId) ?? null;

  const camDistance = Math.max(plan.config.plotWidth, plan.config.plotDepth) * 1.35;
  const camera = useMemo(
    () => ({
      position: [camDistance * 0.78, camDistance * 0.8, camDistance * 0.95] as [number, number, number],
      fov: 38,
    }),
    [camDistance],
  );

  const targetY =
    plan.floorHeight * (floorFilter === "all" ? Math.max(1, plan.config.floors) / 2 : 0.5);

  /** world-space focus point for the selected room's 4-side view */
  const roomFocus = useMemo<RoomFocus | null>(() => {
    if (!selected) return null;
    const { plotWidth, plotDepth } = plan.config;
    return {
      cx: selected.x + selected.width / 2 - plotWidth / 2,
      cz: selected.y + selected.depth / 2 - plotDepth / 2,
      y: (selected.floor - liftBase) * plan.floorHeight,
      width: selected.width,
      depth: selected.depth,
    };
  }, [selected, plan, liftBase]);

  const selectRoom = (id: string | null) => {
    setSelectedId(id);
    if (preset === "room") setPreset("iso");
  };

  const applyMode = (next: ViewMode) => {
    setMode(next);
    if (next === "exterior") {
      setShowRoof(true);
      setShowCeiling(true);
      setShowWalls(true);
    } else {
      setShowRoof(false);
      setShowCeiling(false);
      setShowWalls(true);
    }
    setPreset("iso");
    setSelectedId(null);
  };

  const skyTop = night ? "#0d1424" : "#bcd8ea";
  const skyBottom = night ? "#1b2233" : "#e7f0f4";

  return (
    <div className="relative h-[68vh] min-h-[420px] w-full overflow-hidden rounded-2xl border border-border bg-muted shadow-xl md:h-[76vh]">
      <Canvas
        shadows
        frameloop="demand"
        dpr={[1, 1.4]}
        camera={camera}
        gl={{ antialias: true, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping }}
        style={{ background: `linear-gradient(180deg, ${skyTop}, ${skyBottom})` }}
      >
        <Suspense fallback={null}>
          <hemisphereLight intensity={night ? 0.18 : 0.6} color={night ? "#2a3a55" : "#dceaf5"} groundColor="#8a7f6a" />
          <ambientLight intensity={night ? 0.12 : 0.34} />
          <directionalLight
            position={[camDistance, camDistance * 1.25, camDistance * 0.55]}
            intensity={night ? 0.35 : 2.4}
            color={night ? "#8fa6d6" : "#fff3e2"}
            castShadow
            shadow-mapSize={[1024, 1024]}
            shadow-camera-left={-camDistance}
            shadow-camera-right={camDistance}
            shadow-camera-top={camDistance}
            shadow-camera-bottom={-camDistance}
            shadow-bias={-0.0008}
          />
          <Environment resolution={128}>
            <Lightformer intensity={night ? 0.3 : 2.2} position={[0, 30, 0]} scale={[40, 40, 1]} />
            <Lightformer
              intensity={night ? 0.2 : 1}
              color="#cfe0f5"
              position={[-30, 8, -6]}
              rotation-y={Math.PI / 2}
              scale={[60, 6, 1]}
            />
          </Environment>

          <HouseScene
            plan={plan}
            night={night}
            showRoof={showRoof}
            showCeiling={showCeiling}
            showWalls={showWalls}
            visibleFloors={visibleFloors}
            liftBase={liftBase}
            walkMode={preset === "room"}
            selectedId={selectedId}
            onSelect={selectRoom}
          />

          <OrbitControls
            makeDefault
            enablePan={preset !== "room"}
            enableZoom
            maxPolarAngle={Math.PI / 2.08}
            minDistance={preset === "room" ? 1 : 12}
            maxDistance={camDistance * 3}
          />
          <CameraRig
            preset={preset}
            distance={camDistance}
            targetY={targetY}
            nonce={resetKey}
            focus={preset === "room" ? roomFocus : null}
            side={side}
          />
        </Suspense>
      </Canvas>

      {/* ---- viewer controls ---- */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-wrap items-start justify-between gap-2 p-3">
        <div className="pointer-events-auto flex flex-wrap gap-1.5 rounded-xl border border-border/60 bg-card/85 p-1.5 backdrop-blur-md">
          <Button size="sm" variant={mode === "interior" ? "default" : "ghost"} onClick={() => applyMode("interior")}>
            Interior
          </Button>
          <Button size="sm" variant={mode === "exterior" ? "default" : "ghost"} onClick={() => applyMode("exterior")}>
            Exterior
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setNight((n) => !n)}>
            {night ? "Night" : "Day"}
          </Button>
          <Button
            size="sm"
            variant={preset === "iso" ? "default" : "ghost"}
            onClick={() => {
              setPreset("iso");
              setResetKey((k) => k + 1);
            }}
          >
            3D view
          </Button>
          <Button
            size="sm"
            variant={preset === "top" ? "default" : "ghost"}
            onClick={() => {
              setPreset("top");
              setResetKey((k) => k + 1);
            }}
          >
            Top view
          </Button>
        </div>

        <div className="pointer-events-auto flex flex-wrap gap-1.5 rounded-xl border border-border/60 bg-card/85 p-1.5 backdrop-blur-md">
          <Button size="sm" variant={showRoof ? "default" : "ghost"} onClick={() => setShowRoof((v) => !v)}>
            Roof
          </Button>
          <Button size="sm" variant={showCeiling ? "default" : "ghost"} onClick={() => setShowCeiling((v) => !v)}>
            Ceiling
          </Button>
          <Button size="sm" variant={showWalls ? "default" : "ghost"} onClick={() => setShowWalls((v) => !v)}>
            Walls
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setPreset("iso");
              setResetKey((k) => k + 1);
            }}
          >
            Reset view
          </Button>
        </div>
      </div>

      {plan.config.floors > 1 && (
        <div className="absolute bottom-3 left-3 flex flex-wrap gap-1.5 rounded-xl border border-border/60 bg-card/85 p-1.5 backdrop-blur-md">
          <Button size="sm" variant={floorFilter === "all" ? "default" : "ghost"} onClick={() => setFloorFilter("all")}>
            All floors
          </Button>
          {floors.map((f) => (
            <Button
              key={f}
              size="sm"
              variant={floorFilter === f ? "default" : "ghost"}
              onClick={() => setFloorFilter(f)}
            >
              {floorNames[f] ?? `Floor ${f}`}
            </Button>
          ))}
        </div>
      )}

      {selected && (
        <div className="absolute bottom-3 right-3 w-56 rounded-xl border border-border/60 bg-card/90 p-4 text-sm backdrop-blur-md">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">{roomLabels[selected.type]}</p>
          <p className="mt-0.5 text-base font-semibold">{selected.name}</p>
          <dl className="mt-2 space-y-1 text-muted-foreground">
            <div className="flex justify-between">
              <dt>Size</dt>
              <dd className="text-foreground">
                {selected.width.toFixed(1)} × {selected.depth.toFixed(1)} ft
              </dd>
            </div>
            <div className="flex justify-between">
              <dt>Area</dt>
              <dd className="text-foreground">{new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(selected.width * selected.depth)} sq.ft</dd>
            </div>
            <div className="flex justify-between">
              <dt>Level</dt>
              <dd className="text-foreground">{floorNames[selected.floor] ?? `Floor ${selected.floor}`}</dd>
            </div>
          </dl>
          <p className="mt-3 text-xs font-medium text-muted-foreground">Walk around the room</p>
          <div className="mt-1.5 grid grid-cols-2 gap-1">
            {sides.map((s) => (
              <Button
                key={s}
                size="sm"
                variant={preset === "room" && side === s ? "default" : "ghost"}
                onClick={() => {
                  setSide(s);
                  setPreset("room");
                  setResetKey((k) => k + 1);
                }}
              >
                {sideLabels[s]} side
              </Button>
            ))}
          </div>
          {preset === "room" && (
            <Button
              size="sm"
              variant="ghost"
              className="mt-1.5 w-full"
              onClick={() => {
                setPreset("iso");
                setResetKey((k) => k + 1);
              }}
            >
              Back to house view
            </Button>
          )}
        </div>
      )}

      <p className="pointer-events-none absolute bottom-3 left-1/2 hidden -translate-x-1/2 text-xs text-muted-foreground lg:block">
        Drag to orbit · scroll to zoom · right-drag to pan · click a room for details
      </p>
    </div>
  );
}
