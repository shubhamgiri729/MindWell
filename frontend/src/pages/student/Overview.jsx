import React, { useEffect, useState } from "react";
import { ChevronRight, TrendingUp } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { PageHeader, RiskBadge, MOOD_SCALE } from "../../shared/ui";

import {
  getMoodHistory,
  getStudentSummary,
  getCurrentStress,
} from "../../api/studentApi";


/**
 * pages/student/Overview.jsx
 *
 * Shows:
 * - Current AI stress status
 * - Today's mood
 * - Journal entry count
 * - 7-day mood chart
 *
 * Current stress is retrieved from the latest RoBERTa
 * conversation analysis result saved in MariaDB.
 */

export default function Overview({
  onNavigate = () => {},
  user,
}) {
  const [summary, setSummary] = useState(null);
  const [moodHistory, setMoodHistory] = useState([]);

  const [currentStress, setCurrentStress] = useState(null);

  const [loading, setLoading] = useState(true);
  const [stressLoading, setStressLoading] = useState(true);

  const [error, setError] = useState("");
  const [stressError, setStressError] = useState("");


  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError("");

    Promise.all([
      getStudentSummary(),
      getMoodHistory(),
    ])
      .then(([summaryData, historyData]) => {
        if (cancelled) return;

        setSummary(summaryData);
        setMoodHistory(historyData);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err.message ||
            "Couldn't load your overview right now."
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);


  /*
   * Load latest AI stress result
   */
  useEffect(() => {
    let cancelled = false;

    async function loadCurrentStress() {
      setStressLoading(true);
      setStressError("");

      try {
        /*
         * The logged-in user ID is already stored
         * with the MindWell session.
         */
        let studentId = user?.id;

        /*
         * Fallback for cases where Overview is rendered
         * without the user prop.
         */
        if (!studentId) {
          const storedUser =
            localStorage.getItem("mindwell_mock_user");

          if (storedUser) {
            try {
              const parsedUser = JSON.parse(storedUser);
              studentId = parsedUser?.id;
            } catch {
              // Ignore invalid stored user data
            }
          }
        }

        if (!studentId) {
          throw new Error(
            "Student information is not available."
          );
        }

        const data = await getCurrentStress();

        if (cancelled) return;

        setCurrentStress(data);

      } catch (err) {
        if (!cancelled) {
          setStressError(
            err.message ||
            "Couldn't load your current stress status."
          );
        }
      } finally {
        if (!cancelled) {
          setStressLoading(false);
        }
      }
    }

    loadCurrentStress();

    return () => {
      cancelled = true;
    };
  }, [user?.id]);


  const latestMoodValue =
    summary?.latest_mood?.mood_value ?? null;

  const latestMoodLabel =
    MOOD_SCALE.find(
      (m) => m.value === latestMoodValue
    )?.label ?? "Not logged";


  const chartData = moodHistory.map((m) => ({
    day:
      m.day ||
      new Date(m.date).toLocaleDateString(
        "en-US",
        { weekday: "short" }
      ),

    mood: m.mood_value,
  }));


  /*
   * AI stress result
   */
const stressLevel =
  currentStress?.stress_level?.trim() || null;

  console.log("CURRENT STRESS:", currentStress);
console.log("STRESS LEVEL:", stressLevel);

  const stressConfidence =
    currentStress?.confidence != null
      ? Math.round(currentStress.confidence * 100)
      : null;


  return (
    <div>

      <PageHeader
        eyebrow="Your space"
        title="Good to see you"
        subtitle="Here's how the last week has looked. A two-minute check-in keeps this picture accurate."
      />


      {error && (
        <div
          className="mw-card p-4 mb-6 mw-b-line"
          style={{
            borderColor: "var(--brick)",
          }}
        >
          <p className="text-sm mw-t-brick">
            {error}
          </p>
        </div>
      )}


      <div className="grid md:grid-cols-3 gap-5 mb-6">

        {/* CURRENT STATUS */}
        <div className="mw-card p-5">

          <p className="text-xs font-semibold mw-t-ink-soft mb-1">
            Current status
          </p>

          <div className="mt-2">

            {stressLoading ? (
              <span className="text-sm mw-t-ink-soft">
                Loading…
              </span>
            ) : stressError ? (
              <span className="text-sm mw-t-brick">
                Unable to load
              </span>
            ) : stressLevel ? (
              <RiskBadge
  level={
    stressLevel === "High/Severe Stress"
      ? "High/Severe Stress"
      : stressLevel
  }
/>
            ) : (
              <span className="text-sm mw-t-ink-soft">
                No AI assessment yet
              </span>
            )}

          </div>


          {stressConfidence !== null && (
            <p className="text-xs mw-t-ink-soft mt-2">
              AI confidence: {stressConfidence}%
            </p>
          )}


          <p className="text-xs mw-t-ink-soft mt-3">
            Based on your latest AI wellbeing conversation.
          </p>

        </div>


        {/* TODAY'S MOOD */}
        <div className="mw-card p-5">

          <p className="text-xs font-semibold mw-t-ink-soft mb-1">
            Today's mood
          </p>

          <p className="font-display text-2xl mw-t-pine-deep mt-1">
            {loading
              ? "—"
              : latestMoodLabel}
          </p>

          <button
            onClick={() => onNavigate("mood")}
            className="text-xs mw-t-pine font-semibold mt-3 mw-focus inline-flex items-center gap-1"
          >
            Log today's mood
            <ChevronRight size={13} />
          </button>

        </div>


        {/* JOURNAL */}
        <div className="mw-card p-5">

          <p className="text-xs font-semibold mw-t-ink-soft mb-1">
            Journal entries
          </p>

          <p className="font-display text-2xl mw-t-pine-deep mt-1">
            {loading
              ? "—"
              : `${summary?.journal_count ?? 0} entries`}
          </p>

          <button
            onClick={() => onNavigate("mood")}
            className="text-xs mw-t-pine font-semibold mt-3 mw-focus inline-flex items-center gap-1"
          >
            Write today's entry
            <ChevronRight size={13} />
          </button>

        </div>

      </div>


      {/* MOOD CHART */}
      <div className="mw-card p-6 mb-6">

        <div className="flex items-center justify-between mb-4">

          <p className="font-display text-lg mw-t-pine-deep">
            Mood, last 7 days
          </p>

          <TrendingUp
            size={16}
            className="mw-t-pine"
          />

        </div>


        {chartData.length === 0 && !loading ? (

          <p className="text-sm mw-t-ink-soft py-8 text-center">
            No check-ins yet — log today's mood to start your chart.
          </p>

        ) : (

          <ResponsiveContainer
            width="100%"
            height={220}
          >

            <LineChart data={chartData}>

              <CartesianGrid
                stroke="#dde5df"
                vertical={false}
              />

              <XAxis
                dataKey="day"
                tick={{
                  fontSize: 12,
                  fill: "#4c5b53",
                }}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                domain={[0, 5]}
                ticks={[1, 2, 3, 4, 5]}
                tick={{
                  fontSize: 12,
                  fill: "#4c5b53",
                }}
                axisLine={false}
                tickLine={false}
                width={20}
              />

              <Tooltip
                contentStyle={{
                  fontFamily: "Manrope",
                  fontSize: 12,
                  borderRadius: 4,
                  border: "1px solid #dde5df",
                }}
              />

              <Line
                type="monotone"
                dataKey="mood"
                stroke="#22493d"
                strokeWidth={2.5}
                dot={{
                  r: 4,
                  fill: "#22493d",
                }}
              />

            </LineChart>

          </ResponsiveContainer>

        )}

      </div>


      {/* QUICK ACTIONS */}
      <div className="grid md:grid-cols-3 gap-5">

        <button
          onClick={() => onNavigate("mood")}
          className="mw-card p-6 text-left mw-focus hover:mw-b-pine transition-colors"
        >
          <p className="font-display text-lg mw-t-pine-deep mb-1">
            Mood &amp; journal
          </p>

          <p className="text-sm mw-t-ink-soft">
            Rate today and jot down what's on your mind.
          </p>
        </button>


        <button
          onClick={() => onNavigate("assessment")}
          className="mw-card p-6 text-left mw-focus hover:mw-b-pine transition-colors"
        >
          <p className="font-display text-lg mw-t-pine-deep mb-1">
            Self-assessment
          </p>

          <p className="text-sm mw-t-ink-soft">
            A two-minute check-in on the last two weeks.
          </p>
        </button>


        <button
          onClick={() => onNavigate("counseling")}
          className="mw-card p-6 text-left mw-focus hover:mw-b-pine transition-colors"
        >
          <p className="font-display text-lg mw-t-pine-deep mb-1">
            Counseling &amp; support
          </p>

          <p className="text-sm mw-t-ink-soft">
            Book a counselor, or reach out if you need help now.
          </p>
        </button>


        <button
          onClick={() => onNavigate("chat")}
          className="mw-card p-6 text-left mw-focus hover:mw-b-pine transition-colors"
        >
          <p className="font-display text-lg mw-t-pine-deep mb-1">
            AI support
          </p>

          <p className="text-sm mw-t-ink-soft">
            Talk through what's on your mind, any time.
          </p>
        </button>


        <button
          onClick={() => onNavigate("rewards")}
          className="mw-card p-6 text-left mw-focus hover:mw-b-pine transition-colors"
        >
          <p className="font-display text-lg mw-t-pine-deep mb-1">
            Your progress
          </p>

          <p className="text-sm mw-t-ink-soft">
            See your consistency points for the last 30 days.
          </p>
        </button>

      </div>

    </div>
  );
}