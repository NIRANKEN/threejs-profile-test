import { useEffect, useLayoutEffect, useRef } from "react";
import type { ReactElement } from "react";
import { CONTACT_MESSAGE, LINKS, PROFILE, SKILLS, WORKS } from "../content/profile";
import { getInitialScene } from "../store/usePortfolioStore";
import type { FallbackReason, ViewMode } from "../types/view";
import ViewLink from "../view/ViewLink";
import RoomIllustration from "./RoomIllustration";
import "./TextPage.css";

const FONT_URL =
  "https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@400;500;700&display=swap";

const NAV_ITEMS = [
  { href: "#works", label: "作品" },
  { href: "#skills", label: "スキル" },
  { href: "#profile", label: "プロフィール" },
  { href: "#contact", label: "連絡先" },
];

const FALLBACK_MESSAGE: Record<FallbackReason, string> = {
  unsupported: "お使いの環境では3Dを表示できないため、文字版を表示しています。",
  failed: "3Dをうまく表示できなかったため、文字版を表示しています。",
};

const ORDERED_WORKS = [...WORKS].sort((a, b) => Number(b.featured) - Number(a.featured));

interface Props {
  /** 3D の代わりに文字版を出しているときの理由 */
  fallbackReason?: FallbackReason;
  /** 渡されたときだけ 3D への入口を出す */
  onNavigate?: (next: ViewMode) => void;
  /** 3D から切り替えて表示したとき true。フォーカスを見出しへ移す */
  focusOnMount?: boolean;
}

function TagList({ items }: { items: string[] }): ReactElement {
  return (
    <ul className="text-page__tags">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

function FallbackNotice({ reason }: { reason: FallbackReason }): ReactElement {
  return (
    <div className="text-page__notice">
      <p role="status">
        {FALLBACK_MESSAGE[reason]}
        {getInitialScene() === "real"
          ? "内容は同じです。"
          : "VIRTUALの部屋には文字版がないため、REALの内容です。"}
      </p>
      {reason === "failed" && (
        <button type="button" onClick={() => window.location.reload()}>
          もう一度試す
        </button>
      )}
    </div>
  );
}

/** 3D を使わずに同じ内容を読める文字版ページ */
export default function TextPage({
  fallbackReason,
  onNavigate,
  focusOnMount = false,
}: Props): ReactElement {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    // 3D 表示は画面固定でスクロールを止めているため、文字版の間だけ解除する
    document.documentElement.dataset.view = "text";
    if (window.location.hash) {
      document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
    }
    return () => {
      delete document.documentElement.dataset.view;
    };
  }, []);

  useEffect(() => {
    if (focusOnMount) headingRef.current?.focus();
  }, [focusOnMount]);

  return (
    <div className="text-page">
      <link rel="stylesheet" href={FONT_URL} />
      {fallbackReason && <FallbackNotice reason={fallbackReason} />}
      <header className="text-page__inner text-page__header">
        <span className="text-page__brand">{PROFILE.name}</span>
        <nav className="text-page__nav" aria-label="ページ内">
          {NAV_ITEMS.map(({ href, label }) => (
            <a key={href} href={href}>
              {label}
            </a>
          ))}
        </nav>
      </header>
      <main>
        <section className="text-page__inner text-page__hero">
          <div className="text-page__hero-text">
            <h1 ref={headingRef} tabIndex={-1}>
              {PROFILE.name}
            </h1>
            <p className="text-page__role">{PROFILE.role}</p>
            <p className="text-page__lead">{PROFILE.intro}</p>
            <div className="text-page__actions">
              <a href="#contact" className="text-page__btn text-page__btn--primary">
                仕事の相談をする
              </a>
              {onNavigate && (
                <ViewLink to="3d" onNavigate={onNavigate} className="text-page__btn">
                  3Dの部屋へ
                </ViewLink>
              )}
            </div>
          </div>
          <div className="text-page__art">
            <RoomIllustration />
          </div>
        </section>

        <section id="works" className="text-page__band">
          <div className="text-page__inner">
            <h2>作品と仕事</h2>
            <div className="text-page__cards">
              {ORDERED_WORKS.map((work) => (
                <article key={work.title} className="text-page__card">
                  <h3>{work.title}</h3>
                  <p>{work.description}</p>
                  <TagList items={work.tags} />
                  <a href={work.url} target="_blank" rel="noreferrer">
                    {work.linkLabel}
                  </a>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="skills">
          <div className="text-page__inner">
            <h2>スキル</h2>
            {SKILLS.map(({ category, items }) => (
              <div key={category} className="text-page__skill">
                <h3>{category}</h3>
                <TagList items={items} />
              </div>
            ))}
          </div>
        </section>

        <section id="profile" className="text-page__band">
          <div className="text-page__inner text-page__profile">
            <img
              src="/images/niranken_prof.jpg"
              alt="山の渓谷で岩の上に立つ NIRANKEN"
              width={260}
              height={260}
            />
            <div>
              <h2>プロフィール</h2>
              <p>
                {PROFILE.learning}
                <br />
                {PROFILE.achievements}
              </p>
              <p>{PROFILE.tooling}</p>
            </div>
          </div>
        </section>

        <section id="contact" className="text-page__contact">
          <div className="text-page__inner">
            <div>
              <h2>連絡先</h2>
              <p>{CONTACT_MESSAGE}</p>
            </div>
            <div className="text-page__actions">
              <a
                href={LINKS.github}
                target="_blank"
                rel="noreferrer"
                className="text-page__btn text-page__btn--light"
              >
                GitHub
              </a>
              <a
                href={LINKS.misskey}
                target="_blank"
                rel="noreferrer"
                className="text-page__btn text-page__btn--light"
              >
                Misskey
              </a>
            </div>
          </div>
        </section>
      </main>
      <footer className="text-page__inner text-page__footer">
        <span>© {PROFILE.name}</span>
        {onNavigate && (
          <ViewLink to="3d" onNavigate={onNavigate} className="text-page__footer-link">
            3Dの部屋で見る
          </ViewLink>
        )}
      </footer>
    </div>
  );
}
