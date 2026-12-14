import React, { useEffect, useState } from "react";
import { ChevronLeft } from "lucide-react";
import { PageHeader, PrimaryButton, GhostButton, RiskBadge, ASSESSMENT_QUESTIONS, ASSESSMENT_OPTIONS } from "../../shared/ui";
import { submitAssessment, getLatestAssessment } from "../../api/studentApi";

/**
 * pages/student/Assessment.jsx
 *
 * 9-question self-assessment stepper. IMPORTANT: the risk level shown here
 * always comes back from POST /api/assessment — it is never computed in
 * this component. The backend is the only place score -> risk happens, so
 * a student can't tamper with their own risk level client-side (this is
 * called out explicitly in the spec, since Member 3's counselor queue
 * needs to trust this number).
 *
 * `onComplete(result)` is an optional hook for anything outside Student
 * Core that wants to react to a finished assessment — no-op by default.
 */
export default function Assessment({ onComplete = () => {} }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [loadingLatest, setLoadingLatest] = useState(true);

  // Show the most recent result on load, if the student already has one,
  // instead of always starting from question 1.
  useEffect(() => {
    let cancelled = false;
    getLatestAssessment()
      .then((data) => { if (!cancelled && data) setResult(data); })
      .catch(() => { /* fine to just start fresh if this fails */ })
      .finally(() => { if (!cancelled) setLoadingLatest(false); });
    return () => { cancelled = true; };
  }, []);

  const choose = async (value) => {
    const next = { ...answers, [step]: value };
    setAnswers(next);

    if (step < ASSESSMENT_QUESTIONS.length - 1) {
      setStep(step + 1);
      return;
    }

    // Last question answered — submit to the server for scoring.
    const orderedAnswers = ASSESSMENT_QUESTIONS.map((_, i) => next[i]);
    setSubmitting(true);
    setSubmitError("");
    try {
      const serverResult = await submitAssessment(orderedAnswers);
      setResult(serverResult);
      onComplete(serverResult);
    } catch (err) {
      setSubmitError(err.message || "Couldn't submit your assessment — please try again.");
      // let them retry from the last question rather than losing all answers
      setStep(ASSESSMENT_QUESTIONS.length - 1);
    } finally {
      setSubmitting(false);
    }
  };

  const restart = () => { setStep(0); setAnswers({}); setResult(null); setSubmitError(""); };

  if (loadingLatest) {
    return (
      <div>
        <PageHeader eyebrow="Self-assessment" title="Over the last two weeks" />
        <p className="text-sm mw-t-ink-soft">Loading…</p>
      </div>
    );
  }

  if (result) {
    return (
      <div>
        <PageHeader eyebrow="Self-assessment" title="Here's what this check-in shows" />
        <div className="mw-card p-8 max-w-lg">
          <p className="text-xs font-semibold mw-t-ink-soft mb-2">Result</p>
          <RiskBadge level={result.risk_level} />
          <p className="text-sm mw-t-ink-soft mt-4 leading-relaxed">
            {result.risk_level === "High" &&
              "Several answers suggest you're under significant strain right now. We've let your assigned counselor know so they can reach out — and you can message one directly any time."}
            {result.risk_level === "Moderate" &&
              "Some patterns worth keeping an eye on. Consider booking time with a counselor before things build up further."}
            {result.risk_level === "Low" &&
              "Your answers suggest things are relatively steady right now. Keep up your check-ins so the picture stays accurate."}
          </p>
          <div className="flex gap-3 mt-6">
            <PrimaryButton onClick={restart}>Retake assessment</PrimaryButton>
            <GhostButton onClick={() => {}}>View recommendations</GhostButton>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        eyebrow="Self-assessment"
        title="Over the last two weeks"
        subtitle="Answer honestly — there's no wrong response, and nothing here is shared without your risk level being reviewed by a counselor."
      />
      <div className="mw-card p-8 max-w-xl">
        <div className="flex items-center gap-2 mb-6">
          {ASSESSMENT_QUESTIONS.map((_, i) => (
            <div key={i} className={`h-1 flex-1 rounded-full ${i <= step ? "mw-bg-pine" : "mw-bg-line"}`} />
          ))}
        </div>
        <p className="text-xs font-semibold mw-t-ochre mb-2">
          Question {step + 1} of {ASSESSMENT_QUESTIONS.length}
        </p>
        <p className="font-display text-xl mw-t-pine-deep mb-6 leading-snug">{ASSESSMENT_QUESTIONS[step]}</p>

        {submitError && <p className="text-sm mw-t-brick mb-4">{submitError}</p>}

        <div className="space-y-2">
          {ASSESSMENT_OPTIONS.map((o) => (
            <button
              key={o.value}
              onClick={() => choose(o.value)}
              disabled={submitting}
              className="mw-focus w-full text-left px-4 py-3 rounded-sm border mw-b-line text-sm hover:mw-b-pine hover:mw-bg-pine-tint transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {o.label}
            </button>
          ))}
        </div>

        {submitting && <p className="text-xs mw-t-ink-soft mt-4">Submitting…</p>}

        {step > 0 && !submitting && (
          <button onClick={() => setStep(step - 1)} className="mt-6 text-xs mw-t-ink-soft flex items-center gap-1 mw-focus">
            <ChevronLeft size={14} /> Back
          </button>
        )}
      </div>
    </div>
  );
}
