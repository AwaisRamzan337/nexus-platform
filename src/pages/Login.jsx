import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import PasswordStrengthMeter from "../components/PasswordStrengthMeter";
import OtpInput from "../components/OtpInput";

const MOCK_OTP = "123456";

export default function Login() {
  const [step, setStep] = useState("credentials");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("investor");
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState("");

  const navigate = useNavigate();
  const { login } = useAuth();

  function handleCredentialsSubmit(e) {
    e.preventDefault();
    if (!name.trim() || !password) return;
    setStep("otp");
  }

  function handleOtpSubmit(e) {
    e.preventDefault();
    if (otp !== MOCK_OTP) {
      setOtpError("Incorrect code. Try the hint below.");
      return;
    }
    login(name.trim(), role);
    navigate("/dashboard");
  }

  return (
    <div className="min-h-screen bg-ink flex items-center justify-center px-6 font-body">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <span className="font-mono text-gold text-xs tracking-[0.2em] uppercase">
            Ledger 001
          </span>
          <h1 className="font-display text-parchment text-4xl mt-3 mb-2">
            Nexus
          </h1>
          <p className="text-slate-light text-sm">
            Where capital meets conviction.
          </p>
        </div>

        {step === "credentials" && (
          <form
            onSubmit={handleCredentialsSubmit}
            className="bg-ink-light border border-ink-border rounded-sm p-8"
          >
            <div className="mb-5">
              <label className="block text-parchment/80 text-xs uppercase tracking-wider mb-2 font-mono">
                Your name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jordan Hale"
                className="w-full bg-ink border border-ink-border rounded-sm px-4 py-3 text-parchment placeholder-slate focus:border-gold outline-none transition-colors"
              />
            </div>

            <div className="mb-6">
              <label className="block text-parchment/80 text-xs uppercase tracking-wider mb-2 font-mono">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-ink border border-ink-border rounded-sm px-4 py-3 text-parchment placeholder-slate focus:border-gold outline-none transition-colors"
              />
              <PasswordStrengthMeter password={password} />
            </div>

            <div className="mb-8">
              <label className="block text-parchment/80 text-xs uppercase tracking-wider mb-3 font-mono">
                Sign in as
              </label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { key: "investor", label: "Investor" },
                  { key: "entrepreneur", label: "Entrepreneur" },
                ].map((r) => (
                  <button
                    type="button"
                    key={r.key}
                    onClick={() => setRole(r.key)}
                    className={`py-3 rounded-sm text-sm font-medium border transition-colors ${
                      role === r.key
                        ? "bg-gold text-ink border-gold"
                        : "bg-transparent text-parchment/70 border-ink-border hover:border-gold/50"
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-gold hover:bg-gold-light text-ink font-semibold py-3 rounded-sm transition-colors"
            >
              Continue
            </button>
          </form>
        )}

        {step === "otp" && (
          <form
            onSubmit={handleOtpSubmit}
            className="bg-ink-light border border-ink-border rounded-sm p-8"
          >
            <p className="font-mono text-xs uppercase tracking-wider text-gold-dim mb-2">
              Step 2 of 2
            </p>
            <h2 className="font-display text-parchment text-xl mb-2">
              Verify it's you
            </h2>
            <p className="text-slate-light text-sm mb-6">
              Enter the 6-digit code sent to your device.
            </p>

            <div className="mb-4">
              <OtpInput value={otp} onChange={setOtp} />
            </div>

            {otpError && (
              <p className="text-alert text-xs text-center mb-4">
                {otpError}
              </p>
            )}

            <p className="text-center text-xs text-slate-light font-mono mb-6">
              Prototype hint: the code is {MOCK_OTP}
            </p>

            <button
              type="submit"
              className="w-full bg-gold hover:bg-gold-light text-ink font-semibold py-3 rounded-sm transition-colors mb-3"
            >
              Verify & sign in
            </button>
            <button
              type="button"
              onClick={() => {
                setStep("credentials");
                setOtp("");
                setOtpError("");
              }}
              className="w-full text-slate-light hover:text-parchment text-xs font-mono"
            >
              ← Back
            </button>
          </form>
        )}

        <p className="text-center text-slate-light text-xs mt-6 font-mono">
          Mock auth & 2FA — no real verification in this prototype.
        </p>
      </div>
    </div>
  );
}
