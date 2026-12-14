import React from "react";

// Appointment status pill. Reuses the palette classes already defined in
// shared/ui.jsx <Style /> (mw-badge-*, mw-bg-pine-tint), so no new CSS.
const STATUS = {
  PENDING: { label: "Pending", cls: "mw-badge-moderate" },
  CONFIRMED: { label: "Confirmed", cls: "mw-badge-low" },
  COMPLETED: { label: "Completed", cls: "mw-bg-pine-tint mw-t-pine-deep" },
  CANCELLED: { label: "Cancelled", cls: "mw-bg-line mw-t-ink-soft" },
};

export default function StatusBadge({ status }) {
  const s = STATUS[status] ?? { label: status, cls: "mw-bg-line mw-t-ink-soft" };
  return <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${s.cls}`}>{s.label}</span>;
}

export function formatDateTime(dateStr, timeStr) {
  const d = new Date(`${dateStr}T00:00:00`);
  const day = isNaN(d) ? dateStr : d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  return timeStr ? `${day} · ${timeStr}` : day;
}
