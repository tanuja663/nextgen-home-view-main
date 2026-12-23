import * as THREE from "three";

const std = (
  color: string,
  opts: Partial<THREE.MeshStandardMaterialParameters> = {},
) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0, ...opts });

export const M = {
  wallInner: std("#f4efe6", { roughness: 0.95 }),
  wallOuter: std("#e6ded1", { roughness: 0.9 }),
  accentWall: std("#c9b9a3", { roughness: 0.9 }),
  woodFloor: std("#a9743f", { roughness: 0.45 }),
  woodDark: std("#6b4526", { roughness: 0.5 }),
  woodLight: std("#d8b183", { roughness: 0.55 }),
  tile: std("#d9d5cc", { roughness: 0.2, metalness: 0.05 }),
  tileCool: std("#cfd8d8", { roughness: 0.15, metalness: 0.05 }),
  outdoorTile: std("#b9b2a6", { roughness: 0.7 }),
  fabric: std("#8d8f7f", { roughness: 1 }),
  fabricWarm: std("#c98f5d", { roughness: 1 }),
  fabricLight: std("#efe7d8", { roughness: 1 }),
  rug: std("#a5674e", { roughness: 1 }),
  metal: std("#b9bfc4", { roughness: 0.28, metalness: 0.85 }),
  metalDark: std("#3b3f42", { roughness: 0.4, metalness: 0.7 }),
  glass: new THREE.MeshPhysicalMaterial({
    color: "#cfe4ec",
    roughness: 0.05,
    metalness: 0,
    transparent: true,
    opacity: 0.28,
    transmission: 0.7,
    side: THREE.DoubleSide,
  }),
  screen: std("#14181c", { roughness: 0.25 }),
  porcelain: std("#fbfbfa", { roughness: 0.15 }),
  counter: std("#3f4348", { roughness: 0.35, metalness: 0.1 }),
  cabinet: std("#e8e4dc", { roughness: 0.5 }),
  cabinetDark: std("#5c6b63", { roughness: 0.5 }),
  plantLeaf: std("#4b7f4a", { roughness: 0.9 }),
  pot: std("#a5563e", { roughness: 0.7 }),
  grass: std("#6d8f4e", { roughness: 1 }),
  paving: std("#8f8b83", { roughness: 0.85 }),
  roof: std("#7d5b46", { roughness: 0.7 }),
  lampWarm: new THREE.MeshStandardMaterial({
    color: "#ffd9a0",
    emissive: new THREE.Color("#ffbe6a"),
    emissiveIntensity: 1.4,
    roughness: 0.4,
  }),
  art: std("#8c6a52", { roughness: 0.6 }),
};

export const box = new THREE.BoxGeometry(1, 1, 1);
export const cyl = new THREE.CylinderGeometry(0.5, 0.5, 1, 16);
