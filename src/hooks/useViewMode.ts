import { useCallback, useEffect, useState } from "react";

export type ViewMode = "3d" | "text";

export const VIEW_HREF: Record<ViewMode, string> = {
  "3d": "/",
  text: "/?view=text",
};

export function getViewMode(): ViewMode {
  return new URLSearchParams(window.location.search).get("view") === "text" ? "text" : "3d";
}

export interface ViewModeState {
  view: ViewMode;
  navigate: (next: ViewMode) => void;
}

/** 3D と文字版のどちらを表示するかを URL (`?view=text`) と同期するフック */
export function useViewMode(): ViewModeState {
  const [view, setView] = useState<ViewMode>(getViewMode);

  useEffect(() => {
    const onPopState = (): void => setView(getViewMode());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = useCallback((next: ViewMode): void => {
    window.history.pushState(null, "", VIEW_HREF[next]);
    setView(next);
  }, []);

  return { view, navigate };
}
