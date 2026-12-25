import type { ReactElement } from "react";

export default function LoadingScreen(): ReactElement {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#0f0f14",
        color: "white",
        fontSize: "1.2rem",
        letterSpacing: "0.05em",
      }}
    >
      Loading...
    </div>
  );
}
