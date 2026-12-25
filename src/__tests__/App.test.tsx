import { describe, it, expect, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";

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

// jsdom には WebGL がないため、Canvas の中身は描画しない
vi.mock("@react-three/fiber", () => ({
  Canvas: () => null,
  useFrame: vi.fn(),
  useThree: vi.fn(),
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

describe("文字版との切り替え", () => {
  it("3D を離れるとき、開いているパネルを閉じること", async () => {
    const { default: App } = await import("../App");
    const { usePortfolioStore } = await import("../store/usePortfolioStore");
    const { unmount } = render(<App onNavigate={vi.fn()} />);
    act(() => usePortfolioStore.getState().setActiveSection("works"));
    expect(screen.getByRole("heading", { name: "Works" })).toBeInTheDocument();

    unmount();
    expect(usePortfolioStore.getState().activeSection).toBeNull();
  });

  it("文字版から切り替えたときは、3D 側にフォーカスを移すこと", async () => {
    const { default: App } = await import("../App");
    render(<App onNavigate={vi.fn()} focusOnMount />);
    expect(screen.getByRole("region", { name: "3Dの部屋" })).toHaveFocus();
  });
});
