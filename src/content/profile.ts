import type { SkillGroup, Work } from "../types/content";

// 3D のパネルと文字版ページの両方が参照する掲載内容。
// 片方だけ古くならないよう、文章やリンクの変更は必ずここで行う。

export const PROFILE = {
  name: "NIRANKEN",
  role: "Frontend / Backend / 3D Developer",
  intro: "React, Three.js, Flutter, NodeJS, Go を中心としたアプリ開発をよくしています。",
  learning: "興味のあることは隙間時間で習得を試みてます！",
  achievements: "(Flutterアプリのリリース / スクラムマスター資格取得 / ... )",
  tooling: "最近はClaude CodeやAntigravityなどのAIツールを活用して開発を進めています。",
} as const;

export const CONTACT_MESSAGE = "お仕事のご依頼・ご相談はお気軽にどうぞ。";

export const LINKS = {
  github: "https://github.com/NIRANKEN",
  misskey: "https://misskey.io/@niranken",
} as const;

export const WORKS: Work[] = [
  {
    title: "いくつかの3D Web開発案件に参画",
    description:
      "React + Three.js などを利用したいくつかのアプリ開発経験(建築系や3Dアノテーションなど)",
    tags: ["React", "Typescript", "Node.js", "Three.js", "React Three Fiber", "Playwright"],
    url: "https://prtimes.jp/main/html/rd/p/000000095.000031224.html",
    linkLabel: "関連記事を見る",
    featured: false,
  },
  {
    title: "旅日記あぷり",
    description: "Flutterを利用した旅日記アプリの開発 (Android, iOS, Web対応)",
    tags: ["Flutter", "Dart", "Firebase", "NodeJS", "GitHub Actions", "Claude Code", "Antigravity"],
    url: "https://purring-fuchsia-f01.notion.site/17a25270305480c287dac6c3e5bf9ce7?v=17a2527030548063b6a7000cb6418115&pvs=74",
    linkLabel: "アプリの紹介を見る",
    featured: true,
  },
  {
    title: "バックエンドもやります",
    description: "AIを活用したWebアプリのバックエンド開発経験など",
    tags: ["Go", "MySQL", "AWS", "Protobuf", "Bash", "Python", "Java"],
    url: LINKS.github,
    linkLabel: "GitHub を見る",
    featured: false,
  },
];

export const SKILLS: SkillGroup[] = [
  { category: "Frontend", items: ["React", "TypeScript", "Vite", "Flutter"] },
  { category: "3D / WebGL", items: ["Three.js", "React Three Fiber", "GLSL"] },
  {
    category: "Backend",
    items: ["NodeJS", "Go", "Python", "Firebase", "AWS", "SQL", "Bash"],
  },
  {
    category: "Tools",
    items: ["Git", "GitHub Actions", "Docker", "Linux", "Figma", "Claude Code", "Antigravity"],
  },
];
