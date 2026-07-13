import { useState } from "react";
import { FINDING_CARDS, type FindingCard } from "../data/findings";
import { navigate } from "../router";

type GroupKey = "all" | "framing" | "pattern";

const FILTERS: Array<{ key: GroupKey; label: string }> = [
  { key: "all", label: "All" },
  { key: "framing", label: "Strategic framings" },
  { key: "pattern", label: "Architectural patterns" },
];

export default function FindingsSection() {
  const [filter, setFilter] = useState<GroupKey>("all");
  const cards = filter === "all" ? FINDING_CARDS : FINDING_CARDS.filter((c) => c.group === filter);

  return (
    <section className="ov-section findings-section">
      <div className="ov-section-head">
        <h2>Findings &amp; insights</h2>
        <p className="ov-section-help">
          Curated claims from the structured competitive study. Each card cites its source in the
          corpus and links to the underlying data — open the linked page to see the evidence.
          Strategic framings come from the findings memo; architectural patterns from the
          integration-graph authoring log.
        </p>
      </div>

      <div className="findings-filter">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            className={`findings-filter-btn ${filter === f.key ? "active" : ""}`}
            onClick={() => setFilter(f.key)}
          >
            {f.label}
            <span className="findings-filter-count mono">
              {f.key === "all"
                ? FINDING_CARDS.length
                : FINDING_CARDS.filter((c) => c.group === f.key).length}
            </span>
          </button>
        ))}
      </div>

      <div className="findings-grid">
        {cards.map((c) => (
          <Card key={c.id} card={c} />
        ))}
      </div>
    </section>
  );
}

function Card({ card }: { card: FindingCard }) {
  return (
    <article className={`finding-card group-${card.group}`}>
      <div className="finding-card-group mono">
        {card.group === "framing" ? "Strategic framing" : "Architectural pattern"}
      </div>
      <h3 className="finding-card-claim">{card.claim}</h3>
      <p className="finding-card-body">{card.body}</p>

      {card.bullets && card.bullets.length > 0 && (
        <ol className="finding-card-bullets">
          {card.bullets.map((b, i) => (
            <li key={i} className="finding-card-bullet">
              {b.heading && <span className="finding-bullet-heading">{b.heading}</span>}
              <span className="finding-bullet-body">{b.body}</span>
              {b.links && b.links.length > 0 && (
                <span className="finding-bullet-links">
                  {b.links.map((l, j) => (
                    <button
                      key={j}
                      className="finding-link-chip inline"
                      onClick={() => navigate(l.route)}
                      title={l.label}
                    >
                      {l.label} →
                    </button>
                  ))}
                </span>
              )}
            </li>
          ))}
        </ol>
      )}

      <div className="finding-card-source mono">{card.source}</div>
      {card.links.length > 0 && (
        <div className="finding-card-links">
          {card.links.map((l, i) => (
            <button
              key={i}
              className="finding-link-chip"
              onClick={() => navigate(l.route)}
              title={l.label}
            >
              {l.label} →
            </button>
          ))}
        </div>
      )}
    </article>
  );
}
