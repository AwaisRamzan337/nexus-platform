# Nexus — Investor & Entrepreneur Collaboration Platform

A frontend prototype built for the Nexus internship task. Built from scratch
in React (Vite) rather than forked from the base repo, per the internship's
"build from scratch" track.

## Tech stack

- **React 19** + **Vite** — app shell and build tooling
- **React Router** — client-side routing, protected dashboard routes
- **Tailwind CSS** — utility-first styling, theme tokens in `tailwind.config.js`
- **react-calendar** — calendar UI for scheduling
- **react-joyride** — guided product walkthrough
- **Browser APIs** — `getUserMedia` / `getDisplayMedia` for the video call mock,
  `<canvas>` for the e-signature pad

State is held in React Context (`src/context/`) and persisted to
`localStorage` so a refresh doesn't lose your data. There is no backend —
every "API call" in this prototype (payments, signatures, meeting requests)
is simulated on the client.

## Project structure

```
src/
├── components/       # Reusable UI pieces (PageHeader, SignaturePad, OtpInput, ...)
├── context/          # App state: AuthContext, MeetingsContext, WalletContext
├── layouts/          # DashboardLayout (sidebar + outlet)
├── pages/            # One file per route: Login, Overview, Calendar, Calls,
│                     # Documents, Payments, Security
├── App.jsx           # Router + context provider tree
├── main.jsx          # Vite entry point
└── index.css         # Theme fonts + Tailwind base
```

### How routing & auth work

`AuthContext` holds a mock user (`{ name, role }`) in `localStorage`.
`ProtectedRoute` redirects to `/login` if no user is set. After the
2-step login (credentials → OTP), the user lands on `/dashboard`, which
renders `DashboardLayout` (sidebar) wrapping nested routes for each module.

### How feature state works

Each major feature has its own context so data can be shared across pages
(e.g. a confirmed meeting from the Calendar shows up on the Overview and
inside Video Calls):

- `MeetingsContext` — availability slots + meeting requests + confirmed meetings
- `WalletContext` — wallet balance + transaction history

## Milestones implemented

- [x] **M1** — Project setup, theme, routing
- [x] **M2** — Calendar: availability slots, meeting requests, accept/decline
- [x] **M3** — Video calls: start/end, mic/cam toggle, screen share
- [x] **M4** — Document chamber: upload, preview, e-signature, status labels
- [x] **M5** — Payments: deposit/withdraw/transfer, history, wallet, deal funding
- [x] **M6** — Security: password strength, OTP 2FA mock, role-based UI
- [x] **M7** — Integration: nav, mobile responsive, guided walkthrough

## Running locally

```bash
npm install
npm run dev
```

## Building for production

```bash
npm run build
```

## Known limitations (by design, since this is a frontend-only mock)

- No real backend — all data is simulated and stored in `localStorage`
  or in-memory (uploaded documents don't survive a refresh).
- Video calls show your real camera locally, but there's no real second
  participant — no signaling server is wired up.
- Payments, OTP codes, and e-signatures are simulated for demo purposes.
