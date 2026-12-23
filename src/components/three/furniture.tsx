import type {} from "@react-three/fiber";
import * as THREE from "three";
import { M, box, cyl } from "./materials";

type Vec = [number, number, number];

interface Base {
  position?: Vec;
  rotationY?: number;
  scale?: number;
}

/** Reusable box primitive: shares one BoxGeometry across the whole scene. */
export function B({
  size,
  position,
  material,
  rotationY = 0,
  castShadow = true,
}: {
  size: Vec;
  position: Vec;
  material: THREE.Material;
  rotationY?: number;
  castShadow?: boolean;
}) {
  return (
    <mesh
      geometry={box}
      material={material}
      position={position}
      scale={size}
      rotation-y={rotationY}
      castShadow={castShadow}
      receiveShadow
    />
  );
}

function C({
  r,
  h,
  position,
  material,
  rotationX = 0,
}: {
  r: number;
  h: number;
  position: Vec;
  material: THREE.Material;
  rotationX?: number;
}) {
  return (
    <mesh
      geometry={cyl}
      material={material}
      position={position}
      scale={[r * 2, h, r * 2]}
      rotation-x={rotationX}
      castShadow
      receiveShadow
    />
  );
}

function G({ position = [0, 0, 0] as Vec, rotationY = 0, scale = 1, children }: Base & { children: React.ReactNode }) {
  return (
    <group position={position} rotation-y={rotationY} scale={scale}>
      {children}
    </group>
  );
}

/* ---------------- Bedroom ---------------- */

export function Bed({ size = "queen", ...p }: Base & { size?: "single" | "queen" | "king" }) {
  const w = size === "single" ? 3.5 : size === "queen" ? 5.2 : 6.4;
  const l = 6.8;
  return (
    <G {...p}>
      {/* frame */}
      <B size={[w, 0.9, l]} position={[0, 0.45, 0]} material={M.woodDark} />
      {/* mattress */}
      <B size={[w - 0.25, 0.75, l - 0.3]} position={[0, 1.25, 0]} material={M.fabricLight} />
      {/* bedsheet / duvet */}
      <B size={[w - 0.1, 0.3, l * 0.62]} position={[0, 1.72, l * 0.16]} material={M.fabricWarm} />
      {/* headboard */}
      <B size={[w + 0.5, 2.6, 0.35]} position={[0, 1.3, -l / 2 - 0.1]} material={M.woodLight} />
      {/* pillows */}
      <B size={[w / 2 - 0.35, 0.42, 1.25]} position={[-w / 4, 1.85, -l / 2 + 0.95]} material={M.porcelain} />
      <B size={[w / 2 - 0.35, 0.42, 1.25]} position={[w / 4, 1.85, -l / 2 + 0.95]} material={M.porcelain} />
      {/* legs */}
      {[
        [-w / 2 + 0.25, -l / 2 + 0.3],
        [w / 2 - 0.25, -l / 2 + 0.3],
        [-w / 2 + 0.25, l / 2 - 0.3],
        [w / 2 - 0.25, l / 2 - 0.3],
      ].map(([x, z], i) => (
        <B key={i} size={[0.25, 0.5, 0.25]} position={[x!, 0.05, z!]} material={M.woodDark} />
      ))}
    </G>
  );
}

export function BedsideTable(p: Base) {
  return (
    <G {...p}>
      <B size={[1.6, 1.5, 1.4]} position={[0, 0.75, 0]} material={M.woodLight} />
      <B size={[1.5, 0.12, 1.3]} position={[0, 1.05, 0.06]} material={M.woodDark} />
      <Lamp position={[0, 1.5, 0]} scale={0.9} />
    </G>
  );
}

export function Lamp({ warm = true, ...p }: Base & { warm?: boolean }) {
  return (
    <G {...p}>
      <C r={0.28} h={0.1} position={[0, 0.05, 0]} material={M.metalDark} />
      <C r={0.05} h={1} position={[0, 0.55, 0]} material={M.metalDark} />
      <mesh
        position={[0, 1.25, 0]}
        castShadow
        material={warm ? M.lampWarm : M.fabricLight}
      >
        <coneGeometry args={[0.55, 0.7, 16, 1, true]} />
      </mesh>
    </G>
  );
}

export function Wardrobe({ width = 5, ...p }: Base & { width?: number }) {
  return (
    <G {...p}>
      <B size={[width, 7.2, 2]} position={[0, 3.6, 0]} material={M.woodLight} />
      <B size={[width - 0.3, 6.9, 0.1]} position={[0, 3.6, 1.02]} material={M.cabinet} />
      <B size={[0.1, 6.9, 0.14]} position={[0, 3.6, 1.08]} material={M.metal} />
      <C r={0.06} h={1} position={[width * 0.12, 3.6, 1.18]} material={M.metal} rotationX={0} />
    </G>
  );
}

export function Rug({ w = 6, d = 4, color = "warm", ...p }: Base & { w?: number; d?: number; color?: "warm" | "cool" }) {
  return (
    <mesh
      position={p.position ?? [0, 0.03, 0]}
      rotation-y={p.rotationY ?? 0}
      scale={[w, 0.06, d]}
      geometry={box}
      material={color === "warm" ? M.rug : M.fabric}
      receiveShadow
    />
  );
}

export function Plant({ ...p }: Base) {
  return (
    <G {...p}>
      <C r={0.55} h={1.1} position={[0, 0.55, 0]} material={M.pot} />
      <C r={0.08} h={1.6} position={[0, 1.8, 0]} material={M.woodDark} />
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh
          key={i}
          position={[Math.cos((i / 5) * Math.PI * 2) * 0.55, 2.5 + (i % 3) * 0.35, Math.sin((i / 5) * Math.PI * 2) * 0.55]}
          rotation-z={0.5}
          castShadow
          material={M.plantLeaf}
        >
          <sphereGeometry args={[0.65, 10, 8]} />
        </mesh>
      ))}
    </G>
  );
}

export function WallArt({ w = 3, h = 2, ...p }: Base & { w?: number; h?: number }) {
  return (
    <G {...p}>
      <B size={[w, h, 0.14]} position={[0, 0, 0]} material={M.woodDark} />
      <B size={[w - 0.3, h - 0.3, 0.06]} position={[0, 0, 0.08]} material={M.art} />
    </G>
  );
}

export function Curtain({ w = 3, h = 6, ...p }: Base & { w?: number; h?: number }) {
  return (
    <G {...p}>
      <B size={[w * 0.35, h, 0.16]} position={[-w * 0.33, 0, 0]} material={M.fabricLight} />
      <B size={[w * 0.35, h, 0.16]} position={[w * 0.33, 0, 0]} material={M.fabricLight} />
      <B size={[w * 1.05, 0.12, 0.12]} position={[0, h / 2 + 0.15, 0]} material={M.metalDark} />
    </G>
  );
}

/* ---------------- Living ---------------- */

export function Sofa({ len = 7, ...p }: Base & { len?: number }) {
  return (
    <G {...p}>
      <B size={[len, 0.9, 3]} position={[0, 0.7, 0]} material={M.fabric} />
      <B size={[len, 0.55, 2.6]} position={[0, 1.35, 0.15]} material={M.fabricLight} />
      <B size={[len, 2.2, 0.7]} position={[0, 1.5, -1.35]} material={M.fabric} />
      <B size={[0.6, 1.5, 3]} position={[-len / 2 + 0.3, 1.2, 0]} material={M.fabric} />
      <B size={[0.6, 1.5, 3]} position={[len / 2 - 0.3, 1.2, 0]} material={M.fabric} />
      <B size={[1.2, 1.1, 0.4]} position={[-len * 0.25, 1.85, -0.9]} material={M.fabricWarm} />
      <B size={[1.2, 1.1, 0.4]} position={[len * 0.25, 1.85, -0.9]} material={M.fabricWarm} />
    </G>
  );
}

export function Armchair(p: Base) {
  return (
    <G {...p}>
      <B size={[2.6, 0.85, 2.6]} position={[0, 0.75, 0]} material={M.fabricWarm} />
      <B size={[2.6, 1.9, 0.5]} position={[0, 1.5, -1.05]} material={M.fabricWarm} />
      <B size={[0.4, 1.3, 2.6]} position={[-1.1, 1.2, 0]} material={M.fabricWarm} />
      <B size={[0.4, 1.3, 2.6]} position={[1.1, 1.2, 0]} material={M.fabricWarm} />
    </G>
  );
}

export function CoffeeTable(p: Base) {
  return (
    <G {...p}>
      <B size={[4, 0.2, 2.2]} position={[0, 1.3, 0]} material={M.woodDark} />
      <B size={[3.4, 0.15, 1.6]} position={[0, 0.5, 0]} material={M.woodLight} />
      {[
        [-1.7, -0.9],
        [1.7, -0.9],
        [-1.7, 0.9],
        [1.7, 0.9],
      ].map(([x, z], i) => (
        <B key={i} size={[0.16, 1.3, 0.16]} position={[x!, 0.65, z!]} material={M.metalDark} />
      ))}
      <Plant position={[1.2, 1.4, 0]} scale={0.35} />
    </G>
  );
}

export function TVUnit(p: Base) {
  return (
    <G {...p}>
      <B size={[7, 1.4, 1.6]} position={[0, 0.7, 0]} material={M.woodDark} />
      <B size={[6.8, 0.1, 1.5]} position={[0, 1.42, 0]} material={M.counter} />
      <B size={[6, 3.4, 0.18]} position={[0, 3.6, -0.5]} material={M.metalDark} />
      <B size={[5.7, 3.1, 0.05]} position={[0, 3.6, -0.38]} material={M.screen} />
    </G>
  );
}

export function SideTable(p: Base) {
  return (
    <G {...p}>
      <C r={0.75} h={0.14} position={[0, 1.6, 0]} material={M.woodLight} />
      <C r={0.12} h={1.6} position={[0, 0.8, 0]} material={M.metal} />
      <C r={0.5} h={0.1} position={[0, 0.05, 0]} material={M.metal} />
    </G>
  );
}

/* ---------------- Dining ---------------- */

export function DiningChair(p: Base) {
  return (
    <G {...p}>
      <B size={[1.5, 0.16, 1.5]} position={[0, 1.5, 0]} material={M.woodLight} />
      <B size={[1.5, 2, 0.16]} position={[0, 2.4, -0.65]} material={M.woodDark} />
      {[
        [-0.6, -0.6],
        [0.6, -0.6],
        [-0.6, 0.6],
        [0.6, 0.6],
      ].map(([x, z], i) => (
        <B key={i} size={[0.14, 1.5, 0.14]} position={[x!, 0.75, z!]} material={M.woodDark} />
      ))}
    </G>
  );
}

export function DiningTable({ seats = 6, ...p }: Base & { seats?: number }) {
  const len = seats >= 6 ? 7 : 5;
  const perSide = Math.max(2, Math.floor(seats / 2));
  return (
    <G {...p}>
      <B size={[len, 0.25, 3.4]} position={[0, 2.5, 0]} material={M.woodLight} />
      <B size={[len - 1.5, 2.3, 0.3]} position={[0, 1.25, 0]} material={M.woodDark} />
      <B size={[0.4, 0.3, 2.6]} position={[-len / 2 + 1, 0.15, 0]} material={M.woodDark} />
      <B size={[0.4, 0.3, 2.6]} position={[len / 2 - 1, 0.15, 0]} material={M.woodDark} />
      {Array.from({ length: perSide }).map((_, i) => {
        const x = -len / 2 + (len / (perSide + 1)) * (i + 1);
        return (
          <group key={i}>
            <DiningChair position={[x, 0, -2.6]} />
            <DiningChair position={[x, 0, 2.6]} rotationY={Math.PI} />
          </group>
        );
      })}
      <PendantLight position={[0, 5.6, 0]} />
    </G>
  );
}

export function PendantLight({ count = 3, ...p }: Base & { count?: number }) {
  return (
    <G {...p}>
      {Array.from({ length: count }).map((_, i) => {
        const x = (i - (count - 1) / 2) * 1.4;
        return (
          <group key={i} position={[x, 0, 0]}>
            <C r={0.03} h={1.6} position={[0, 0.8, 0]} material={M.metalDark} />
            <mesh position={[0, -0.1, 0]} material={M.lampWarm}>
              <sphereGeometry args={[0.35, 12, 10]} />
            </mesh>
          </group>
        );
      })}
    </G>
  );
}

/* ---------------- Kitchen ---------------- */

export function KitchenCounter({ len = 8, upper = true, ...p }: Base & { len?: number; upper?: boolean }) {
  return (
    <G {...p}>
      <B size={[len, 3, 2.2]} position={[0, 1.5, 0]} material={M.cabinetDark} />
      <B size={[len + 0.2, 0.25, 2.4]} position={[0, 3.1, 0]} material={M.counter} />
      {/* cabinet door seams */}
      {Array.from({ length: Math.max(2, Math.round(len / 2)) }).map((_, i, arr) => (
        <B
          key={i}
          size={[0.05, 2.6, 0.06]}
          position={[-len / 2 + (len / arr.length) * (i + 1), 1.5, 1.13]}
          material={M.metalDark}
        />
      ))}
      {upper && (
        <>
          <B size={[len, 2.4, 1.4]} position={[0, 6.2, -0.4]} material={M.cabinet} />
          <B size={[len, 0.12, 1.5]} position={[0, 4.95, -0.4]} material={M.metal} />
        </>
      )}
    </G>
  );
}

export function Sink(p: Base) {
  return (
    <G {...p}>
      <B size={[2.4, 0.5, 1.6]} position={[0, 3.05, 0]} material={M.metal} />
      <B size={[2, 0.15, 1.2]} position={[0, 2.85, 0]} material={M.metalDark} />
      <C r={0.07} h={1.4} position={[0, 3.8, -0.65]} material={M.metal} />
      <B size={[0.14, 0.14, 0.9]} position={[0, 4.45, -0.3]} material={M.metal} />
    </G>
  );
}

export function Stove(p: Base) {
  return (
    <G {...p}>
      <B size={[2.6, 0.14, 2]} position={[0, 3.28, 0]} material={M.metalDark} />
      {[
        [-0.6, -0.45],
        [0.6, -0.45],
        [-0.6, 0.45],
        [0.6, 0.45],
      ].map(([x, z], i) => (
        <C key={i} r={0.35} h={0.06} position={[x!, 3.38, z!]} material={M.metal} />
      ))}
      <B size={[2.4, 1.6, 0.1]} position={[0, 1.9, 1.1]} material={M.metal} />
    </G>
  );
}

export function Refrigerator(p: Base) {
  return (
    <G {...p}>
      <B size={[3, 6.4, 2.6]} position={[0, 3.2, 0]} material={M.metal} />
      <B size={[0.08, 6.2, 0.1]} position={[0, 3.2, 1.32]} material={M.metalDark} />
      <B size={[0.12, 1.8, 0.16]} position={[0.9, 4.4, 1.36]} material={M.metalDark} />
      <B size={[0.12, 1.4, 0.16]} position={[0.9, 1.9, 1.36]} material={M.metalDark} />
    </G>
  );
}

export function KitchenIsland({ len = 6, ...p }: Base & { len?: number }) {
  return (
    <G {...p}>
      <B size={[len, 3, 3]} position={[0, 1.5, 0]} material={M.cabinet} />
      <B size={[len + 0.6, 0.28, 3.6]} position={[0, 3.14, 0]} material={M.counter} />
      <PendantLight position={[0, 6, 0]} count={2} />
    </G>
  );
}

/* ---------------- Bathroom ---------------- */

export function Toilet(p: Base) {
  return (
    <G {...p}>
      <B size={[1.3, 1.2, 2]} position={[0, 0.6, 0.1]} material={M.porcelain} />
      <B size={[1.5, 0.3, 1.6]} position={[0, 1.35, 0.25]} material={M.porcelain} />
      <B size={[1.5, 2, 0.7]} position={[0, 1.6, -0.85]} material={M.porcelain} />
    </G>
  );
}

export function WashBasin(p: Base) {
  return (
    <G {...p}>
      <B size={[2.4, 0.35, 1.6]} position={[0, 2.6, 0]} material={M.porcelain} />
      <B size={[2.2, 1.4, 1.5]} position={[0, 1.75, 0]} material={M.cabinetDark} />
      <C r={0.06} h={1} position={[0, 3.1, -0.6]} material={M.metal} />
      {/* mirror */}
      <B size={[2.4, 3, 0.1]} position={[0, 5, -0.75]} material={M.metalDark} />
      <B size={[2.2, 2.8, 0.04]} position={[0, 5, -0.68]} material={M.glass} />
    </G>
  );
}

export function Shower({ w = 3.5, d = 3.5, ...p }: Base & { w?: number; d?: number }) {
  return (
    <G {...p}>
      <B size={[w, 0.2, d]} position={[0, 0.1, 0]} material={M.tileCool} />
      <mesh position={[w / 2, 3.5, 0]} scale={[0.08, 7, d]} geometry={box} material={M.glass} />
      <mesh position={[0, 3.5, d / 2]} scale={[w, 7, 0.08]} geometry={box} material={M.glass} />
      <C r={0.06} h={1} position={[-w / 4, 6.6, -d / 4]} material={M.metal} />
      <C r={0.35} h={0.1} position={[-w / 4, 6.1, -d / 4]} material={M.metal} />
    </G>
  );
}

/* ---------------- Study / misc ---------------- */

export function Desk(p: Base) {
  return (
    <G {...p}>
      <B size={[5, 0.2, 2.4]} position={[0, 2.4, 0]} material={M.woodLight} />
      <B size={[0.2, 2.4, 2.2]} position={[-2.3, 1.2, 0]} material={M.metalDark} />
      <B size={[0.2, 2.4, 2.2]} position={[2.3, 1.2, 0]} material={M.metalDark} />
      <B size={[1.8, 1.2, 0.1]} position={[0, 3.2, -0.7]} material={M.screen} />
      <DiningChair position={[0, 0, 2]} rotationY={Math.PI} />
      <Lamp position={[1.9, 2.5, -0.6]} scale={0.7} />
    </G>
  );
}

export function PoojaShrine(p: Base) {
  return (
    <G {...p}>
      <B size={[4, 0.5, 2]} position={[0, 0.25, 0]} material={M.woodDark} />
      <B size={[3.4, 3, 1.6]} position={[0, 2, 0]} material={M.woodLight} />
      <B size={[2.6, 2.2, 0.3]} position={[0, 2.2, 0.75]} material={M.lampWarm} />
      <mesh position={[0, 3.8, 0]} material={M.woodDark}>
        <coneGeometry args={[1.9, 1.6, 4]} />
      </mesh>
      <Lamp position={[1.6, 0.5, 0.6]} scale={0.5} />
      <Lamp position={[-1.6, 0.5, 0.6]} scale={0.5} />
    </G>
  );
}

export function OutdoorSet(p: Base) {
  return (
    <G {...p}>
      <C r={0.9} h={0.15} position={[0, 2, 0]} material={M.metal} />
      <C r={0.12} h={2} position={[0, 1, 0]} material={M.metalDark} />
      <DiningChair position={[-2.2, 0, 0]} scale={0.85} rotationY={Math.PI / 2} />
      <DiningChair position={[2.2, 0, 0]} scale={0.85} rotationY={-Math.PI / 2} />
      <Plant position={[0, 0, 2.6]} scale={0.7} />
    </G>
  );
}

export function Railing({ len = 8, glass = true, ...p }: Base & { len?: number; glass?: boolean }) {
  return (
    <G {...p}>
      <B size={[len, 0.12, 0.25]} position={[0, 3.4, 0]} material={M.metal} />
      <B size={[len, 0.1, 0.2]} position={[0, 0.2, 0]} material={M.metal} />
      {glass ? (
        <mesh position={[0, 1.8, 0]} scale={[len - 0.3, 3, 0.06]} geometry={box} material={M.glass} />
      ) : (
        Array.from({ length: Math.max(3, Math.round(len / 0.9)) }).map((_, i, arr) => (
          <B key={i} size={[0.1, 3.2, 0.1]} position={[-len / 2 + (len / (arr.length - 1)) * i, 1.8, 0]} material={M.metal} />
        ))
      )}
      {[-len / 2, len / 2].map((x, i) => (
        <B key={i} size={[0.18, 3.5, 0.28]} position={[x, 1.75, 0]} material={M.metalDark} />
      ))}
    </G>
  );
}

export function Staircase({ height = 10, width = 4, ...p }: Base & { height?: number; width?: number }) {
  const steps = 14;
  const rise = height / steps;
  const run = 0.85;
  return (
    <G {...p}>
      {Array.from({ length: steps }).map((_, i) => (
        <B
          key={i}
          size={[width, rise, run]}
          position={[0, rise / 2 + i * rise, -((steps - 1) * run) / 2 + i * run]}
          material={i % 2 === 0 ? M.woodLight : M.woodDark}
        />
      ))}
      {/* landing */}
      <B size={[width, 0.4, 3]} position={[0, height - 0.2, ((steps - 1) * run) / 2 + 1.7]} material={M.woodLight} />
      {/* railings */}
      {[-width / 2 + 0.1, width / 2 - 0.1].map((x, i) => (
        <group key={i}>
          <mesh
            position={[x, height / 2 + 1.6, 0]}
            rotation-x={-Math.atan2(height, steps * run)}
            geometry={box}
            scale={[0.12, 0.12, Math.hypot(height, steps * run)]}
            material={M.metal}
            castShadow
          />
          {Array.from({ length: 6 }).map((__, j) => (
            <B
              key={j}
              size={[0.08, 3, 0.08]}
              position={[x, (height / 6) * j + 1.5, -((steps - 1) * run) / 2 + (steps * run * j) / 6]}
              material={M.metal}
            />
          ))}
        </group>
      ))}
    </G>
  );
}

export function Car({ color = "#2c3e50", ...p }: Base & { color?: string }) {
  const body = new THREE.MeshStandardMaterial({ color, roughness: 0.3, metalness: 0.5 });
  return (
    <G {...p}>
      <B size={[6, 1.6, 13]} position={[0, 1.7, 0]} material={body} />
      <B size={[5.4, 1.5, 6.5]} position={[0, 3.1, -0.5]} material={M.glass} />
      {[
        [-2.9, -4],
        [2.9, -4],
        [-2.9, 4],
        [2.9, 4],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x!, 1.1, z!]} rotation-z={Math.PI / 2} geometry={cyl} scale={[2.2, 0.8, 2.2]} material={M.metalDark} castShadow />
      ))}
    </G>
  );
}

export function Tree({ ...p }: Base) {
  return (
    <G {...p}>
      <C r={0.45} h={5} position={[0, 2.5, 0]} material={M.woodDark} />
      <mesh position={[0, 6, 0]} castShadow material={M.plantLeaf}>
        <icosahedronGeometry args={[3, 1]} />
      </mesh>
      <mesh position={[1.4, 4.6, 0.8]} castShadow material={M.plantLeaf}>
        <icosahedronGeometry args={[1.9, 1]} />
      </mesh>
    </G>
  );
}

export function Door({ width = 3.2, height = 7, ...p }: Base & { width?: number; height?: number }) {
  return (
    <G {...p}>
      <B size={[width, height, 0.5]} position={[0, height / 2, 0]} material={M.woodDark} />
      <B size={[width - 0.5, height - 0.4, 0.36]} position={[0, height / 2 - 0.1, 0.08]} material={M.woodLight} />
      <C r={0.09} h={0.5} position={[width / 2 - 0.7, height / 2 - 0.2, 0.35]} material={M.metal} rotationX={Math.PI / 2} />
    </G>
  );
}
