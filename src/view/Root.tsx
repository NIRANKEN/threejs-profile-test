import { Suspense, lazy, useState } from "react";
import type { ReactElement } from "react";
import { useViewMode } from "../hooks/useViewMode";
import TextPage from "../text/TextPage";
import ErrorBoundary from "./ErrorBoundary";
import LoadingScreen from "./LoadingScreen";
import { isWebGLAvailable } from "./webgl";

// three.js を含む 3D 側は、文字版だけを見る人に読み込ませない
const App = lazy(() => import("../App"));

/** 3D と文字版の切り替え。3D を表示できないときは文字版を出す */
export default function Root(): ReactElement {
  const { view, hasSwitched, navigate } = useViewMode();
  const [webglAvailable] = useState(isWebGLAvailable);

  if (!webglAvailable) return <TextPage fallbackReason="unsupported" />;
  if (view === "text") return <TextPage onNavigate={navigate} focusOnMount={hasSwitched} />;

  return (
    <ErrorBoundary fallback={<TextPage fallbackReason="failed" focusOnMount={hasSwitched} />}>
      <Suspense fallback={<LoadingScreen />}>
        <App onNavigate={navigate} focusOnMount={hasSwitched} />
      </Suspense>
    </ErrorBoundary>
  );
}
