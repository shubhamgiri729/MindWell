import React, { useCallback, useEffect, useState } from "react";
import { AlertTriangle, X } from "lucide-react";
import { PageHeader } from "../../shared/ui";
import StatusBadge, { formatDateTime } from "../../shared/StatusBadge";

import {
  getRiskQueue,
  getCounselorAppointments,
  getAlerts,
  resolveAlert,
  updateAppointmentStatus,
  getStudentOverview,
} from "../../api/counselingApi";

/**
 * pages/counselor/CounselorHome.jsx
 *
 * Counselor + Admin dashboard
 *
 * Includes:
 * - Emergency alerts
 * - Risk queue
 * - Final stress result status
 * - Confidence
 * - Student overview
 * - Final stress history
 * - Assessment history
 * - Appointment history
 * - Emergency-alert history
 * - Counselor appointments
 * - Appointment status actions
 * - Automatic refresh every 10 seconds
 */

const POLL_MS = 10000;

/* =========================================================
   APPOINTMENT ACTIONS
========================================================= */

const NEXT_ACTIONS = {
  PENDING: [
    ["CONFIRMED", "Confirm"],
    ["CANCELLED", "Decline"],
  ],

  CONFIRMED: [
    ["COMPLETED", "Mark completed"],
    ["CANCELLED", "Cancel"],
  ],
};

/* =========================================================
   RISK STATUS COLORS
========================================================= */

const getRiskStatusClasses = (level) => {
  const normalized = String(level || "")
    .trim()
    .toUpperCase();

  switch (normalized) {
    case "LOW":
      return "bg-green-100 text-green-800 border border-green-200";

    case "MODERATE":
    case "MEDIUM":
      return "bg-yellow-100 text-yellow-800 border border-yellow-200";

    case "HIGH":
      return "bg-orange-100 text-orange-800 border border-orange-200";

    case "CRITICAL":
      return "bg-red-100 text-red-800 border border-red-200";

    default:
      return "bg-gray-100 text-gray-700 border border-gray-200";
  }
};

/* =========================================================
   RISK STATUS TEXT
========================================================= */

const formatRiskStatus = (level) => {
  if (!level) {
    return "Unknown";
  }

  const normalized = String(level)
    .trim()
    .toLowerCase();

  return (
    normalized.charAt(0).toUpperCase() +
    normalized.slice(1)
  );
};

/* =========================================================
   CONFIDENCE FORMAT
========================================================= */

const formatConfidence = (confidence) => {
  if (
    confidence === null ||
    confidence === undefined ||
    confidence === ""
  ) {
    return null;
  }

  const number = Number(confidence);

  if (Number.isNaN(number)) {
    return String(confidence);
  }

  // Example: 0.87 -> 87%
  if (number <= 1) {
    return `${Math.round(number * 100)}%`;
  }

  // Example: 87 -> 87%
  return `${Math.round(number)}%`;
};

/* =========================================================
   DATE FORMAT
========================================================= */

const formatDate = (date) => {
  if (!date) {
    return "—";
  }

  try {
    return new Date(date).toLocaleDateString("en-IN");
  } catch {
    return "—";
  }
};

const formatDateTimeSafe = (date) => {
  if (!date) {
    return "—";
  }

  try {
    return new Date(date).toLocaleString("en-IN");
  } catch {
    return "—";
  }
};

/* =========================================================
   COMPONENT
========================================================= */

export default function CounselorHome() {
  const [queue, setQueue] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [alerts, setAlerts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /* =======================================================
     STUDENT OVERVIEW STATE
  ======================================================= */

  const [selectedStudent, setSelectedStudent] = useState(null);

  const [studentOverview, setStudentOverview] = useState(null);

  const [overviewLoading, setOverviewLoading] =
    useState(false);

  const [overviewError, setOverviewError] =
    useState("");

  /* =======================================================
     LOAD DASHBOARD
  ======================================================= */

  const load = useCallback(() => {
    return Promise.all([
      getRiskQueue(),
      getCounselorAppointments(),
      getAlerts(),
    ])
      .then(([q, a, al]) => {
        setQueue(Array.isArray(q) ? q : []);

        setAppointments(
          Array.isArray(a) ? a : []
        );

        setAlerts(
          Array.isArray(al) ? al : []
        );

        setError("");
      })
      .catch((err) => {
        setError(
          err.message ||
            "Couldn't refresh the dashboard."
        );
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  /* =======================================================
     INITIAL LOAD + AUTO REFRESH
  ======================================================= */

  useEffect(() => {
    load();

    const timer = setInterval(
      load,
      POLL_MS
    );

    return () => {
      clearInterval(timer);
    };
  }, [load]);

  /* =======================================================
     ACTION HELPER
  ======================================================= */

  const act = async (fn) => {
    try {
      await fn();

      await load();
    } catch (err) {
      setError(
        err.message ||
          "That action failed."
      );
    }
  };

  /* =======================================================
     OPEN STUDENT OVERVIEW
  ======================================================= */

  const openStudentOverview = async (student) => {
    setSelectedStudent(student);

    setStudentOverview(null);

    setOverviewError("");

    setOverviewLoading(true);

    try {
      const data =
        await getStudentOverview(
          student.student_id
        );

      setStudentOverview(
        data?.data || data
      );
    } catch (err) {
      setOverviewError(
        err.message ||
          "Couldn't load student overview."
      );
    } finally {
      setOverviewLoading(false);
    }
  };

  /* =======================================================
     CLOSE STUDENT OVERVIEW
  ======================================================= */

  const closeStudentOverview = () => {
    setSelectedStudent(null);

    setStudentOverview(null);

    setOverviewError("");

    setOverviewLoading(false);
  };

  /* =======================================================
     OPEN ALERTS
  ======================================================= */

  const openAlerts = alerts.filter(
    (a) => a.status === "OPEN"
  );

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div>

      {/* =================================================
          PAGE HEADER
      ================================================= */}

      <PageHeader
        eyebrow="Counselor"
        title="Counselor dashboard"
        subtitle="Wellness indicators only: final stress levels, confidence, assessment history, appointments, and emergency alerts."
      />

      {/* =================================================
          ERROR
      ================================================= */}

      {error && (
        <p className="text-sm mw-t-brick mb-4">
          {error}
        </p>
      )}

      {/* =================================================
          ALERTS + RISK QUEUE
      ================================================= */}

      <div className="grid lg:grid-cols-2 gap-5 mb-6">

        {/* ===============================================
            EMERGENCY ALERTS
        =============================================== */}

        <section
          className="mw-card p-6"
          style={
            openAlerts.length
              ? {
                  borderColor:
                    "var(--brick)",
                }
              : undefined
          }
        >

          <div className="flex items-center justify-between mb-4">

            <p className="font-display text-lg mw-t-pine-deep">
              Emergency alerts
            </p>

            {openAlerts.length > 0 && (
              <span className="mw-badge-high inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold">

                <AlertTriangle size={12} />

                {openAlerts.length} open

              </span>
            )}

          </div>

          {!loading &&
            openAlerts.length === 0 && (
              <p className="text-sm mw-t-ink-soft">
                No open alerts.
              </p>
            )}

          <div className="space-y-3">

            {openAlerts.map((a) => (

              <div
                key={a.id}
                className="mw-bg-brick-tint rounded-sm p-4"
              >

                <p className="text-sm font-semibold mw-t-brick">
                  {a.student_name} ·{" "}
                  {a.alert_type}
                </p>

                <p className="text-sm mw-t-ink-soft mt-1">
                  {a.message}
                </p>

                <p className="text-xs mw-t-ink-soft mt-1">
                  {formatDateTimeSafe(
                    a.created_at
                  )}
                </p>

                <button
                  type="button"
                  onClick={() =>
                    act(() =>
                      resolveAlert(a.id)
                    )
                  }
                  className="mw-btn-ghost mw-focus mt-3 px-3 py-1.5 rounded-sm text-xs font-semibold"
                >
                  Mark resolved
                </button>

              </div>

            ))}

          </div>

        </section>

        {/* ===============================================
            RISK QUEUE
        =============================================== */}

        <section className="mw-card p-6">

          <div className="flex items-center justify-between mb-4">

            <p className="font-display text-lg mw-t-pine-deep">
              Risk queue
            </p>

            <span className="text-xs mw-t-ink-soft">
              Final stress results
            </span>

          </div>

          {!loading &&
            queue.length === 0 && (
              <p className="text-sm mw-t-ink-soft">
                No final stress results available yet.
              </p>
            )}

          <div className="mw-divide-line">

            {queue.map((r) => (

              <div
                key={r.student_id}
                className="py-4"
              >

                <div className="flex flex-wrap items-center justify-between gap-3">

                  {/* STUDENT INFORMATION */}

                  <div>

                    <p className="text-sm font-semibold mw-t-pine-deep">
                      {r.student_name}
                    </p>

                    {r.confidence !==
                      undefined &&
                      r.confidence !== null && (

                        <p className="text-xs mw-t-ink-soft mt-1">
                          Confidence{" "}
                          {formatConfidence(
                            r.confidence
                          )}
                        </p>

                    )}

                    {r.date && (
                      <p className="text-xs mw-t-ink-soft mt-1">
                        Updated{" "}
                        {formatDateTimeSafe(
                          r.date
                        )}
                      </p>
                    )}

                  </div>

                  {/* STATUS + OVERVIEW */}

                  <div className="flex flex-wrap items-center gap-2">

                    <div className="flex items-center gap-2">

                      <span className="text-xs font-medium mw-t-ink-soft">
                        Current Status:
                      </span>

                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${getRiskStatusClasses(
                          r.risk_level ||
                            r.stress_level
                        )}`}
                      >
                        {formatRiskStatus(
                          r.risk_level ||
                            r.stress_level
                        )}
                      </span>

                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        openStudentOverview(
                          r
                        )
                      }
                      className="mw-btn-ghost mw-focus px-3 py-1.5 rounded-sm text-xs font-semibold"
                    >
                      View Overview
                    </button>

                  </div>

                </div>

              </div>

            ))}

          </div>

        </section>

      </div>

      {/* =================================================
          APPOINTMENTS
      ================================================= */}

      <section className="mw-card p-6">

        <p className="font-display text-lg mw-t-pine-deep mb-4">
          Appointments
        </p>

        {!loading &&
          appointments.length === 0 && (
            <p className="text-sm mw-t-ink-soft">
              No appointments yet.
            </p>
          )}

        <div className="mw-divide-line">

          {appointments.map((a) => (

            <div
              key={a.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3"
            >

              {/* APPOINTMENT INFORMATION */}

              <div>

                <p className="text-sm font-semibold mw-t-pine-deep">
                  {a.student_name}
                </p>

                <p className="text-sm mw-t-ink-soft">
                  {formatDateTime(
                    a.appointment_date,
                    a.appointment_time
                  )}
                </p>

                {a.reason && (
                  <p className="text-xs mw-t-ink-soft mt-1">
                    {a.reason}
                  </p>
                )}

              </div>

              {/* STATUS + ACTIONS */}

              <div className="flex flex-wrap items-center gap-2">

                <StatusBadge
                  status={a.status}
                />

                {(NEXT_ACTIONS[
                  a.status
                ] ?? []).map(
                  ([next, label]) => (

                    <button
                      key={next}
                      type="button"
                      onClick={() =>
                        act(() =>
                          updateAppointmentStatus(
                            a.id,
                            next
                          )
                        )
                      }
                      className="mw-btn-ghost mw-focus px-3 py-1.5 rounded-sm text-xs font-semibold"
                    >
                      {label}
                    </button>

                  )
                )}

              </div>

            </div>

          ))}

        </div>

      </section>

      {/* =================================================
          STUDENT OVERVIEW MODAL
      ================================================= */}

      {selectedStudent && (

        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40"
          onClick={
            closeStudentOverview
          }
        >

          <div
            className="mw-card w-full max-w-4xl max-h-[90vh] overflow-y-auto p-6"
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            {/* ===========================================
                MODAL HEADER
            =========================================== */}

            <div className="flex items-start justify-between gap-4 mb-6">

              <div>

                <p className="text-xs uppercase tracking-wide mw-t-ink-soft">
                  Student overview
                </p>

                <h2 className="font-display text-2xl mw-t-pine-deep mt-1">
                  {selectedStudent.student_name}
                </h2>

              </div>

              <button
                type="button"
                onClick={
                  closeStudentOverview
                }
                className="mw-btn-ghost mw-focus p-2 rounded-full"
                aria-label="Close overview"
              >
                <X size={18} />
              </button>

            </div>

            {/* ===========================================
                LOADING
            =========================================== */}

            {overviewLoading && (

              <div className="py-12 text-center">

                <p className="text-sm mw-t-ink-soft">
                  Loading student
                  overview...
                </p>

              </div>

            )}

            {/* ===========================================
                ERROR
            =========================================== */}

            {!overviewLoading &&
              overviewError && (

                <div className="py-8">

                  <p className="text-sm mw-t-brick">
                    {overviewError}
                  </p>

                </div>

              )}

            {/* ===========================================
                OVERVIEW CONTENT
            =========================================== */}

            {!overviewLoading &&
              !overviewError &&
              studentOverview && (

                <div className="space-y-6">

                  {/* =====================================
                      CURRENT STATUS
                  ===================================== */}

                  <section>

                    <p className="font-display text-lg mw-t-pine-deep mb-3">
                      Current status
                    </p>

                    <div className="grid sm:grid-cols-3 gap-3">

                      {/* RISK LEVEL */}

                      <div className="rounded-lg border p-4">

                        <p className="text-xs mw-t-ink-soft">
                          Risk level
                        </p>

                        <span
                          className={`inline-flex mt-2 px-2.5 py-1 rounded-full text-xs font-semibold ${getRiskStatusClasses(
                            studentOverview.risk_level ||
                              studentOverview.stress_level
                          )}`}
                        >
                          {formatRiskStatus(
                            studentOverview.risk_level ||
                              studentOverview.stress_level
                          )}
                        </span>

                      </div>

                      {/* CONFIDENCE */}

                      <div className="rounded-lg border p-4">

                        <p className="text-xs mw-t-ink-soft">
                          Confidence
                        </p>

                        <p className="text-lg font-semibold mw-t-pine-deep mt-1">

                          {formatConfidence(
                            studentOverview.confidence
                          ) || "—"}

                        </p>

                      </div>

                      {/* LAST RESULT */}

                      <div className="rounded-lg border p-4">

                        <p className="text-xs mw-t-ink-soft">
                          Last result
                        </p>

                        <p className="text-sm font-semibold mw-t-pine-deep mt-1">

                          {formatDate(
                            studentOverview.date
                          )}

                        </p>

                      </div>

                    </div>

                  </section>

                  {/* =====================================
                      FINAL STRESS HISTORY
                  ===================================== */}

                  <section>

                    <p className="font-display text-lg mw-t-pine-deep mb-3">
                      Final stress history
                    </p>

                    {!studentOverview.stress_results ||
                    studentOverview.stress_results.length ===
                      0 ? (

                      <p className="text-sm mw-t-ink-soft">
                        No final stress results
                        available.
                      </p>

                    ) : (

                      <div className="mw-divide-line">

                        {studentOverview.stress_results.map(
                          (result) => (

                            <div
                              key={result.id}
                              className="flex flex-wrap items-center justify-between gap-3 py-3"
                            >

                              <div>

                                <p className="text-sm font-semibold mw-t-pine-deep">
                                  {formatRiskStatus(
                                    result.stress_level ||
                                      result.risk_level
                                  )}
                                </p>

                                {result.date && (
                                  <p className="text-xs mw-t-ink-soft mt-1">
                                    {formatDateTimeSafe(
                                      result.date
                                    )}
                                  </p>
                                )}

                              </div>

                              <div className="text-right">

                                <p className="text-xs mw-t-ink-soft">
                                  Confidence:{" "}
                                  {formatConfidence(
                                    result.confidence
                                  ) || "—"}
                                </p>

                              </div>

                            </div>

                          )
                        )}

                      </div>

                    )}

                  </section>

                  {/* =====================================
                      ASSESSMENT HISTORY
                  ===================================== */}

                  <section>

                    <p className="font-display text-lg mw-t-pine-deep mb-3">
                      Assessment history
                    </p>

                    {!studentOverview.assessments ||
                    studentOverview.assessments.length ===
                      0 ? (

                      <p className="text-sm mw-t-ink-soft">
                        No assessment history
                        available.
                      </p>

                    ) : (

                      <div className="mw-divide-line">

                        {studentOverview.assessments.map(
                          (
                            assessment,
                            index
                          ) => (

                            <div
                              key={
                                assessment.id ??
                                index
                              }
                              className="flex flex-wrap items-center justify-between gap-3 py-3"
                            >

                              <div>

                                <p className="text-sm font-semibold mw-t-pine-deep">

                                  {formatRiskStatus(
                                    assessment.risk_level ||
                                      assessment.stress_level
                                  )}

                                </p>

                                {assessment.date && (
                                  <p className="text-xs mw-t-ink-soft mt-1">
                                    {formatDateTimeSafe(
                                      assessment.date
                                    )}
                                  </p>
                                )}

                              </div>

                              <div className="text-right">

                                {assessment.score !==
                                  undefined &&
                                  assessment.score !==
                                    null && (

                                    <p className="text-sm font-semibold mw-t-pine-deep">
                                      Score:{" "}
                                      {
                                        assessment.score
                                      }
                                    </p>

                                  )}

                              </div>

                            </div>

                          )
                        )}

                      </div>

                    )}

                  </section>

                  {/* =====================================
                      APPOINTMENT HISTORY
                  ===================================== */}

                  <section>

                    <p className="font-display text-lg mw-t-pine-deep mb-3">
                      Appointments
                    </p>

                    {!studentOverview.appointments ||
                    studentOverview.appointments.length ===
                      0 ? (

                      <p className="text-sm mw-t-ink-soft">
                        No appointments found.
                      </p>

                    ) : (

                      <div className="mw-divide-line">

                        {studentOverview.appointments.map(
                          (appointment) => (

                            <div
                              key={
                                appointment.id
                              }
                              className="flex flex-wrap items-center justify-between gap-3 py-3"
                            >

                              <div>

                                <p className="text-sm font-semibold mw-t-pine-deep">

                                  {formatDateTime(
                                    appointment.appointment_date,
                                    appointment.appointment_time
                                  )}

                                </p>

                                {appointment.reason && (
                                  <p className="text-xs mw-t-ink-soft mt-1">
                                    {
                                      appointment.reason
                                    }
                                  </p>
                                )}

                              </div>

                              <StatusBadge
                                status={
                                  appointment.status
                                }
                              />

                            </div>

                          )
                        )}

                      </div>

                    )}

                  </section>

                  {/* =====================================
                      EMERGENCY ALERT HISTORY
                  ===================================== */}

                  <section>

                    <p className="font-display text-lg mw-t-pine-deep mb-3">
                      Emergency alerts
                    </p>

                    {!studentOverview.alerts ||
                    studentOverview.alerts.length ===
                      0 ? (

                      <p className="text-sm mw-t-ink-soft">
                        No emergency alerts
                        found.
                      </p>

                    ) : (

                      <div className="space-y-3">

                        {studentOverview.alerts.map(
                          (alert) => (

                            <div
                              key={alert.id}
                              className="mw-bg-brick-tint rounded-sm p-4"
                            >

                              <div className="flex items-center justify-between gap-3">

                                <p className="text-sm font-semibold mw-t-brick">
                                  {
                                    alert.alert_type
                                  }
                                </p>

                                <span className="text-xs mw-t-ink-soft">
                                  {
                                    alert.status
                                  }
                                </span>

                              </div>

                              {alert.message && (
                                <p className="text-sm mw-t-ink-soft mt-1">
                                  {
                                    alert.message
                                  }
                                </p>
                              )}

                              {alert.created_at && (
                                <p className="text-xs mw-t-ink-soft mt-1">
                                  {formatDateTimeSafe(
                                    alert.created_at
                                  )}
                                </p>
                              )}

                            </div>

                          )
                        )}

                      </div>

                    )}

                  </section>

                </div>

              )}

            {/* ===========================================
                NO DATA
            =========================================== */}

            {!overviewLoading &&
              !overviewError &&
              !studentOverview && (

                <div className="py-8 text-center">

                  <p className="text-sm mw-t-ink-soft">
                    No overview data
                    available.
                  </p>

                </div>

              )}

          </div>

        </div>

      )}

    </div>
  );
}