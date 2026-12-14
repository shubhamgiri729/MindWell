import React, { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Search } from "lucide-react";
import { BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import { PageHeader, RiskBadge } from "../../shared/ui";
import { getAdminSummary, getAdminUsers, getAdminAnalytics, getAdminRiskQueue } from "../../api/adminApi";

/**
 * Admin dashboard merged with the analytics/features represented in the
 * original MindWell demo. It only uses aggregate analytics, risk levels,
 * account metadata and alert counts; personal journals/chats are not shown.
 */
export default function AdminDashboard() {
  const [summary, setSummary] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [riskQueue, setRiskQueue] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getAdminSummary(), getAdminUsers(), getAdminAnalytics(), getAdminRiskQueue()])
      .then(([s, u, a, q]) => { setSummary(s); setUsers(u); setAnalytics(a); setRiskQueue(q); })
      .catch((e) => setError(e.message || "Couldn't load the admin data."));
  }, []);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) => `${u.name} ${u.email} ${u.role}`.toLowerCase().includes(q));
  }, [users, search]);

  const riskByStudent = useMemo(() => new Map(riskQueue.map((x) => [x.student_id, x.risk_level])), [riskQueue]);

  const riskForUser = (u) => u.role === "Student" ? (riskByStudent.get(u.id) || "-") : "-";

  return (
    <div>
      <PageHeader eyebrow="Admin" title="Platform overview" subtitle="Aggregate analytics and account management. Individual journals and chats are never visible here." />
      {error && <p className="text-sm mw-t-brick mb-4">{error}</p>}

      {summary && (
        <div className="grid md:grid-cols-3 gap-5 mb-6">
          {Object.entries(summary).map(([k, v]) => (
            <div key={k} className="mw-card p-5">
              <p className="text-xs mw-t-ink-soft capitalize">{k.replaceAll("_", " ")}</p>
              <p className="font-display text-3xl mw-t-pine-deep mt-1">{v}</p>
            </div>
          ))}
        </div>
      )}

      {analytics && (
        <div className="grid md:grid-cols-2 gap-5 mb-6">
          <section className="mw-card p-6">
            <p className="font-display text-lg mw-t-pine-deep mb-4">Risk distribution</p>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={analytics.risk_distribution} dataKey="value" nameKey="name" innerRadius={55} outerRadius={82} paddingAngle={3}>
                  {analytics.risk_distribution.map((_, i) => <Cell key={i} />)}
                </Pie>
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </section>
          <section className="mw-card p-6">
            <p className="font-display text-lg mw-t-pine-deep mb-4">Weekly check-ins</p>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={analytics.weekly_checkins}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="week" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="checkins" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </section>
        </div>
      )}

      {analytics && (
        <div className="mw-card p-6 mb-8 flex items-start gap-3">
          <AlertTriangle size={18} className="mw-t-brick mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-semibold mw-t-pine-deep">{analytics.emergency_alerts_7d} emergency alert(s) in the last 7 days</p>
            <p className="text-xs mw-t-ink-soft mt-1">{analytics.open_emergency_alerts} emergency alert(s) are currently open.</p>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <p className="font-display text-lg mw-t-pine-deep">User management</p>
        <div className="flex items-center mw-input rounded-sm px-3 w-64">
          <Search size={15} className="mw-t-ink-soft" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search users" className="w-full bg-transparent py-2 px-2 text-sm outline-none" />
        </div>
      </div>

      <div className="mw-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="mw-bg-pine-tint mw-t-pine-deep">
              <tr>
                <th className="text-left font-semibold px-5 py-3">Name</th>
                <th className="text-left font-semibold px-5 py-3">Role</th>
                <th className="text-left font-semibold px-5 py-3">Risk</th>
                <th className="text-left font-semibold px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="mw-divide-line">
              {filteredUsers.map((u) => {
                const risk = riskForUser(u);
                return (
                  <tr key={u.id}>
                    <td className="px-5 py-3"><p className="font-medium mw-t-pine-deep">{u.name}</p><p className="text-xs mw-t-ink-soft">{u.email}</p></td>
                    <td className="px-5 py-3 mw-t-ink-soft">{u.role}</td>
                    <td className="px-5 py-3">{risk === "-" ? <span className="mw-t-ink-soft">—</span> : <RiskBadge level={risk} />}</td>
                    <td className="px-5 py-3"><span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${u.active ? "mw-badge-low" : "mw-badge-high"}`}>{u.active ? "Active" : "Inactive"}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filteredUsers.length === 0 && <p className="p-5 text-sm mw-t-ink-soft">No matching users.</p>}
      </div>
    </div>
  );
}
