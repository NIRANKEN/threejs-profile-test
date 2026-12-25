import { Suspense, lazy, useState } from "react";
import { useViewMode } from "../hooks/useViewMode";
import TextPage from "../text/TextPage";
import ErrorBoundary from "./ErrorBoundary";
import LoadingScreen from "./LoadingScreen";
import { isWebGLAvailable } from "./webgl";

// three.js を含む 3D 側は、文字版だけを見る人に読み込ませない
const App = lazy(() => import("../App"));

/** 3D と文字版の切り替え。3D を表示できない環境では文字版を出す */
export default function Root() {
  const { view, navigate } = useViewMode();
  const [webglAvailable] = useState(isWebGLAvailable);

  if (!webglAvailable) return <TextPage is3dUnavailable />;
  if (view === "text") return <TextPage onNavigate={navigate} />;

  return (
    <ErrorBoundary fallback={<TextPage is3dUnavailable />}>
      <Suspense fallback={<LoadingScreen />}>
        <App onNavigate={navigate} />
      </Suspense>
    </ErrorBoundary>
  );
}
