import { useEffect, useRef, useState } from "react";
import { GLOSSARY } from "../pages/Overview";

interface Props {
  // The glossary entry id (e.g. "display_priority", "honesty_layer").
  term: string;
  // Optional inline label override — pass the visible text the ? sits next to. Used only for ARIA.
  label?: string;
}

// Tiny ? superscript next to a label. Hover (after 300ms) shows the glossary's first sentence;
// click navigates to Overview and scrolls to the matching glossary anchor.
export default function TermHelp({ term, label }: Props) {
  const entry = GLOSSARY.find((g) => g.id === term);
  const [open, setOpen] = useState(false);
  const enterTimer = useRef<number | null>(null);
  const wrapRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  if (!entry) {
    // Render nothing if the term isn't in the glossary (dev catch).
    if (typeof window !== "undefined") {
      console.warn(`[TermHelp] unknown glossary term: ${term}`);
    }
    return null;
  }

  const firstSentence = entry.body.split(/(?<=[.?!])\s+/)[0];

  const onEnter = () => {
    if (enterTimer.current) window.clearTimeout(enterTimer.current);
    enterTimer.current = window.setTimeout(() => setOpen(true), 300);
  };
  const onLeave = () => {
    if (enterTimer.current) window.clearTimeout(enterTimer.current);
    setOpen(false);
  };

  const goToGlossary = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setOpen(false);
    window.location.hash = `#/overview`;
    // Wait a beat for the page to render before scrolling to the anchor.
    window.setTimeout(() => {
      const el = document.getElementById(`gloss-${entry.id}`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        // Trigger :target by re-setting the hash sub-anchor.
        window.history.replaceState(null, "", `#/overview#gloss-${entry.id}`);
      }
    }, 80);
  };

  return (
    <span
      ref={wrapRef}
      className="term-help"
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
    >
      <button
        type="button"
        className="term-help-button"
        onClick={goToGlossary}
        aria-label={`What is ${label || entry.term}?`}
        title={`What is ${label || entry.term}?`}
      >
        ?
      </button>
      {open && (
        <span className="term-help-popover" role="tooltip">
          <span className="term-help-term">{entry.term}</span>
          <span className="term-help-body">{firstSentence}</span>
          <button
            type="button"
            className="term-help-more"
            onMouseDown={(e) => e.preventDefault()}
            onClick={goToGlossary}
          >
            More on Overview →
          </button>
        </span>
      )}
    </span>
  );
}
