import React, { useEffect, useState } from "react";
import { AlertTriangle, Phone } from "lucide-react";
import { sendEmergencyAlert } from "../../api/counselingApi";

/**
 * pages/student/EmergencyAlert.jsx
 *
 * "Emergency support" button + confirmation dialog. Pressing it records an
 * emergency alert that counselors see (and can resolve) on their dashboard.
 *
 * The dialog ALWAYS offers "Call 112", including when sending the alert
 * fails — a student in crisis should never be left with only an error
 * message. The alert is a message to the counseling team, not a substitute
 * for calling emergency services, and the text says so.
 */
export default function EmergencyButton({ compact = false }) {
  const [state, setState] = useState("idle"); // idle | sending | sent | failed
  const [error, setError] = useState("");

  const open = state === "sent" || state === "failed";
  const close = () => setState("idle");

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const send = async () => {
    if (state === "sending") return;
    setState("sending");
    setError("");
    try {
      await sendEmergencyAlert();
      setState("sent");
    } catch (err) {
      setError(err.message || "Couldn't reach the server.");
      setState("failed");
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={send}
        disabled={state === "sending"}
        className={`mw-bg-brick mw-focus text-white font-semibold rounded-sm inline-flex items-center gap-2 disabled:opacity-60 ${
          compact ? "px-3 py-1.5 text-xs" : "px-5 py-2.5 text-sm"
        }`}
      >
        <AlertTriangle size={compact ? 14 : 16} />
        {state === "sending" ? "Sending…" : "Emergency support"}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.55)" }}
          onClick={close}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="mw-emergency-title"
            className="mw-card p-7 max-w-md w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="mw-emergency-title" className="font-display text-2xl mw-t-pine-deep">
              {state === "sent" ? "Your alert has been sent" : "We couldn't send your alert"}
            </h2>
            <p className="text-sm mw-t-ink-soft mt-3 leading-relaxed">
              {state === "sent"
                ? "The counseling team can now see that you asked for urgent support. A message is not the same as a live call, though — if you are in immediate danger, call 112 right now."
                : `${error} Please call 112 now if you are in immediate danger, then try sending the alert again.`}
            </p>
            <div className="flex flex-wrap gap-3 mt-6">
              <a
                href="tel:112"
                className="mw-bg-brick mw-focus text-white px-5 py-2.5 rounded-sm text-sm font-semibold inline-flex items-center gap-2"
              >
                <Phone size={16} /> Call 112
              </a>
              {state === "failed" && (
                <button type="button" onClick={send} className="mw-btn-ghost mw-focus px-5 py-2.5 rounded-sm text-sm font-semibold">
                  Try again
                </button>
              )}
              <button type="button" onClick={close} className="mw-btn-ghost mw-focus px-5 py-2.5 rounded-sm text-sm font-semibold">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
