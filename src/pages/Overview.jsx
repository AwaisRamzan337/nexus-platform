import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useMeetings } from "../context/MeetingsContext";
import { useWallet } from "../context/WalletContext";
import PageHeader from "../components/PageHeader";

export default function Overview() {
  const { user } = useAuth();
  const { confirmedMeetings, pendingRequests } = useMeetings();
  const { balance } = useWallet();

  const cards =
    user?.role === "investor"
      ? [
          { num: "01", label: "Active Deals", value: "4" },
          { num: "02", label: "Wallet Balance", value: `$${balance.toLocaleString()}` },
          { num: "03", label: "Pending Signatures", value: "2" },
        ]
      : [
          { num: "01", label: "Open Rounds", value: "1" },
          { num: "02", label: "Wallet Balance", value: `$${balance.toLocaleString()}` },
          { num: "03", label: "Documents in Review", value: "3" },
        ];

  return (
    <div>
      <PageHeader
        eyebrow="Overview"
        title={`Welcome back, ${user?.name?.split(" ")[0] || "there"}`}
        description={
          user?.role === "investor"
            ? "Here's where your capital stands today."
            : "Here's where your raise stands today."
        }
      />

      <div data-tour="stats" className="px-10 py-8 grid grid-cols-1 md:grid-cols-3 gap-5">
        {cards.map((c) => (
          <div
            key={c.num}
            className="bg-white border border-ink/10 rounded-sm p-6"
          >
            <span className="font-mono text-gold-dim text-xs">{c.num}</span>
            <p className="text-slate text-xs uppercase tracking-wider mt-3 mb-1">
              {c.label}
            </p>
            <p className="font-display text-ink text-3xl">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="px-10 pb-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-ink/10 rounded-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-ink text-lg">
              Confirmed meetings
            </h3>
            {pendingRequests.length > 0 && (
              <span className="text-xs font-mono text-gold-dim border border-gold/30 rounded-sm px-2 py-1">
                {pendingRequests.length} pending
              </span>
            )}
          </div>
          {confirmedMeetings.length === 0 && (
            <p className="text-sm text-slate-light">
              No confirmed meetings yet. Head to the calendar to schedule one.
            </p>
          )}
          <div className="space-y-3">
            {confirmedMeetings.slice(0, 4).map((m) => (
              <div
                key={m.id}
                className="flex items-center gap-3 border-b border-ink/5 pb-3 last:border-0 last:pb-0"
              >
                <span className="font-mono text-xs text-gold-dim border border-gold/30 rounded-sm px-2 py-1 shrink-0">
                  {m.date}
                </span>
                <div>
                  <p className="text-ink text-sm font-medium">{m.topic}</p>
                  <p className="text-slate-light text-xs">
                    with {m.counterpart} at {m.time}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div data-tour="quicklinks" className="bg-white border border-ink/10 rounded-sm p-6">
          <h3 className="font-display text-ink text-lg mb-4">Quick links</h3>
          <div className="flex flex-wrap gap-3">
            {[
              ["Calendar", "/dashboard/calendar"],
              ["Video Calls", "/dashboard/calls"],
              ["Documents", "/dashboard/documents"],
              ["Payments", "/dashboard/payments"],
            ].map(([label, to]) => (
              <Link
                key={to}
                to={to}
                className="px-4 py-2 bg-ink text-parchment text-sm rounded-sm hover:bg-ink-light transition-colors"
              >
                {label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
