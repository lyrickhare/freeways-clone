export type Vector2 = { x: number, y: number };

// A single road is a cubic bezier curve
export interface RoadSegment {
  id: string;
  p0: Vector2; // Start Anchor
  p1: Vector2; // Control Point 1
  p2: Vector2; // Control Point 2
  p3: Vector2; // End Anchor
  
  length: number;
  connections: {
    start: string[]; // IDs of roads connected to start
    end: string[];   // IDs of roads connected to end
  };
}

export interface Car {
  id: string;
  currentRoadId: string;
  t: number; // 0.0 to 1.0 (Position along the Bezier curve)
  speed: number;
  velocity: number;
  path: string[]; // List of Road IDs to destination
}

export interface Building {
  id: string;
  type: 'FACTORY' | 'WAREHOUSE';
  position: Vector2;
  inputRate: number; // Cars absorbed per second
  outputRate: number; // Cars spawned per second
}
