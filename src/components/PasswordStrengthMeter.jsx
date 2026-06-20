function getStrength(password) {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return Math.min(score, 4);
}

const LABELS = ["Too weak", "Weak", "Fair", "Good", "Strong"];
const COLORS = ["bg-alert", "bg-alert", "bg-gold", "bg-gold-light", "bg-success"];

export default function PasswordStrengthMeter({ password }) {
  const strength = getStrength(password);

  if (!password) return null;

  return (
    <div className="mt-2">
      <div className="flex gap-1.5 mb-1.5">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded-sm transition-colors ${
              i < strength ? COLORS[strength] : "bg-ink/10"
            }`}
          />
        ))}
      </div>
      <p
        className={`text-xs font-mono ${
          strength <= 1
            ? "text-alert"
            : strength === 2
            ? "text-gold-dim"
            : "text-success"
        }`}
      >
        {LABELS[strength]}
      </p>
    </div>
  );
}
