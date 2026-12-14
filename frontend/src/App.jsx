import React, { useEffect, useState } from "react";
import { Leaf, LogOut } from "lucide-react";
import { Style } from "./shared/ui";
import AuthScreen from "./pages/auth/AuthScreen";
import Overview from "./pages/student/Overview";
import MoodJournal from "./pages/student/MoodJournal";
import Assessment from "./pages/student/Assessment";
import Counseling from "./pages/student/Counseling";
import EmergencyButton from "./pages/student/EmergencyAlert";
import Chatbot from "./pages/student/Chatbot";
import Rewards from "./pages/student/Rewards";
import CounselorHome from "./pages/counselor/CounselorHome";
import AdminDashboard from "./pages/admin/AdminDashboard";
import Landing from "./pages/Landing";
import { getCurrentUser, logout } from "./api/authApi";

/**
 * Shell for the whole MindWell app (student core + everything merged from welllmind_dj):
 *   Logged out  -> Landing page -> login / sign-up
 *   Student     -> Overview, Mood & Journal, Self-Assessment, Counseling, AI Support,
 *                  Progress (+ an always-visible Emergency support button)
 *   Counselor   -> Counselor dashboard (emergency alerts, risk queue, appointments)
 *   Admin       -> Admin dashboard + Counselor dashboard
 *
 * At final merge, whoever owns the real app shell will likely replace
 * this file with their own AppShell/router — see frontend/INTEGRATION.md.
 */
const STUDENT_TABS = [
  { key: "overview", label: "Overview" },
  { key: "mood", label: "Mood & Journal" },
  { key: "assessment", label: "Self-Assessment" },
  { key: "counseling", label: "Counseling" },
  { key: "chat", label: "AI Support" },
  { key: "rewards", label: "Progress" },
];
const COUNSELOR_TABS = [{ key: "counselor", label: "Counselor dashboard" }];
const ADMIN_TABS = [{ key: "admin", label: "Admin dashboard" }, { key: "counselor", label: "Counselor dashboard" }];

export default function App() {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [tab, setTab] = useState("overview");
  const [showAuth, setShowAuth] = useState(false);

  // On load, see if a saved token still corresponds to a valid session
  // (mock mode: a saved mock user; real mode: GET /api/auth/me).
  useEffect(() => {
    let cancelled = false;
    getCurrentUser()
      .then((restoredUser) => { if (!cancelled) setUser(restoredUser); })
      .finally(() => { if (!cancelled) setCheckingSession(false); });
    return () => { cancelled = true; };
  }, []);

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setShowAuth(false);
    setTab("overview");
  };

  const isStaff = user?.role === "Counselor" || user?.role === "Admin";
  const TABS = user?.role === "Admin" ? ADMIN_TABS : user?.role === "Counselor" ? COUNSELOR_TABS : STUDENT_TABS;
  // if the saved tab doesn't exist for this role (e.g. just logged in as a counselor), fall back to the first one
  const activeTab = TABS.some((t) => t.key === tab) ? tab : TABS[0].key;

  if (checkingSession) {
    return (
      <div className="mw-root min-h-screen flex items-center justify-center">
        <Style />
        <p className="text-sm mw-t-ink-soft">Loading…</p>
      </div>
    );
  }

  if (!user) {
    return showAuth ? <AuthScreen onAuthenticated={setUser} /> : <Landing onEnter={() => setShowAuth(true)} />;
  }

  return (
    <div className="mw-root min-h-screen">
      <Style />

      <header className="border-b mw-b-line mw-bg-paper-raised">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Leaf size={20} className="mw-t-pine" />
            <span className="font-display text-lg mw-t-pine-deep">MindWell</span>
            <span className="text-xs mw-t-ink-soft ml-1">{user.role === "Admin" ? "admin portal" : isStaff ? "counselor portal" : "student portal"}</span>
          </div>
          <nav className="flex flex-wrap gap-x-5 gap-y-1">
            {TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`mw-nav-link mw-focus text-sm font-medium pb-1 ${activeTab === t.key ? "active" : ""}`}
              >
                {t.label}
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            {!isStaff && <EmergencyButton compact />}
            <span className="text-sm mw-t-ink-soft hidden sm:inline">{user.name}</span>
            <button onClick={handleLogout} className="mw-focus mw-t-ink-soft hover:mw-t-brick" title="Log out">
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10">
        {activeTab === "overview" && <Overview onNavigate={setTab} user={user} />}
        {activeTab === "mood" && <MoodJournal />}
        {activeTab === "assessment" && <Assessment />}
        {activeTab === "counseling" && <Counseling />}
        {activeTab === "chat" && <Chatbot user={user} />}
        {activeTab === "rewards" && <Rewards />}
        {activeTab === "counselor" && <CounselorHome />}
        {activeTab === "admin" && <AdminDashboard />}
      </main>
    </div>
  );
}
