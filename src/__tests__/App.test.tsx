import { describe, it, expect, vi } from "vitest";

const { gltfPreload, texturePreload } = vi.hoisted(() => ({
  gltfPreload: vi.fn(),
  texturePreload: vi.fn(),
}));

vi.mock("@react-three/drei", () => ({
  useGLTF: Object.assign(vi.fn(), { preload: gltfPreload }),
  useTexture: Object.assign(vi.fn(), { preload: texturePreload }),
  Environment: () => null,
  BakeShadows: () => null,
}));

const VIRTUAL_MODEL = "/models/mountain_movie_lounge.glb";

describe("シーン素材の読み込み", () => {
  it("VIRTUAL シーンの素材は、シーンを開くまで先読みしないこと", async () => {
    await import("../App");
    expect(gltfPreload).toHaveBeenCalledWith("/models/room.glb");
    expect(gltfPreload).not.toHaveBeenCalledWith(VIRTUAL_MODEL);
    expect(texturePreload).not.toHaveBeenCalled();

    await import("../scene/vtuber/VtuberSceneRoot");
    expect(gltfPreload).toHaveBeenCalledWith(VIRTUAL_MODEL);
    expect(texturePreload).toHaveBeenCalled();
  }, 30_000);
});
