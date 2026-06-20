import { useState } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import "./../components/nexus-calendar.css";
import PageHeader from "../components/PageHeader";
import { useMeetings } from "../context/MeetingsContext";
import { useAuth } from "../context/AuthContext";

function toDateStr(d) {
  return d.toISOString().slice(0, 10);
}

const STATUS_STYLES = {
  pending: "bg-gold/15 text-gold-dim border-gold/30",
  accepted: "bg-success/10 text-success border-success/30",
  declined: "bg-alert/10 text-alert border-alert/30",
};

export default function CalendarPage() {
  const { user } = useAuth();
  const {
    availability,
    requests,
    confirmedMeetings,
    addSlot,
    removeSlot,
    requestMeeting,
    respondToRequest,
  } = useMeetings();

  const [selectedDate, setSelectedDate] = useState(new Date());
  const [newSlotTime, setNewSlotTime] = useState("");
  const [requestForm, setRequestForm] = useState({
    time: "",
    counterpart: "",
    topic: "",
  });

  const selectedStr = toDateStr(selectedDate);
  const slotsForDay = availability[selectedStr] || [];
  const requestsForDay = requests.filter((r) => r.date === selectedStr);

  function datesWithActivity() {
    const set = new Set([
      ...Object.keys(availability),
      ...requests.map((r) => r.date),
    ]);
    return set;
  }
  const activeDates = datesWithActivity();

  function handleAddSlot(e) {
    e.preventDefault();
    if (!newSlotTime) return;
    addSlot(selectedStr, newSlotTime);
    setNewSlotTime("");
  }

  function handleRequestMeeting(e) {
    e.preventDefault();
    if (!requestForm.time || !requestForm.counterpart) return;
    requestMeeting({
      date: selectedStr,
      time: requestForm.time,
      counterpart: requestForm.counterpart,
      counterpartRole: user?.role === "investor" ? "entrepreneur" : "investor",
      topic: requestForm.topic || "General discussion",
    });
    setRequestForm({ time: "", counterpart: "", topic: "" });
  }

  return (
    <div>
      <PageHeader
        eyebrow="Milestone 2"
        title="Calendar"
        description="Manage your availability and meeting requests with counterparts."
      />

      <div className="px-10 py-8 grid grid-cols-1 lg:grid-cols-[420px_1fr] gap-8">
        <div>
          <Calendar
            className="nexus-calendar"
            value={selectedDate}
            onChange={setSelectedDate}
            tileContent={({ date }) => {
              const ds = toDateStr(date);
              return activeDates.has(ds) ? (
                <span className="tile-dot" />
              ) : null;
            }}
          />

          <div className="mt-6 bg-white border border-ink/10 rounded-sm p-5">
            <p className="font-mono text-xs text-gold-dim uppercase tracking-wider mb-1">
              Selected date
            </p>
            <p className="font-display text-ink text-lg mb-4">
              {selectedDate.toDateString()}
            </p>

            <p className="text-xs uppercase tracking-wider text-slate font-mono mb-2">
              Availability slots
            </p>
            {slotsForDay.length === 0 && (
              <p className="text-sm text-slate-light mb-3">No slots set.</p>
            )}
            <div className="flex flex-wrap gap-2 mb-4">
              {slotsForDay.map((t) => (
                <span
                  key={t}
                  className="flex items-center gap-2 bg-parchment-dim border border-ink/10 rounded-sm px-3 py-1.5 text-sm font-mono"
                >
                  {t}
                  <button
                    onClick={() => removeSlot(selectedStr, t)}
                    className="text-alert hover:text-alert/70 text-xs"
                    aria-label={`Remove ${t} slot`}
                  >
                    ✕
                  </button>
                </span>
              ))}
            </div>

            <form onSubmit={handleAddSlot} className="flex gap-2">
              <input
                type="time"
                value={newSlotTime}
                onChange={(e) => setNewSlotTime(e.target.value)}
                className="flex-1 border border-ink/15 rounded-sm px-3 py-2 text-sm font-mono outline-none focus:border-gold"
              />
              <button
                type="submit"
                className="bg-ink text-parchment text-sm px-4 py-2 rounded-sm hover:bg-ink-light transition-colors"
              >
                Add slot
              </button>
            </form>
          </div>

          <div className="mt-6 bg-white border border-ink/10 rounded-sm p-5">
            <p className="text-xs uppercase tracking-wider text-slate font-mono mb-3">
              Request a meeting on this date
            </p>
            <form onSubmit={handleRequestMeeting} className="space-y-3">
              <input
                type="time"
                value={requestForm.time}
                onChange={(e) =>
                  setRequestForm((f) => ({ ...f, time: e.target.value }))
                }
                className="w-full border border-ink/15 rounded-sm px-3 py-2 text-sm font-mono outline-none focus:border-gold"
              />
              <input
                type="text"
                placeholder="Counterpart name"
                value={requestForm.counterpart}
                onChange={(e) =>
                  setRequestForm((f) => ({ ...f, counterpart: e.target.value }))
                }
                className="w-full border border-ink/15 rounded-sm px-3 py-2 text-sm outline-none focus:border-gold"
              />
              <input
                type="text"
                placeholder="Topic (optional)"
                value={requestForm.topic}
                onChange={(e) =>
                  setRequestForm((f) => ({ ...f, topic: e.target.value }))
                }
                className="w-full border border-ink/15 rounded-sm px-3 py-2 text-sm outline-none focus:border-gold"
              />
              <button
                type="submit"
                className="w-full bg-gold text-ink font-medium text-sm py-2.5 rounded-sm hover:bg-gold-light transition-colors"
              >
                Send request
              </button>
            </form>
          </div>
        </div>

        <div className="space-y-8">
          <section>
            <h3 className="font-display text-ink text-lg mb-3">
              Meeting requests
            </h3>
            <div className="bg-white border border-ink/10 rounded-sm divide-y divide-ink/10">
              {requests.length === 0 && (
                <p className="p-5 text-sm text-slate-light">
                  No meeting requests yet.
                </p>
              )}
              {requests
                .slice()
                .sort((a, b) => a.date.localeCompare(b.date))
                .map((r) => (
                  <div
                    key={r.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-ink font-medium text-sm">
                        {r.counterpart}{" "}
                        <span className="text-slate-light font-mono text-xs uppercase ml-1">
                          {r.counterpartRole}
                        </span>
                      </p>
                      <p className="text-slate text-xs mt-0.5">{r.topic}</p>
                      <p className="font-mono text-xs text-gold-dim mt-1">
                        {r.date} · {r.time}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 flex-wrap">
                      <span
                        className={`text-xs px-2.5 py-1 rounded-sm border font-mono uppercase ${STATUS_STYLES[r.status]}`}
                      >
                        {r.status}
                      </span>
                      {r.status === "pending" && (
                        <>
                          <button
                            onClick={() => respondToRequest(r.id, "accepted")}
                            className="text-xs px-3 py-1.5 rounded-sm bg-success/10 text-success border border-success/30 hover:bg-success/20"
                          >
                            Accept
                          </button>
                          <button
                            onClick={() => respondToRequest(r.id, "declined")}
                            className="text-xs px-3 py-1.5 rounded-sm bg-alert/10 text-alert border border-alert/30 hover:bg-alert/20"
                          >
                            Decline
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </section>

          <section>
            <h3 className="font-display text-ink text-lg mb-3">
              Confirmed meetings
            </h3>
            <div className="bg-white border border-ink/10 rounded-sm divide-y divide-ink/10">
              {confirmedMeetings.length === 0 && (
                <p className="p-5 text-sm text-slate-light">
                  No confirmed meetings yet.
                </p>
              )}
              {confirmedMeetings.map((m) => (
                <div key={m.id} className="p-5 flex items-center gap-4">
                  <div className="font-mono text-xs text-gold-dim border border-gold/30 rounded-sm px-2 py-1 shrink-0">
                    {m.date}
                  </div>
                  <div>
                    <p className="text-ink font-medium text-sm">
                      {m.topic}
                    </p>
                    <p className="text-slate text-xs mt-0.5">
                      with {m.counterpart} at {m.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
