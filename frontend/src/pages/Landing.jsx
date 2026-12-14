import React from "react";
import { Leaf, Brain, Users, ShieldCheck } from "lucide-react";
import { Style, PrimaryButton } from "../shared/ui";

/** Public first page (from welllmind_dj). "Enter MindWell" opens the login/sign-up screen. */
const FEATURES = [
  [Brain, "AI-assisted support", "Talk things through any time, with guidance that points you to real help when it matters."],
  [Users, "Counselor connection", "Book time with a counselor, or ask for urgent support in one tap."],
  [ShieldCheck, "Privacy-focused", "Counselors see risk levels only — never your journal or chat."],
];

export default function Landing({ onEnter }) {
  return (
    <div className="mw-root min-h-screen">
      <Style />
      <div className="max-w-5xl mx-auto px-6 py-16">
        <div className="flex items-center gap-2">
          <Leaf size={22} className="mw-t-pine" />
          <span className="font-display text-xl mw-t-pine-deep">MindWell</span>
        </div>
        <div className="max-w-2xl py-16">
          <h1 className="font-display text-5xl mw-t-pine-deep leading-tight">Digital mental health &amp; psychological support</h1>
          <p className="mt-5 text-lg mw-t-ink-soft">
            A student-focused space for mood tracking, self-assessment, AI-assisted support and connection to counselors.
          </p>
          <PrimaryButton className="mt-8" onClick={onEnter}>Enter MindWell</PrimaryButton>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {FEATURES.map(([Icon, title, body]) => (
            <div key={title} className="mw-card p-6">
              <Icon size={22} className="mw-t-pine" />
              <h3 className="font-display text-lg mw-t-pine-deep mt-3">{title}</h3>
              <p className="text-sm mw-t-ink-soft mt-1">{body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
