import { useRef } from "react";

export default function OtpInput({ value, onChange, length = 6 }) {
  const refs = useRef([]);

  function handleChange(i, digit) {
    const clean = digit.replace(/[^0-9]/g, "").slice(-1);
    const next = value.split("");
    next[i] = clean;
    const joined = next.join("").slice(0, length);
    onChange(joined);
    if (clean && i < length - 1) {
      refs.current[i + 1]?.focus();
    }
  }

  function handleKeyDown(i, e) {
    if (e.key === "Backspace" && !value[i] && i > 0) {
      refs.current[i - 1]?.focus();
    }
  }

  return (
    <div className="flex gap-2 justify-center">
      {Array.from({ length }).map((_, i) => (
        <input
          key={i}
          ref={(el) => (refs.current[i] = el)}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={value[i] || ""}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          className="w-11 h-12 text-center text-lg font-mono border border-ink-border bg-ink text-parchment rounded-sm focus:border-gold outline-none"
        />
      ))}
    </div>
  );
}
