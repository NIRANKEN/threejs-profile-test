import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { SKILLS, WORKS } from "../../content/profile";
import TextPage from "../TextPage";

describe("TextPage", () => {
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

  it("3D を表示できないときはお知らせを出し、3D への入口を出さないこと", () => {
    render(<TextPage is3dUnavailable />);
    expect(screen.getByRole("status")).toHaveTextContent("3Dを表示できない");
    expect(screen.queryByRole("link", { name: "3Dの部屋へ" })).not.toBeInTheDocument();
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
