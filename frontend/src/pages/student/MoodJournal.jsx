import React, { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { PageHeader, PrimaryButton, MOOD_SCALE } from "../../shared/ui";
import { checkInMood, addJournalEntry, getJournal } from "../../api/studentApi";

/**
 * pages/student/MoodJournal.jsx
 *
 * Rate-today chip selector + optional journal note, backed by
 * POST /api/mood and POST /api/journal. Past entries come from
 * GET /api/journal.
 *
 * `onCheckIn` / `onJournalEntry` are optional hooks (e.g. for a rewards
 * feature owned by another part of the app) — no-ops by default so this
 * page has no dependency on anything outside Student Core.
 */
export default function MoodJournal({ onCheckIn = () => {}, onJournalEntry = () => {} }) {
  const [journal, setJournal] = useState([]);
  const [loadingJournal, setLoadingJournal] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [selectedMood, setSelectedMood] = useState(null);
  const [entryText, setEntryText] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [savedToday, setSavedToday] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getJournal()
      .then((data) => { if (!cancelled) setJournal(data); })
      .catch((err) => { if (!cancelled) setLoadError(err.message || "Couldn't load past entries."); })
      .finally(() => { if (!cancelled) setLoadingJournal(false); });
    return () => { cancelled = true; };
  }, []);

  const saveEntry = async () => {
    if (!selectedMood || saving) return;
    setSaving(true);
    setSaveError("");
    try {
      await checkInMood(selectedMood);
      onCheckIn();

      const trimmed = entryText.trim();
      if (trimmed) {
        const moodLabel = MOOD_SCALE.find((m) => m.value === selectedMood)?.label ?? "";
        const newEntry = await addJournalEntry({ text: trimmed, moodLabel });
        setJournal((prev) => [newEntry, ...prev]);
        onJournalEntry();
      }

      setEntryText("");
      setSavedToday(true);
    } catch (err) {
      setSaveError(err.message || "Couldn't save your check-in — try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Mood & journaling"
        title="How are you, today?"
        subtitle="A quick rating plus an optional note. Only you and — if you choose to share — your counselor can read the text."
      />

      <div className="mw-card p-6 mb-8">
        <p className="text-sm font-semibold mw-t-ink-soft mb-3">Rate today</p>
        <div className="flex flex-wrap gap-2 mb-5">
          {MOOD_SCALE.map((m) => (
            <button
              key={m.value}
              onClick={() => setSelectedMood(m.value)}
              className={`mw-chip mw-focus px-4 py-2 rounded-full text-sm font-medium ${selectedMood === m.value ? "selected" : "mw-t-ink-soft"}`}
            >
              {m.label}
            </button>
          ))}
        </div>
        <textarea
          value={entryText}
          onChange={(e) => setEntryText(e.target.value)}
          rows={4}
          placeholder="Optional — what's contributing to today's mood?"
          className="mw-input mw-focus w-full rounded-sm p-3 text-sm resize-none"
        />

        {saveError && <p className="text-sm mw-t-brick mt-3">{saveError}</p>}

        <div className="flex items-center justify-between mt-4">
          {savedToday ? (
            <p className="text-sm mw-t-pine flex items-center gap-1.5">
              <CheckCircle2 size={16} /> Logged for today
            </p>
          ) : (
            <span />
          )}
          <PrimaryButton onClick={saveEntry} disabled={!selectedMood || saving}>
            {saving ? "Saving…" : "Save check-in"}
          </PrimaryButton>
        </div>
      </div>

      <p className="font-display text-lg mw-t-pine-deep mb-4">Past entries</p>

      {loadingJournal && <p className="text-sm mw-t-ink-soft">Loading your entries…</p>}
      {loadError && <p className="text-sm mw-t-brick">{loadError}</p>}
      {!loadingJournal && !loadError && journal.length === 0 && (
        <p className="text-sm mw-t-ink-soft">No journal entries yet — write one above whenever you're ready.</p>
      )}

      <div className="space-y-3">
        {journal.map((j) => (
          <div key={j.id} className="mw-card p-5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-semibold mw-t-pine-deep">{j.date}</p>
              <span className="text-xs mw-t-ink-soft">{j.mood_label}</span>
            </div>
            <p className="text-sm mw-t-ink-soft leading-relaxed">{j.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
