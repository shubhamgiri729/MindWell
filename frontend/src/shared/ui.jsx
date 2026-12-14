import React from "react";
import { ChevronRight } from "lucide-react";

/* ----------------------------------------------------------------------
   Shared UI styles
------------------------------------------------------------------------*/
export const Style = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;0,9..144,700;1,9..144,500&family=Manrope:wght@400;500;600;700;800&display=swap');

    .mw-root {
      --ink: #17231e;
      --ink-soft: #4c5b53;
      --paper: #f4f7f4;
      --paper-raised: #ffffff;
      --line: #dde5df;
      --pine: #22493d;
      --pine-deep: #14322a;
      --pine-tint: #e3ece6;
      --sage: #9db8a9;
      --ochre: #b9822f;
      --ochre-tint: #f4e9d6;
      --brick: #a5432f;
      --brick-tint: #f3e0da;
      --gold-line: #cf9c4d;

      font-family: 'Manrope', sans-serif;
      color: var(--ink);
      background: var(--paper);
    }

    .mw-root .font-display {
      font-family: 'Fraunces', serif;
    }

    .mw-serif-italic {
      font-family: 'Fraunces', serif;
      font-style: italic;
    }

    .mw-btn-primary {
      background: var(--pine);
      color: #f4f7f4;
      border: 1px solid var(--pine);
      transition: background .15s ease, transform .1s ease;
    }

    .mw-btn-primary:hover {
      background: var(--pine-deep);
    }

    .mw-btn-primary:active {
      transform: scale(0.98);
    }

    .mw-btn-ghost {
      background: transparent;
      color: var(--pine);
      border: 1px solid var(--line);
      transition: border-color .15s ease, background .15s ease;
    }

    .mw-btn-ghost:hover {
      border-color: var(--pine);
      background: var(--pine-tint);
    }

    .mw-card {
      background: var(--paper-raised);
      border: 1px solid var(--line);
      border-radius: 6px;
    }

    .mw-input {
      background: #fff;
      border: 1px solid var(--line);
      color: var(--ink);
      transition: border-color .15s ease;
    }

    .mw-input:focus {
      outline: none;
      border-color: var(--pine);
    }

    .mw-focus:focus-visible {
      outline: 2px solid var(--pine);
      outline-offset: 2px;
    }

    .mw-badge-low {
      background: #e2efe6;
      color: #1f6b45;
    }

    .mw-badge-moderate {
      background: var(--ochre-tint);
      color: #8a5f1f;
    }

    .mw-badge-high {
      background: var(--brick-tint);
      color: var(--brick);
    }

    .mw-nav-link {
      color: var(--ink-soft);
      border-bottom: 2px solid transparent;
    }

    .mw-nav-link.active {
      color: var(--pine-deep);
      border-bottom: 2px solid var(--gold-line);
    }

    .mw-nav-link:hover {
      color: var(--pine-deep);
    }

    .mw-scrollbar::-webkit-scrollbar {
      width: 6px;
      height: 6px;
    }

    .mw-scrollbar::-webkit-scrollbar-thumb {
      background: var(--sage);
      border-radius: 4px;
    }

    .mw-chip {
      border: 1px solid var(--line);
    }

    .mw-chip.selected {
      background: var(--pine);
      color: #fff;
      border-color: var(--pine);
    }

    @media (prefers-reduced-motion: reduce) {
      * {
        animation-duration: 0.001ms !important;
        transition-duration: 0.001ms !important;
      }
    }

    .mw-t-pine {
      color: var(--pine);
    }

    .mw-t-pine-deep {
      color: var(--pine-deep);
    }

    .mw-t-ink {
      color: var(--ink);
    }

    .mw-t-ink-soft {
      color: var(--ink-soft);
    }

    .mw-t-ochre {
      color: var(--ochre);
    }

    .mw-t-brick {
      color: var(--brick);
    }

    .mw-t-paper {
      color: var(--paper);
    }

    .mw-bg-pine {
      background: var(--pine);
    }

    .mw-bg-pine-deep {
      background: var(--pine-deep);
    }

    .mw-bg-pine-tint {
      background: var(--pine-tint);
    }

    .mw-bg-brick {
      background: var(--brick);
    }

    .mw-bg-brick-tint {
      background: var(--brick-tint);
    }

    .mw-bg-line {
      background: var(--line);
    }

    .mw-bg-paper-raised {
      background: var(--paper-raised);
    }

    .mw-b-line {
      border-color: var(--line);
    }

    .mw-b-pine {
      border-color: var(--pine);
    }

    .mw-divide-line > * + * {
      border-top: 1px solid var(--line);
    }
  `}</style>
);


/* ----------------------------------------------------------------------
   Risk levels

   Supports both:
   - Self-assessment values: Low / Moderate / High
   - RoBERTa stress classifier values: High/Severe Stress
------------------------------------------------------------------------*/
export const RISK = {
  "Low/No Stress": {
    label: "Low/No Stress",
    badge: "mw-badge-low",
    dot: "#1f6b45",
  },

  "Moderate Stress": {
    label: "Moderate Stress",
    badge: "mw-badge-moderate",
    dot: "#8a5f1f",
  },

  "High/Severe Stress": {
    label: "High/Severe Stress",
    badge: "mw-badge-high",
    dot: "#a5432f",
  },
};


/* ----------------------------------------------------------------------
   Mood scale
------------------------------------------------------------------------*/
export const MOOD_SCALE = [
  {
    value: 1,
    label: "Struggling",
  },
  {
    value: 2,
    label: "Low",
  },
  {
    value: 3,
    label: "Okay",
  },
  {
    value: 4,
    label: "Good",
  },
  {
    value: 5,
    label: "Great",
  },
];


/* ----------------------------------------------------------------------
   Assessment questions
------------------------------------------------------------------------*/
export const ASSESSMENT_QUESTIONS = [
  "Little interest or pleasure in doing things you usually enjoy",

  "Feeling down, low, or hopeless",

  "Trouble falling asleep, staying asleep, or sleeping too much",

  "Feeling tired or having little energy",

  "Poor appetite or overeating",

  "Trouble concentrating on classes, reading, or assignments",

  "Feeling anxious, on edge, or unable to stop worrying",

  "Feeling isolated or withdrawn from friends and family",

  "Thoughts that things would be easier if you weren't around",
];


/* ----------------------------------------------------------------------
   Assessment answer options
------------------------------------------------------------------------*/
export const ASSESSMENT_OPTIONS = [
  {
    value: 0,
    label: "Not at all",
  },

  {
    value: 1,
    label: "Several days",
  },

  {
    value: 2,
    label: "More than half the time",
  },

  {
    value: 3,
    label: "Nearly every day",
  },
];


/* ----------------------------------------------------------------------
   Client-side scoring helper

   This is only for optimistic/local preview.

   The actual assessment score should come from Django.
------------------------------------------------------------------------*/
export function scoreToRisk(score, max) {
  const pct = score / max;

  if (pct >= 0.6) {
    return "High";
  }

  if (pct >= 0.3) {
    return "Moderate";
  }

  return "Low";
}


/* ----------------------------------------------------------------------
   RiskBadge

   Handles:
   Low
   Moderate
   High
   High/Severe Stress
------------------------------------------------------------------------*/
export function RiskBadge({ level }) {
  const r = RISK[level];

  if (!r) {
    return (
      <span className="text-sm mw-t-ink-soft">
        —
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${r.badge}`}
    >
      <span
        className="w-1.5 h-1.5 rounded-full"
        style={{
          background: r.dot,
        }}
      />

      {r.label}
    </span>
  );
}


/* ----------------------------------------------------------------------
   Primary button
------------------------------------------------------------------------*/
export function PrimaryButton({
  children,
  onClick,
  className = "",
  type = "button",
  disabled,
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`mw-btn-primary mw-focus px-5 py-2.5 rounded-sm text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    >
      {children}
    </button>
  );
}


/* ----------------------------------------------------------------------
   Ghost button
------------------------------------------------------------------------*/
export function GhostButton({
  children,
  onClick,
  className = "",
}) {
  return (
    <button
      onClick={onClick}
      className={`mw-btn-ghost mw-focus px-5 py-2.5 rounded-sm text-sm font-semibold inline-flex items-center justify-center gap-2 ${className}`}
    >
      {children}
    </button>
  );
}


/* ----------------------------------------------------------------------
   Section label
------------------------------------------------------------------------*/
export function SectionLabel({ children }) {
  return (
    <p className="text-sm font-semibold tracking-wide mw-t-pine mb-2">
      {children}
    </p>
  );
}


/* ----------------------------------------------------------------------
   Page header
------------------------------------------------------------------------*/
export function PageHeader({
  eyebrow,
  title,
  subtitle,
}) {
  return (
    <div className="mb-8">
      {eyebrow && (
        <SectionLabel>
          {eyebrow}
        </SectionLabel>
      )}

      <h1 className="font-display text-3xl mw-t-pine-deep">
        {title}
      </h1>

      {subtitle && (
        <p className="mw-t-ink-soft mt-2 max-w-xl">
          {subtitle}
        </p>
      )}
    </div>
  );
}


/* ----------------------------------------------------------------------
   Chevron
------------------------------------------------------------------------*/
export function InlineChevron() {
  return <ChevronRight size={13} />;
}