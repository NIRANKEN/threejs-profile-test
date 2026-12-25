import { WORKS } from "../content/profile";

export default function WorksPanel() {
  return (
    <div className="panel-content">
      <h2 className="panel-title">Works</h2>
      <div className="panel-works">
        {WORKS.map((work) => (
          <a
            key={work.title}
            href={work.url}
            target="_blank"
            rel="noreferrer"
            className="panel-work-card"
          >
            <h3 className="panel-work-title">{work.title}</h3>
            <p className="panel-work-desc">{work.description}</p>
            <div className="panel-skill-tags">
              {work.tags.map((tag) => (
                <span key={tag} className="panel-tag">
                  {tag}
                </span>
              ))}
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
