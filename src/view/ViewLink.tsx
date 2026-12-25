import type { MouseEvent, ReactElement, ReactNode } from "react";
import { VIEW_HREF } from "../hooks/useViewMode";
import type { ViewMode } from "../types/view";

interface Props {
  to: ViewMode;
  onNavigate: (next: ViewMode) => void;
  className: string;
  children: ReactNode;
}

/** ページを読み込み直さずに 3D と文字版を行き来するリンク。新しいタブで開く操作は妨げない */
export default function ViewLink({ to, onNavigate, className, children }: Props): ReactElement {
  const handleClick = (e: MouseEvent<HTMLAnchorElement>): void => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(to);
  };

  return (
    <a href={VIEW_HREF[to]} className={className} onClick={handleClick}>
      {children}
    </a>
  );
}
