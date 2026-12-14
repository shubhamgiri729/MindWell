import React, { useCallback, useEffect, useState } from "react";
import { Award, BookHeart, CalendarCheck, ClipboardCheck, Flame, RefreshCw, Trophy } from "lucide-react";
import { PageHeader } from "../../shared/ui";
import { getRewards } from "../../api/rewardsApi";

const ACTIVITY_LABELS = {
  mood: "Mood check-in",
  journal: "Wellness journal",
  assessment: "Self-assessment",
  streak_bonus: "Streak milestone bonus",
};
const BADGE_ICONS = {
  "calendar-check": CalendarCheck,
  flame: Flame,
  trophy: Trophy,
  "clipboard-check": ClipboardCheck,
  "book-heart": BookHeart,
  award: Award,
};

function formatDate(value) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

export default function Rewards() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadRewards = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setData(await getRewards());
    } catch (e) {
      setError(e.message || "Couldn't load your progress.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadRewards(); }, [loadRewards]);

  return (
    <div className="max-w-4xl">
      <PageHeader
        eyebrow="Your wellness journey"
        title="Rewards & milestones"
        subtitle="Earn points for meaningful participation. Your points reflect consistency, not your mood or stress level."
      />

      <div className="flex justify-end mb-4">
        <button onClick={loadRewards} disabled={loading} className="mw-focus inline-flex items-center gap-2 text-sm mw-t-pine hover:underline disabled:opacity-50">
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} /> Refresh progress
        </button>
      </div>

      {error && <div className="mw-card p-5 text-sm mw-t-brick" role="alert">{error}</div>}
      {loading && !data && <p className="text-sm mw-t-ink-soft">Loading your rewards…</p>}

      {data && (
        <>
          <section className="grid sm:grid-cols-3 gap-4">
            <div className="mw-card p-5">
              <p className="text-sm mw-t-ink-soft">Total points</p>
              <p className="font-display text-3xl mw-t-pine-deep mt-2">{data.points}</p>
              <p className="text-xs mw-t-ink-soft mt-1">Lifetime points earned</p>
            </div>
            <div className="mw-card p-5">
              <p className="text-sm mw-t-ink-soft flex items-center gap-2"><Flame size={16} /> Current streak</p>
              <p className="font-display text-3xl mw-t-pine-deep mt-2">{data.current_streak} days</p>
              <p className="text-xs mw-t-ink-soft mt-1">Longest: {data.longest_streak} days</p>
            </div>
            <div className="mw-card p-5">
              <p className="text-sm mw-t-ink-soft">Next milestone</p>
              <p className="font-display text-3xl mw-t-pine-deep mt-2">{data.next_milestone ? `${data.next_milestone} days` : "Achieved"}</p>
              <p className="text-xs mw-t-ink-soft mt-1">Last activity: {formatDate(data.last_activity_date)}</p>
            </div>
          </section>

          <section className="mw-card p-6 mt-5">
            <h2 className="font-display text-xl mw-t-pine-deep">How to earn points</h2>
            <div className="grid sm:grid-cols-3 gap-4 mt-4">
              {[
                ["Daily mood check-in", data.per_item.mood],
                ["Wellness journal entry", data.per_item.journal],
                ["Self-assessment", data.per_item.assessment],
              ].map(([label, points]) => (
                <div key={label} className="rounded-lg mw-bg-paper-raised p-4">
                  <p className="text-sm mw-t-ink-soft">{label}</p>
                  <p className="font-display text-2xl mw-t-pine-deep mt-1">+{points}</p>
                  <p className="text-xs mw-t-ink-soft">Once per activity type each day</p>
                </div>
              ))}
            </div>
            <p className="text-xs mw-t-ink-soft mt-4">Streaks increase once per day when you complete at least one qualifying activity. Updating an existing mood check-in does not award extra points.</p>
          </section>

          <section className="mt-7">
            <h2 className="font-display text-xl mw-t-pine-deep mb-3">Your badges</h2>
            {data.badges.length === 0 ? (
              <div className="mw-card p-5 text-sm mw-t-ink-soft">Your first badge is waiting. Complete a mood check-in, journal entry, or assessment to get started.</div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {data.badges.map((badge) => {
                  const Icon = BADGE_ICONS[badge.icon] || Award;
                  return <div key={badge.key} className="mw-card p-5 flex gap-3 items-start">
                    <div className="rounded-full mw-bg-paper-raised p-3 mw-t-pine"><Icon size={22} /></div>
                    <div><h3 className="font-semibold mw-t-pine-deep">{badge.name}</h3><p className="text-xs mw-t-ink-soft mt-1">{badge.description}</p><p className="text-xs mw-t-ink-soft mt-2">Earned {formatDate(badge.earned_at)}</p></div>
                  </div>;
                })}
              </div>
            )}
          </section>

          <section className="mt-7">
            <h2 className="font-display text-xl mw-t-pine-deep mb-3">Recent activity</h2>
            <div className="mw-card divide-y mw-b-line">
              {data.history.length === 0 ? <p className="p-5 text-sm mw-t-ink-soft">No reward activity yet.</p> : data.history.map((item) => (
                <div key={item.id} className="p-4 flex items-center justify-between gap-4">
                  <div><p className="text-sm font-medium mw-t-pine-deep">{item.description}</p><p className="text-xs mw-t-ink-soft mt-1">{formatDate(item.created_at)} · {ACTIVITY_LABELS[item.activity_type] || "Wellness activity"}</p></div>
                  <span className="font-semibold mw-t-pine whitespace-nowrap">+{item.points} pts</span>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
