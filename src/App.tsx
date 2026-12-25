import { Suspense, lazy, useEffect, useRef } from "react";
import type { ReactElement } from "react";
import { Canvas } from "@react-three/fiber";
import SceneRoot from "./scene/SceneRoot";
import PanelOverlay from "./panels/PanelOverlay";
import HelpButton from "./panels/HelpButton";
import ResetButton from "./panels/ResetButton";
import NavigationMenu from "./panels/NavigationMenu";
import CreditButton from "./panels/CreditButton";
import SceneToggle from "./panels/SceneToggle";
import SceneTransitionOverlay from "./panels/SceneTransitionOverlay";
import TextViewLink from "./panels/TextViewLink";
import { DevHud } from "./scene/DevTools";
import { SCENE_INITIAL_ORIENTATION } from "./types/sections";
import { usePortfolioStore } from "./store/usePortfolioStore";
import type { ViewMode } from "./types/view";
import LoadingScreen from "./view/LoadingScreen";

// VIRTUAL シーンはモジュール読み込み時に約18MBの素材を preload するため、
// 実際に表示するときだけ読み込む
const VtuberSceneRoot = lazy(() => import("./scene/vtuber/VtuberSceneRoot"));

// ─── App ──────────────────────────────────────────────────────────────────────
interface Props {
  onNavigate: (next: ViewMode) => void;
  /** 文字版から切り替えて表示したとき true。フォーカスを 3D 側へ移す */
  focusOnMount?: boolean;
}

export default function App({ onNavigate, focusOnMount = false }: Props): ReactElement {
  const currentScene = usePortfolioStore((s) => s.currentScene);
  const setActiveSection = usePortfolioStore((s) => s.setActiveSection);
  const initialPos = SCENE_INITIAL_ORIENTATION[currentScene].position;
  const containerRef = useRef<HTMLDivElement>(null);

  // 文字版へ移るときにパネルを閉じる。開いたままだと、戻ったときにカメラだけが初期位置になる
  useEffect(() => () => setActiveSection(null), [setActiveSection]);

  useEffect(() => {
    if (focusOnMount) containerRef.current?.focus();
  }, [focusOnMount]);

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label="3Dの部屋"
      tabIndex={-1}
      style={{ width: "100vw", height: "100vh", position: "relative", outline: "none" }}
    >
      <Suspense fallback={<LoadingScreen />}>
        <Canvas
          // three r186 で PCFSoftShadowMap が廃止され、R3F の既定（shadows=true → soft）は
          // 警告付きで PCFShadowMap にフォールバックするため、最初から PCFShadowMap を指定する
          shadows="percentage"
          camera={{ fov: 60, near: 0.01, far: 100, position: initialPos }}
          gl={{ antialias: true }}
        >
          <Suspense fallback={null}>
            {currentScene === "real" ? <SceneRoot /> : <VtuberSceneRoot />}
          </Suspense>
        </Canvas>
      </Suspense>

      {/* シーン切り替えトグル: 画面上部中央に配置 */}
      <SceneToggle />
      {/* シーン切り替えトランジション演出 */}
      <SceneTransitionOverlay />
      {/* PanelOverlayはCanvas外に配置してHTMLとして自由にスタイリング可能にする */}
      <PanelOverlay />
      {/* ヘルプボタン: 左下に固定表示 */}
      <HelpButton />
      {/* リセットボタン: ヘルプボタンの上に表示 */}
      <ResetButton />
      {/* クレジットボタン: 右下に表示 */}
      <CreditButton />
      {/* ナビゲーションメニュー: 左上に表示 */}
      <NavigationMenu />
      {/* 文字版への入口: 右上に表示 */}
      <TextViewLink onNavigate={onNavigate} />
      {/* 開発環境のみ: カメラ座標 HUD */}
      <DevHud />
    </div>
  );
}
