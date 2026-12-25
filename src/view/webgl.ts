/** three.js の WebGLRenderer が必要とする WebGL 2 を使えるか */
export function isWebGLAvailable(): boolean {
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    if (gl === null) return false;
    // 同時に持てるコンテキスト数には上限があるため、判定に使った分はすぐ手放す
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}
