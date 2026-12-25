import type { ReactElement } from "react";
import { usePortfolioStore } from "../store/usePortfolioStore";
import type { ViewMode } from "../types/view";
import ViewLink from "../view/ViewLink";

interface Props {
  onNavigate: (next: ViewMode) => void;
}

/** 文字版への入口。文字版は REAL の内容なので REAL シーンだけに出し、パネルとは重ねない */
export default function TextViewLink({ onNavigate }: Props): ReactElement | null {
  const currentScene = usePortfolioStore((s) => s.currentScene);
  const activeSection = usePortfolioStore((s) => s.activeSection);

  if (currentScene !== "real" || activeSection !== null) return null;

  return (
    <ViewLink to="text" onNavigate={onNavigate} className="text-view-link">
      文字で読む
    </ViewLink>
  );
}
