export interface Point {
  x: number;
  y: number;
}

export interface DrawingOperation {
  id: string;
  type: 'draw' | 'erase';
  points: Point[];
  color: string;
  width: number;
  userId: string;
  timestamp: number;
}

export interface User {
  id: string;
  color: string;
  cursorX: number;
  cursorY: number;
  isDrawing: boolean;
}

export interface CanvasState {
  operations: DrawingOperation[];
  users: Map<string, User>;
}
