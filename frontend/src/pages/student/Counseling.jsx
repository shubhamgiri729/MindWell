import React, { useEffect, useState } from "react";
import { CalendarDays, CheckCircle2 } from "lucide-react";
import { PageHeader, PrimaryButton } from "../../shared/ui";
import StatusBadge, { formatDateTime } from "../../shared/StatusBadge";
import EmergencyButton from "./EmergencyAlert";
import { getCounselors, bookAppointment, getMyAppointments, updateAppointmentStatus } from "../../api/counselingApi";

/**
 * pages/student/Counseling.jsx
 *
 * Counselor list -> book an appointment -> see / cancel your appointments,
 * plus the emergency-support button. Backed by GET /api/counselors,
 * POST /api/appointments, GET /api/appointments/mine and
 * PATCH /api/appointments/<id>/status (students can only cancel).
 */
const todayISO = () => new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD in the student's local time

export default function Counseling() {
  const [counselors, setCounselors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [selected, setSelected] = useState(null);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [reason, setReason] = useState("");
  const [booking, setBooking] = useState(false);
  const [bookError, setBookError] = useState("");
  const [bookedMsg, setBookedMsg] = useState("");

  const load = () =>
    Promise.all([getCounselors(), getMyAppointments()])
      .then(([c, a]) => { setCounselors(c); setAppointments(a); setLoadError(""); })
      .catch((err) => setLoadError(err.message || "Couldn't load counseling information."))
      .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const openForm = (counselor) => {
    setSelected(counselor);
    setBookError("");
    setBookedMsg("");
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!date || !time) { setBookError("Please pick a date and a time."); return; }
    setBooking(true);
    setBookError("");
    try {
      await bookAppointment({ counselorId: selected.id, date, time, reason: reason.trim() });
      setBookedMsg(`Request sent to ${selected.name}. You'll see it below once they confirm.`);
      setSelected(null); setDate(""); setTime(""); setReason("");
      await load();
    } catch (err) {
      setBookError(err.message || "Couldn't book that appointment.");
    } finally {
      setBooking(false);
    }
  };

  const cancel = async (id) => {
    try {
      await updateAppointmentStatus(id, "CANCELLED");
      await load();
    } catch (err) {
      setLoadError(err.message || "Couldn't cancel that appointment.");
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageHeader
          eyebrow="Support"
          title="Counseling & support"
          subtitle="Book time with a counselor. Only your risk level — never your journal text — is visible to them."
        />
        <div className="mw-card p-4 max-w-xs">
          <p className="text-xs font-semibold mw-t-ink-soft mb-2">Need help right now?</p>
          <EmergencyButton />
        </div>
      </div>

      {loadError && <p className="text-sm mw-t-brick mb-4">{loadError}</p>}
      {bookedMsg && (
        <p className="text-sm mw-t-pine flex items-center gap-1.5 mb-4">
          <CheckCircle2 size={16} /> {bookedMsg}
        </p>
      )}

      <p className="font-display text-lg mw-t-pine-deep mb-4">Counselors</p>
      {loading && <p className="text-sm mw-t-ink-soft">Loading…</p>}
      {!loading && counselors.length === 0 && !loadError && (
        <p className="text-sm mw-t-ink-soft">No counselors are registered yet.</p>
      )}
      <div className="grid md:grid-cols-3 gap-5 mb-8">
        {counselors.map((c) => (
          <div key={c.id} className="mw-card p-5">
            <p className="font-display text-lg mw-t-pine-deep">{c.name}</p>
            <p className="text-sm mw-t-ink-soft mt-1">{c.specialization}</p>
            <p className={`text-xs mt-2 font-semibold ${c.available ? "mw-t-pine" : "mw-t-ochre"}`}>
              {c.available ? "Accepting appointments" : "Currently unavailable"}
            </p>
            <PrimaryButton className="w-full mt-4" disabled={!c.available} onClick={() => openForm(c)}>
              <CalendarDays size={15} /> Book appointment
            </PrimaryButton>
          </div>
        ))}
      </div>

      {selected && (
        <form onSubmit={submit} className="mw-card p-6 mb-8 mw-b-pine">
          <p className="font-display text-lg mw-t-pine-deep mb-4">Book with {selected.name}</p>
          <div className="flex flex-wrap gap-3 mb-4">
            <label className="block">
              <span className="text-xs font-semibold mw-t-ink-soft">Date</span>
              <input type="date" min={todayISO()} value={date} onChange={(e) => setDate(e.target.value)} className="mw-input mw-focus block mt-1 rounded-sm px-3 py-2 text-sm" />
            </label>
            <label className="block">
              <span className="text-xs font-semibold mw-t-ink-soft">Time</span>
              <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="mw-input mw-focus block mt-1 rounded-sm px-3 py-2 text-sm" />
            </label>
          </div>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            maxLength={1000}
            placeholder="Optional — what would you like to talk about?"
            className="mw-input mw-focus w-full rounded-sm p-3 text-sm resize-none"
          />
          {bookError && <p className="text-sm mw-t-brick mt-3">{bookError}</p>}
          <div className="flex gap-3 mt-4">
            <PrimaryButton type="submit" disabled={booking}>{booking ? "Sending…" : "Request appointment"}</PrimaryButton>
            <button type="button" onClick={() => setSelected(null)} className="mw-btn-ghost mw-focus px-5 py-2.5 rounded-sm text-sm font-semibold">Cancel</button>
          </div>
        </form>
      )}

      <p className="font-display text-lg mw-t-pine-deep mb-4">My appointments</p>
      {!loading && appointments.length === 0 && (
        <p className="text-sm mw-t-ink-soft">No appointments yet — pick a counselor above whenever you're ready.</p>
      )}
      <div className="space-y-3">
        {appointments.map((a) => (
          <div key={a.id} className="mw-card p-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold mw-t-pine-deep">{a.counselor_name}</p>
              <p className="text-sm mw-t-ink-soft">{formatDateTime(a.appointment_date, a.appointment_time)}</p>
              {a.reason && <p className="text-xs mw-t-ink-soft mt-1">{a.reason}</p>}
            </div>
            <div className="flex items-center gap-3">
              <StatusBadge status={a.status} />
              {(a.status === "PENDING" || a.status === "CONFIRMED") && (
                <button onClick={() => cancel(a.id)} className="text-xs mw-t-brick font-semibold mw-focus">Cancel</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
