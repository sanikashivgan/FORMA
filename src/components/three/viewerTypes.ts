export interface ViewerRig {
  zoom: (factor: number) => void;
  rotate: (azimuthDelta: number, polarDelta: number) => void;
  reset: () => void;
}
