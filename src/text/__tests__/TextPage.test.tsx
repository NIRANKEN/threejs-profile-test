import { afterEach, describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { SKILLS, WORKS } from "../../content/profile";
import TextPage from "../TextPage";

describe("TextPage", () => {
  afterEach(() => {
    window.history.replaceState(null, "", "/");
  });

  it("作品・スキル・連絡先がすべて載っていること", () => {
    render(<TextPage />);
    for (const { title, url, linkLabel } of WORKS) {
      expect(screen.getByRole("heading", { name: title })).toBeInTheDocument();
      expect(screen.getByRole("link", { name: linkLabel })).toHaveAttribute("href", url);
    }
    for (const { category } of SKILLS) {
      expect(screen.getByRole("heading", { name: category })).toBeInTheDocument();
    }
    expect(screen.getByRole("link", { name: "GitHub" })).toHaveAttribute(
      "href",
      "https://github.com/NIRANKEN",
    );
    expect(screen.getByRole("link", { name: "Misskey" })).toBeInTheDocument();
  });

  it("ページ内リンクの移動先がすべて存在すること", () => {
    const { container } = render(<TextPage />);
    const links = container.querySelectorAll<HTMLAnchorElement>('a[href^="#"]');
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      expect(container.querySelector(link.hash)).not.toBeNull();
    }
  });

  it("3D に対応していない環境ではお知らせを出し、3D への入口を出さないこと", () => {
    render(<TextPage fallbackReason="unsupported" />);
    expect(screen.getByRole("status")).toHaveTextContent("3Dを表示できない");
    expect(screen.getByRole("status")).toHaveTextContent("内容は同じです。");
    expect(screen.queryByRole("link", { name: "3Dの部屋へ" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "もう一度試す" })).not.toBeInTheDocument();
  });

  it("3D の読み込みに失敗したときは、環境のせいにせず、やり直せること", () => {
    render(<TextPage fallbackReason="failed" />);
    expect(screen.getByRole("status")).not.toHaveTextContent("お使いの環境");
    expect(screen.getByRole("button", { name: "もう一度試す" })).toBeInTheDocument();
  });

  it("VIRTUAL を開いた人には、REAL の内容だと伝えること", () => {
    window.history.replaceState(null, "", "/?scene=virtual");
    render(<TextPage fallbackReason="unsupported" />);
    expect(screen.getByRole("status")).toHaveTextContent("REALの内容です。");
    expect(screen.getByRole("status")).not.toHaveTextContent("内容は同じです。");
  });

  it("3D から切り替えたときは、見出しにフォーカスを移すこと", () => {
    render(<TextPage focusOnMount />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveFocus();
  });

  it("3D への入口を押すと 3D 表示へ切り替えること", () => {
    const onNavigate = vi.fn();
    render(<TextPage onNavigate={onNavigate} />);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("link", { name: "3Dの部屋へ" }));
    expect(onNavigate).toHaveBeenCalledWith("3d");
  });

  it("表示している間だけ画面のスクロールを許可すること", () => {
    const { unmount } = render(<TextPage />);
    expect(document.documentElement.dataset.view).toBe("text");
    unmount();
    expect(document.documentElement.dataset.view).toBeUndefined();
  });
});
