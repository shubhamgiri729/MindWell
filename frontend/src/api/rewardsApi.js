import request from "./client";
import { USE_MOCK } from "./config";

export async function getRewards() {
  if (USE_MOCK) {
    return new Promise((resolve) => setTimeout(() => resolve({
      points: 90,
      current_streak: 4,
      longest_streak: 9,
      last_activity_date: "2026-12-10",
      next_milestone: 7,
      breakdown: { mood: 6, journal: 4, assessment: 1 },
      per_item: { mood: 5, journal: 5, assessment: 15 },
      badges: [
        { key: "first_checkin", name: "First Check-in", description: "Completed your first daily mood check-in.", icon: "calendar-check", earned_at: "2026-12-01T08:00:00Z" },
      ],
      history: [
        { id: 1, activity_type: "mood", description: "Daily mood check-in", points: 5, created_at: "2026-12-10T08:00:00Z" },
      ],
      recent_points: 90,
    }), 200));
  }
  return request("/rewards");
}
