import React, { useState } from "react";
import { Leaf, Mail, Lock, User } from "lucide-react";
import { Style, PrimaryButton } from "../../shared/ui";
import { signup, login } from "../../api/authApi";

/**
 * pages/auth/AuthScreen.jsx
 *
 * Same look as the original demo's AuthScreen. Only "Student" actually
 * leads anywhere in this project — Counselor/Admin are kept as options
 * (in case another member's login flow reuses this screen) but there
 * are no dashboards behind them here.
 */
export default function AuthScreen({ onAuthenticated }) {
  const [mode, setMode] = useState("login"); // "login" | "signup"
  const [role, setRole] = useState("Student");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!email || !password || (mode === "signup" && !name)) {
      setError("Please fill in every field to continue.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      const { user } = mode === "login"
        ? await login({ email, password })
        : await signup({ name, email, password, role });
      onAuthenticated(user);
    } catch (err) {
      setError(err.message || "Something went wrong — please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mw-root min-h-screen flex">
      <Style />

      <div className="hidden md:flex md:w-5/12 mw-bg-pine-deep mw-t-paper p-12 flex-col justify-between">
        <div className="flex items-center gap-2 font-display text-xl">
          <Leaf size={20} /> MindWell
        </div>
        <div>
          <p className="mw-serif-italic text-2xl leading-snug opacity-90">
            "The first step wasn't the counselor's office. It was a two-minute check-in between classes."
          </p>
          <p className="mt-4 text-sm opacity-70">— from student feedback during pilot testing</p>
        </div>
        <p className="text-xs opacity-60">Confidential by design. Only flagged risk summaries reach a counselor — never raw journal text.</p>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-sm">
          <div className="md:hidden flex items-center gap-2 font-display text-lg mw-t-pine-deep mb-8">
            <Leaf size={18} /> MindWell
          </div>

          <h1 className="font-display text-3xl mw-t-pine-deep mb-1">
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h1>
          <p className="text-sm mw-t-ink-soft mb-6">
            {mode === "login" ? "Log in to continue your check-ins." : "It takes under a minute."}
          </p>

          {mode === "signup" && (
            <div className="flex gap-2 mb-6">
              {["Student", "Counselor"].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`mw-chip mw-focus px-3 py-1.5 rounded-full text-xs font-semibold ${role === r ? "selected" : "mw-t-ink-soft"}`}
                >
                  {r}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={submit} className="space-y-4">
            {mode === "signup" && (
              <label className="block">
                <span className="text-xs font-semibold mw-t-ink-soft">Full name</span>
                <div className="mt-1 flex items-center mw-input rounded-sm px-3">
                  <User size={16} className="mw-t-ink-soft" />
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-transparent py-2.5 px-2 text-sm outline-none"
                    placeholder="Jamie Rivera"
                  />
                </div>
              </label>
            )}
            <label className="block">
              <span className="text-xs font-semibold mw-t-ink-soft">Email</span>
              <div className="mt-1 flex items-center mw-input rounded-sm px-3">
                <Mail size={16} className="mw-t-ink-soft" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-transparent py-2.5 px-2 text-sm outline-none"
                  placeholder="you@college.edu"
                />
              </div>
            </label>
            <label className="block">
              <span className="text-xs font-semibold mw-t-ink-soft">Password</span>
              <div className="mt-1 flex items-center mw-input rounded-sm px-3">
                <Lock size={16} className="mw-t-ink-soft" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-transparent py-2.5 px-2 text-sm outline-none"
                  placeholder="••••••••"
                />
              </div>
            </label>

            {error && <p className="text-xs mw-t-brick">{error}</p>}

            <PrimaryButton type="submit" className="w-full mt-2" disabled={submitting}>
              {submitting ? "Please wait…" : mode === "login" ? "Log in" : "Create account"}
            </PrimaryButton>
          </form>

          <p className="text-sm mw-t-ink-soft mt-6 text-center">
            {mode === "login" ? "New to MindWell?" : "Already have an account?"}{" "}
            <button
              onClick={() => { setMode(mode === "login" ? "signup" : "login"); setError(""); }}
              className="mw-t-pine font-semibold mw-focus"
            >
              {mode === "login" ? "Create one" : "Log in"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
