export type ViewMode = "3d" | "text";

/** 3D の代わりに文字版を出す理由。unsupported は環境が非対応、failed は読み込みや描画の失敗 */
export type FallbackReason = "unsupported" | "failed";
