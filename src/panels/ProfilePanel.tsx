import { LINKS, PROFILE } from "../content/profile";

export default function ProfilePanel() {
  return (
    <div className="panel-content">
      <h2 className="panel-title">Profile</h2>
      <img src="/images/niranken_prof.jpg" alt="NIRANKEN" className="panel-avatar" />
      <p className="panel-name">{PROFILE.name}</p>
      <p className="panel-role">{PROFILE.role}</p>
      <p className="panel-bio">
        {PROFILE.intro}
        <br />
        {PROFILE.learning}
        <br />
        {PROFILE.achievements}
        <br />
        {PROFILE.tooling}
      </p>
      <div className="panel-links">
        <a
          href={LINKS.github}
          target="_blank"
          rel="noreferrer"
          className="panel-link-icon"
          aria-label="GitHub"
          title="GitHub"
        >
          <img src="/images/github.png" alt="" />
        </a>
        <a
          href={LINKS.misskey}
          target="_blank"
          rel="noreferrer"
          className="panel-link-icon"
          aria-label="Misskey"
          title="Misskey"
        >
          <img src="/images/misskey.png" alt="" />
        </a>
      </div>
    </div>
  );
}
