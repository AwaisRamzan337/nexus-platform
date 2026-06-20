import { createContext, useContext, useState } from "react";
import { useAuth } from "./AuthContext";

const MeetingsContext = createContext(null);

const STORAGE_KEY = "nexus_meetings_state";

function loadInitial() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) return JSON.parse(saved);

  const today = new Date();
  const fmt = (d) => d.toISOString().slice(0, 10);
  const inDays = (n) => {
    const d = new Date(today);
    d.setDate(d.getDate() + n);
    return fmt(d);
  };

  return {
    availability: {
      [inDays(1)]: ["10:00", "14:00"],
      [inDays(3)]: ["09:30", "11:00", "16:00"],
    },
    requests: [
      {
        id: "req-1",
        date: inDays(1),
        time: "10:00",
        counterpart: "Sana Tariq",
        counterpartRole: "investor",
        status: "pending",
        topic: "Seed round discussion",
      },
      {
        id: "req-2",
        date: inDays(3),
        time: "11:00",
        counterpart: "Bilal Ahmed",
        counterpartRole: "entrepreneur",
        status: "accepted",
        topic: "Term sheet walkthrough",
      },
      {
        id: "req-3",
        date: inDays(5),
        time: "13:00",
        counterpart: "Hina Raza",
        counterpartRole: "investor",
        status: "declined",
        topic: "Follow-up call",
      },
    ],
  };
}

export function MeetingsProvider({ children }) {
  const [state, setState] = useState(loadInitial);
  const { user } = useAuth();

  function persist(next) {
    setState(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }

  function addSlot(dateStr, time) {
    const existing = state.availability[dateStr] || [];
    if (existing.includes(time)) return;
    const next = {
      ...state,
      availability: {
        ...state.availability,
        [dateStr]: [...existing, time].sort(),
      },
    };
    persist(next);
  }

  function removeSlot(dateStr, time) {
    const existing = state.availability[dateStr] || [];
    const next = {
      ...state,
      availability: {
        ...state.availability,
        [dateStr]: existing.filter((t) => t !== time),
      },
    };
    persist(next);
  }

  function requestMeeting({ date, time, counterpart, counterpartRole, topic }) {
    const next = {
      ...state,
      requests: [
        ...state.requests,
        {
          id: `req-${Date.now()}`,
          date,
          time,
          counterpart,
          counterpartRole,
          topic,
          status: "pending",
        },
      ],
    };
    persist(next);
  }

  function respondToRequest(id, status) {
    const next = {
      ...state,
      requests: state.requests.map((r) =>
        r.id === id ? { ...r, status } : r
      ),
    };
    persist(next);
  }

  const confirmedMeetings = state.requests.filter(
    (r) => r.status === "accepted"
  );
  const pendingRequests = state.requests.filter((r) => r.status === "pending");

  return (
    <MeetingsContext.Provider
      value={{
        availability: state.availability,
        requests: state.requests,
        confirmedMeetings,
        pendingRequests,
        addSlot,
        removeSlot,
        requestMeeting,
        respondToRequest,
      }}
    >
      {children}
    </MeetingsContext.Provider>
  );
}

export function useMeetings() {
  return useContext(MeetingsContext);
}
