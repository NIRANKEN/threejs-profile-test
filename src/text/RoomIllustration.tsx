import type { ReactElement } from "react";

/** 3D の部屋を簡略化したイラスト */
export default function RoomIllustration(): ReactElement {
  return (
    <svg
      viewBox="0 0 640 520"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="3Dの部屋のイラスト"
    >
      <rect width="640" height="520" fill="#1d1d33" />
      <path d="M0 380 640 380 640 520 0 520Z" fill="#2c2440" />
      <path d="M0 372h640v10H0z" fill="#12121f" />
      <path d="M60 70h170v190H60z" fill="#0f0f1c" />
      <path d="M70 80h150v170H70z" fill="#24407a" />
      <path d="M70 250V196l44-54 30 34 26-24 50 60v38z" fill="#15264d" />
      <circle cx="184" cy="112" r="12" fill="#e9ecff" />
      <path d="M141 80h8v170h-8z" fill="#0f0f1c" />
      <path d="M300 92l24-14 24 14v28l-24 14-24-14z" fill="#6f7bff" />
      <path d="M352 92l24-14 24 14v28l-24 14-24-14z" fill="#a06bff" />
      <path d="M326 138l24-14 24 14v28l-24 14-24-14z" fill="#8fd0ff" />
      <path d="M262 236h196v116H262z" fill="#0b0b16" />
      <path d="M270 244h180v100H270z" fill="#3a49d6" />
      <path d="M286 262h74v8h-74zM286 280h110v8H286zM286 298h52v8h-52z" fill="#cfd5ff" />
      <path d="M400 300h34v28h-34z" fill="#8fd0ff" />
      <path d="M350 352h20v22h-20z" fill="#0b0b16" />
      <path d="M226 374h300v14H226z" fill="#7a5644" />
      <path d="M226 388h300v6H226z" fill="#573b2f" />
      <path d="M238 394h14v90h-14zM500 394h14v90h-14z" fill="#573b2f" />
      <path d="M452 402h40v80h-40z" fill="#0b0b16" />
      <circle cx="472" cy="424" r="11" fill="#a06bff" />
      <circle cx="472" cy="456" r="11" fill="#6f7bff" />
      <path d="M290 364h48v10h-48z" fill="#4a4f7d" />
      <path d="M548 210h72v8h-72z" fill="#7a5644" />
      <path d="M558 162h12v48h-12z" fill="#e6b45c" />
      <path d="M572 170h10v40h-10z" fill="#8fd0ff" />
      <path d="M584 158h14v52h-14z" fill="#d9dcf5" />
      <path d="M20 402h176v64H20z" fill="#7a5644" />
      <path d="M20 384h176v44H20z" fill="#4d5bd8" />
      <path d="M28 372h52v26H28z" fill="#e9ecff" />
      <path d="M20 428h176v8H20z" fill="#3540a3" />
    </svg>
  );
}
