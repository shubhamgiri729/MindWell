import request from "./client";
import { USE_MOCK } from "./config";

const delay = (v) => new Promise((r) => setTimeout(() => r(v), 250));

export async function getAdminSummary() {
  if (USE_MOCK) return delay({ users: 3, mood_entries: 12, assessments: 4, chat_messages: 9, appointments: 2, emergency_alerts: 1 });
  return request("/admin/summary");
}

export async function getAdminUsers() {
  if (USE_MOCK) return delay([
    { id: 1, name: "Demo Student", email: "student@demo.edu", role: "Student", active: true },
    { id: 2, name: "Dr. Sharma", email: "sharma@mindwell.local", role: "Counselor", active: true },
  ]);
  return request("/admin/users");
}


export async function getAdminAnalytics() {
  if (USE_MOCK) return delay({
    risk_distribution: [{ name: "Low", value: 2 }, { name: "Moderate", value: 1 }, { name: "High", value: 0 }],
    weekly_checkins: [{ week: "W1", checkins: 3 }, { week: "W2", checkins: 5 }, { week: "W3", checkins: 4 }, { week: "W4", checkins: 7 }],
    emergency_alerts_7d: 1,
    open_emergency_alerts: 0,
  });
  return request("/admin/analytics");
}


export async function getAdminRiskQueue() {
  if (USE_MOCK) return delay([]);
  return request("/risk-queue");
}
