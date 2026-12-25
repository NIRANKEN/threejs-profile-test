import { beforeEach, describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { usePortfolioStore } from "../../store/usePortfolioStore";
import TextViewLink from "../TextViewLink";

describe("TextViewLink", () => {
  beforeEach(() => {
    usePortfolioStore.setState({ currentScene: "real", activeSection: null });
  });

  it("押すと文字版へ切り替えること", () => {
    const onNavigate = vi.fn();
    render(<TextViewLink onNavigate={onNavigate} />);
    fireEvent.click(screen.getByRole("link", { name: "文字で読む" }));
    expect(onNavigate).toHaveBeenCalledWith("text");
  });

  it("新しいタブで開く操作は横取りしないこと", () => {
    const onNavigate = vi.fn();
    render(<TextViewLink onNavigate={onNavigate} />);
    fireEvent.click(screen.getByRole("link", { name: "文字で読む" }), { ctrlKey: true });
    expect(onNavigate).not.toHaveBeenCalled();
  });

  it("パネルを開いている間は出さないこと", () => {
    usePortfolioStore.setState({ activeSection: "works" });
    render(<TextViewLink onNavigate={vi.fn()} />);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("VIRTUAL シーンでは出さないこと", () => {
    usePortfolioStore.setState({ currentScene: "virtual" });
    render(<TextViewLink onNavigate={vi.fn()} />);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});
