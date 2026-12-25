import { useCallback, useEffect, useState } from "react";
import type { ViewMode } from "../types/view";

export const VIEW_HREF: Record<ViewMode, string> = {
  "3d": "/",
  text: "/?view=text",
};

export function getViewMode(): ViewMode {
  return new URLSearchParams(window.location.search).get("view") === "text" ? "text" : "3d";
}

interface ViewState {
  view: ViewMode;
  /** 最初の表示のあとに切り替わったか。切り替え先へフォーカスを移すかの判断に使う */
  hasSwitched: boolean;
}

export interface ViewModeResult extends ViewState {
  navigate: (next: ViewMode) => void;
}

/** 3D と文字版のどちらを表示するかを URL (`?view=text`) と同期するフック */
export function useViewMode(): ViewModeResult {
  const [state, setState] = useState<ViewState>(() => ({
    view: getViewMode(),
    hasSwitched: false,
  }));

  const syncWithUrl = useCallback((): void => {
    const view = getViewMode();
    // ページ内リンク（#works など）でも popstate は起きるため、表示が変わらないときは何もしない
    setState((prev) => (prev.view === view ? prev : { view, hasSwitched: true }));
  }, []);

  useEffect(() => {
    window.addEventListener("popstate", syncWithUrl);
    return () => window.removeEventListener("popstate", syncWithUrl);
  }, [syncWithUrl]);

  const navigate = useCallback(
    (next: ViewMode): void => {
      window.history.pushState(null, "", VIEW_HREF[next]);
      syncWithUrl();
    },
    [syncWithUrl],
  );

  return { ...state, navigate };
}
