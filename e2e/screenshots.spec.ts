import { test, expect } from "@playwright/test";
import { disableWebGL, waitForScene, setActiveSection, waitForTransitionDone } from "./helpers";
import type { RealSectionId, VtuberSectionId } from "../src/types/sections";

// ─── PRレビュー用の主要画面スクリーンショット撮影 ────────────────────────────
// アサーションではなく、S3アップロード（CI専用ステップ）の入力となる静止画を
// e2e-screenshots/ に書き出すのが目的。ここではアップロードは行わない。

const SCREENSHOT_DIR = "e2e-screenshots";

const REAL_SECTIONS: { id: RealSectionId; heading: string }[] = [
  { id: "profile", heading: "Profile" },
  { id: "skills", heading: "Skills" },
  { id: "works", heading: "Works" },
  { id: "contact", heading: "Contact" },
];

const VIRTUAL_SECTIONS: { id: VtuberSectionId; heading: string }[] = [
  { id: "profile", heading: "🏔️ Profile" },
  { id: "works", heading: "🎬 Activities & Works" },
  { id: "guidelines", heading: "📜 Guidelines" },
  { id: "links", heading: "🔗 Links & Channels" },
  { id: "contact", heading: "Contact" },
];

test("REAL シーンの主要画面をスクリーンショットする", async ({ page }) => {
  await page.goto("/");
  await waitForScene(page);
  await page.screenshot({ path: `${SCREENSHOT_DIR}/real-initial.png` });

  for (const section of REAL_SECTIONS) {
    await setActiveSection(page, section.id);
    await waitForTransitionDone(page);
    await expect(page.getByRole("heading", { name: section.heading })).toBeVisible();
    await page.screenshot({ path: `${SCREENSHOT_DIR}/real-${section.id}.png` });
  }
});

test("VIRTUAL シーンの主要画面をスクリーンショットする", async ({ page }) => {
  await page.goto("/?scene=virtual");
  await waitForScene(page);
  await page.screenshot({ path: `${SCREENSHOT_DIR}/virtual-initial.png` });

  for (const section of VIRTUAL_SECTIONS) {
    await setActiveSection(page, section.id);
    await waitForTransitionDone(page);
    await expect(page.getByRole("heading", { name: section.heading })).toBeVisible();
    await page.screenshot({ path: `${SCREENSHOT_DIR}/virtual-${section.id}.png` });
  }
});

const PHONE = { width: 390, height: 844 };

test("文字版ページをスクリーンショットする", async ({ page }) => {
  // 日本語の Web フォントを読み終えてから撮る
  await page.goto("/?view=text", { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { name: "作品と仕事" })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `${SCREENSHOT_DIR}/text-pc.png`, fullPage: true });

  await page.setViewportSize(PHONE);
  await page.screenshot({ path: `${SCREENSHOT_DIR}/text-phone.png`, fullPage: true });
});

test("WebGL を使えない環境の表示をスクリーンショットする", async ({ page }) => {
  await disableWebGL(page);
  await page.setViewportSize(PHONE);
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.getByRole("status")).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `${SCREENSHOT_DIR}/text-fallback-phone.png` });
});

test("3D の読み込みに失敗したときの表示をスクリーンショットする", async ({ page }) => {
  await page.route("**/models/room.glb", (route) => route.abort());
  await page.setViewportSize(PHONE);
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.getByRole("status")).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `${SCREENSHOT_DIR}/text-failed-phone.png` });
});

test("文字版への入口をスクリーンショットする", async ({ page }) => {
  await page.goto("/");
  await waitForScene(page);
  // 部屋のモデルを読み終えて描画されるまで待つ
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(2_000);
  // 開発時だけ出るカメラ座標の表示が入口に重なるため隠す
  await page.addStyleTag({ content: ".dev-hud { visibility: hidden; }" });
  await page.screenshot({ path: `${SCREENSHOT_DIR}/real-text-link-pc.png` });

  await page.setViewportSize(PHONE);
  await page.screenshot({ path: `${SCREENSHOT_DIR}/real-text-link-phone.png` });
});
