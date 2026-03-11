export interface GradientPoint {
  id: string;
  color: string;
  positionX: number;
  positionY: number;
  size: number;
}

export interface TextOverlayConfig {
  id: string;
  content: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: number;
  color: string;
  positionX: number;
  positionY: number;
}

export interface Preset {
  id: string;
  name: string;
  points: GradientPoint[];
  backgroundColor: string;
  texts: TextOverlayConfig[];
}
