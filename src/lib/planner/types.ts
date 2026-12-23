export type RoomType =
  | "bedroom"
  | "living"
  | "dining"
  | "kitchen"
  | "bathroom"
  | "pooja"
  | "study"
  | "balcony"
  | "parking"
  | "stairs";

export interface Room {
  id: string;
  name: string;
  type: RoomType;
  /** west edge, in feet, measured from plot origin */
  x: number;
  /** north edge, in feet, measured from plot origin */
  y: number;
  width: number;
  depth: number;
  floor: number;
}

/** How many of each room the user wants on one floor. */
export interface FloorSpec {
  bedrooms: number;
  bathrooms: number;
  living: number;
  kitchen: number;
  dining: number;
  pooja: number;
  study: number;
  balcony: number;
}

export const emptyFloor: FloorSpec = {
  bedrooms: 0,
  bathrooms: 0,
  living: 0,
  kitchen: 0,
  dining: 0,
  pooja: 0,
  study: 0,
  balcony: 0,
};

export interface HouseConfig {
  plotWidth: number;
  plotDepth: number;
  floors: number;
  bedrooms: number;
  bathrooms: number;
  living: boolean;
  dining: boolean;
  kitchen: boolean;
  pooja: boolean;
  study: boolean;
  balcony: boolean;
  parkingCars: number;
  garden: boolean;
  style: "modern" | "traditional" | "minimal";
  /** per-floor room counts chosen by the user (index 0 = ground floor) */
  floorRooms?: FloorSpec[];
}

export const defaultFloorRooms: FloorSpec[] = [
  { ...emptyFloor, living: 1, kitchen: 1, dining: 1, pooja: 1, bedrooms: 1, bathrooms: 1 },
  { ...emptyFloor, bedrooms: 2, bathrooms: 2, balcony: 1 },
];

export interface HousePlan {
  config: HouseConfig;
  rooms: Room[];
  /** usable interior footprint */
  footprint: { width: number; depth: number; offsetX: number; offsetY: number };
  floorHeight: number;
}

export const defaultConfig: HouseConfig = {
  plotWidth: 40,
  plotDepth: 60,
  floors: 2,
  bedrooms: 3,
  bathrooms: 3,
  living: true,
  dining: true,
  kitchen: true,
  pooja: true,
  study: false,
  balcony: true,
  parkingCars: 2,
  garden: true,
  style: "modern",
  floorRooms: defaultFloorRooms,
};

export const roomLabels: Record<RoomType, string> = {
  bedroom: "Bedroom",
  living: "Living Room",
  dining: "Dining",
  kitchen: "Kitchen",
  bathroom: "Bathroom",
  pooja: "Pooja Room",
  study: "Study",
  balcony: "Balcony",
  parking: "Parking",
  stairs: "Staircase",
};
