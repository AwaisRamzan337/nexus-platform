import { useEffect } from "react";
import { Joyride } from "react-joyride";

const STEPS = [
  {
    target: '[data-tour="nav"]',
    content:
      "This is your main navigation. Calendar, video calls, documents, payments, and security all live here.",
    disableBeacon: true,
  },
  {
    target: '[data-tour="stats"]',
    content: "Your key numbers at a glance, tailored to your role.",
  },
  {
    target: '[data-tour="quicklinks"]',
    content: "Jump straight into any module from here.",
  },
];

export default function Walkthrough({ running, setRunning }) {
  useEffect(() => {
    const seen = localStorage.getItem("nexus_tour_seen");
    if (!seen) {
      const timer = setTimeout(() => setRunning(true), 700);
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleCallback(data) {
    const { status } = data;
    if (["finished", "skipped"].includes(status)) {
      setRunning(false);
      localStorage.setItem("nexus_tour_seen", "true");
    }
  }

  return (
    <Joyride
      steps={STEPS}
      run={running}
      continuous
      showSkipButton
      callback={handleCallback}
      styles={{
        options: {
          primaryColor: "#C9A227",
          backgroundColor: "#10192B",
          textColor: "#F7F4EC",
          arrowColor: "#10192B",
          zIndex: 100,
        },
        buttonNext: {
          backgroundColor: "#C9A227",
          color: "#10192B",
          fontWeight: 600,
        },
        buttonBack: {
          color: "#F7F4EC",
        },
      }}
    />
  );
}
