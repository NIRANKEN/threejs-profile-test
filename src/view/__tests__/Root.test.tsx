import { afterEach, beforeEach, describe, it, expect, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import type { ViewMode } from "../../types/view";
import Root from "../Root";

interface AppProps {
  onNavigate: (next: ViewMode) => void;
}

const { isWebGLAvailable, App } = vi.hoisted(() => ({
  isWebGLAvailable: vi.fn<() => boolean>(),
  App: vi.fn(),
}));

vi.mock("../webgl", () => ({ isWebGLAvailable }));
vi.mock("../../App", () => ({ default: (props: AppProps) => App(props) }));

describe("Root", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.history.replaceState(null, "", "/");
    isWebGLAvailable.mockReturnValue(true);
    App.mockImplementation(({ onNavigate }: AppProps) => (
      <button onClick={() => onNavigate("text")}>3D の画面</button>
    ));
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("通常は 3D を表示すること", async () => {
    render(<Root />);
    expect(await screen.findByText("3D の画面")).toBeInTheDocument();
  });

  it("?view=text では文字版を表示すること", () => {
    window.history.replaceState(null, "", "/?view=text");
    render(<Root />);
    expect(screen.getByRole("heading", { name: "作品と仕事" })).toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("3D と文字版を行き来でき、URL とブラウザの戻るに追従すること", async () => {
    render(<Root />);
    fireEvent.click(await screen.findByText("3D の画面"));
    expect(window.location.search).toBe("?view=text");
    expect(screen.getByRole("heading", { level: 1 })).toHaveFocus();
    fireEvent.click(screen.getByRole("link", { name: "3Dの部屋へ" }));
    expect(window.location.search).toBe("");
    expect(await screen.findByText("3D の画面")).toBeInTheDocument();

    window.history.replaceState(null, "", "/?view=text");
    act(() => {
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    expect(screen.getByRole("heading", { name: "作品と仕事" })).toBeInTheDocument();
  });

  it("ページ内リンクの移動では、フォーカスを見出しへ移さないこと", () => {
    window.history.replaceState(null, "", "/?view=text");
    render(<Root />);
    window.history.pushState(null, "", "/?view=text#works");
    act(() => {
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    expect(screen.getByRole("heading", { level: 1 })).not.toHaveFocus();
  });

  it("WebGL を使えない環境では、お知らせ付きの文字版を表示すること", () => {
    isWebGLAvailable.mockReturnValue(false);
    render(<Root />);
    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(App).not.toHaveBeenCalled();
  });

  it("3D の描画に失敗したら、エラーの詳細ではなく文字版を表示すること", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    App.mockImplementation(() => {
      throw new Error("Error creating WebGL context.");
    });
    render(<Root />);
    expect(await screen.findByRole("status")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "もう一度試す" })).toBeInTheDocument();
    expect(screen.queryByText(/Error creating WebGL context/)).not.toBeInTheDocument();
  });
});
