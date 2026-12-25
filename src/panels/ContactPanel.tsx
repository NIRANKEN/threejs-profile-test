import { CONTACT_MESSAGE, LINKS } from "../content/profile";

export default function ContactPanel() {
  return (
    <div className="panel-content">
      <h2 className="panel-title">Contact</h2>
      <p className="panel-bio">{CONTACT_MESSAGE}</p>
      <div className="panel-contact-list">
        <a href={LINKS.github} target="_blank" rel="noreferrer" className="panel-contact-item">
          <img src="/images/github.png" alt="GitHub" className="panel-contact-icon-img" />
          <span>GitHub</span>
        </a>
        <a href={LINKS.misskey} target="_blank" rel="noreferrer" className="panel-contact-item">
          <img src="/images/misskey.png" alt="Misskey" className="panel-contact-icon-img" />
          <span>Misskey</span>
        </a>
      </div>
    </div>
  );
}
