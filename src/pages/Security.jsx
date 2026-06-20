import { useState } from "react";
import PageHeader from "../components/PageHeader";
import { useAuth } from "../context/AuthContext";
import PasswordStrengthMeter from "../components/PasswordStrengthMeter";

const ROLE_ACCESS = {
  investor: [
    "Browse and fund entrepreneur deals",
    "View portfolio-wide wallet balance",
    "Schedule meetings with founders",
    "Sign term sheets and deal documents",
  ],
  entrepreneur: [
    "Receive and track funding into your wallet",
    "Manage availability for investor meetings",
    "Upload and send documents for signature",
    "View documents pending investor review",
  ],
};

export default function Security() {
  const { user } = useAuth();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [twoFaEnabled, setTwoFaEnabled] = useState(true);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  function handlePasswordSave(e) {
    e.preventDefault();
    setSaved(false);
    if (!newPassword || newPassword.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords don't match.");
      return;
    }
    setError("");
    setSaved(true);
    setNewPassword("");
    setConfirmPassword("");
  }

  return (
    <div>
      <PageHeader
        eyebrow="Milestone 6"
        title="Security & Access"
        description="Manage your password, two-factor authentication, and see what your role can access."
      />

      <div className="px-10 py-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-ink/10 rounded-sm p-6">
          <h3 className="font-display text-ink text-lg mb-4">
            Change password
          </h3>
          <form onSubmit={handlePasswordSave} className="space-y-3">
            <div>
              <label className="block text-xs uppercase tracking-wider text-slate font-mono mb-1.5">
                New password
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full border border-ink/15 rounded-sm px-3 py-2 text-sm outline-none focus:border-gold"
              />
              <PasswordStrengthMeter password={newPassword} />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-slate font-mono mb-1.5">
                Confirm password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full border border-ink/15 rounded-sm px-3 py-2 text-sm outline-none focus:border-gold"
              />
            </div>

            {error && <p className="text-alert text-xs">{error}</p>}
            {saved && (
              <p className="text-success text-xs">
                Password updated for this session.
              </p>
            )}

            <button
              type="submit"
              className="bg-ink text-parchment text-sm font-medium px-5 py-2.5 rounded-sm hover:bg-ink-light transition-colors"
            >
              Save password
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-ink/10">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-ink font-medium text-sm">
                  Two-factor authentication
                </p>
                <p className="text-slate text-xs mt-0.5">
                  Require an OTP code at every sign-in.
                </p>
              </div>
              <button
                onClick={() => setTwoFaEnabled((v) => !v)}
                className={`w-12 h-6 rounded-full relative transition-colors ${
                  twoFaEnabled ? "bg-success" : "bg-ink/15"
                }`}
                aria-label="Toggle two-factor authentication"
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                    twoFaEnabled ? "translate-x-6" : ""
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white border border-ink/10 rounded-sm p-6">
          <h3 className="font-display text-ink text-lg mb-1">
            Role-based access
          </h3>
          <p className="text-slate text-xs mb-4">
            Signed in as{" "}
            <span className="font-mono text-gold-dim uppercase">
              {user?.role}
            </span>
          </p>

          <ul className="space-y-3">
            {ROLE_ACCESS[user?.role]?.map((item, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="font-mono text-xs text-gold-dim border border-gold/30 rounded-sm px-1.5 py-0.5 mt-0.5 shrink-0">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="text-ink text-sm">{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6 pt-6 border-t border-ink/10">
            <p className="text-xs uppercase tracking-wider text-slate font-mono mb-2">
              Other role
            </p>
            <p className="text-slate-light text-xs">
              {user?.role === "investor" ? "Entrepreneurs" : "Investors"} on
              Nexus see a different dashboard tailored to their side of the
              deal — sign out and switch roles at login to compare.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
