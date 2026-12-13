let cached: boolean | null = null;

/** Client-only. Returns true when a WebGL context can be created (result is cached). */
export function isWebGLAvailable(): boolean {
  if (typeof document === "undefined") return false;
  if (cached !== null) return cached;
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    cached = gl !== null;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    cached = false;
  }
  return cached;
}
