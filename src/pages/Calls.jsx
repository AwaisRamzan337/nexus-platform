import { useEffect, useRef, useState } from "react";
import PageHeader from "../components/PageHeader";
import { useAuth } from "../context/AuthContext";
import { useMeetings } from "../context/MeetingsContext";

function formatDuration(seconds) {
  const m = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

export default function Calls() {
  const { user } = useAuth();
  const { confirmedMeetings } = useMeetings();

  const [inCall, setInCall] = useState(false);
  const [activeMeeting, setActiveMeeting] = useState(null);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [screenSharing, setScreenSharing] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [mediaError, setMediaError] = useState(null);

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const screenStreamRef = useRef(null);
  const timerRef = useRef(null);

  async function startCamera() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      setMediaError(null);
    } catch (err) {
      setMediaError(
        "Camera/mic access wasn't granted. The call will run without local video."
      );
    }
  }

  function stopAllStreams() {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    screenStreamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    screenStreamRef.current = null;
  }

  async function handleStartCall(meeting) {
    setActiveMeeting(meeting || null);
    setInCall(true);
    setSeconds(0);
    setMicOn(true);
    setCamOn(true);
    setScreenSharing(false);
    await startCamera();
  }

  function handleEndCall() {
    stopAllStreams();
    setInCall(false);
    setActiveMeeting(null);
    clearInterval(timerRef.current);
  }

  function toggleMic() {
    const next = !micOn;
    setMicOn(next);
    streamRef.current
      ?.getAudioTracks()
      .forEach((t) => (t.enabled = next));
  }

  function toggleCam() {
    const next = !camOn;
    setCamOn(next);
    streamRef.current
      ?.getVideoTracks()
      .forEach((t) => (t.enabled = next));
  }

  async function toggleScreenShare() {
    if (!screenSharing) {
      try {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
        });
        screenStreamRef.current = screenStream;
        if (videoRef.current) videoRef.current.srcObject = screenStream;
        setScreenSharing(true);

        screenStream.getVideoTracks()[0].onended = () => {
          revertToCamera();
        };
      } catch (err) {
        // user cancelled the share dialog
      }
    } else {
      revertToCamera();
    }
  }

  function revertToCamera() {
    screenStreamRef.current?.getTracks().forEach((t) => t.stop());
    screenStreamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = streamRef.current;
    setScreenSharing(false);
  }

  useEffect(() => {
    if (inCall) {
      timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [inCall]);

  useEffect(() => {
    return () => stopAllStreams();
  }, []);

  if (!inCall) {
    return (
      <div>
        <PageHeader
          eyebrow="Milestone 3"
          title="Video Calls"
          description="Start an ad-hoc call, or join a confirmed meeting from your calendar."
        />

        <div className="px-10 py-8 max-w-2xl">
          {mediaError && (
            <p className="text-alert text-sm bg-alert/10 border border-alert/30 rounded-sm p-3 mb-6">
              {mediaError}
            </p>
          )}

          <button
            onClick={() => handleStartCall(null)}
            className="bg-gold hover:bg-gold-light text-ink font-medium px-6 py-3 rounded-sm transition-colors mb-8"
          >
            Start ad-hoc call
          </button>

          <h3 className="font-display text-ink text-lg mb-3">
            Confirmed meetings
          </h3>
          <div className="bg-white border border-ink/10 rounded-sm divide-y divide-ink/10">
            {confirmedMeetings.length === 0 && (
              <p className="p-5 text-sm text-slate-light">
                No confirmed meetings to join. Schedule one from the Calendar.
              </p>
            )}
            {confirmedMeetings.map((m) => (
              <div
                key={m.id}
                className="p-5 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="text-ink font-medium text-sm">{m.topic}</p>
                  <p className="text-slate text-xs mt-0.5">
                    with {m.counterpart} · {m.date} at {m.time}
                  </p>
                </div>
                <button
                  onClick={() => handleStartCall(m)}
                  className="text-sm px-4 py-2 rounded-sm bg-ink text-parchment hover:bg-ink-light transition-colors shrink-0"
                >
                  Join call
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ink flex flex-col">
      <div className="px-8 py-5 flex items-center justify-between border-b border-ink-border">
        <div>
          <p className="text-parchment font-display text-lg">
            {activeMeeting ? activeMeeting.topic : "Ad-hoc call"}
          </p>
          <p className="text-slate-light text-xs font-mono mt-0.5">
            {activeMeeting ? `with ${activeMeeting.counterpart}` : "No counterpart linked"}
          </p>
        </div>
        <span className="font-mono text-gold text-sm">
          {formatDuration(seconds)}
        </span>
      </div>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 p-6">
        <div className="relative bg-ink-light rounded-sm overflow-hidden flex items-center justify-center min-h-[300px]">
          {camOn || screenSharing ? (
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-20 h-20 rounded-full bg-gold/20 text-gold flex items-center justify-center font-display text-2xl">
              {user?.name?.[0]?.toUpperCase() || "?"}
            </div>
          )}
          <span className="absolute bottom-3 left-3 text-parchment text-xs font-mono bg-ink/60 px-2 py-1 rounded-sm">
            {user?.name || "You"} {screenSharing && "· sharing screen"}
          </span>
          {!micOn && (
            <span className="absolute top-3 right-3 text-alert text-xs font-mono bg-ink/60 px-2 py-1 rounded-sm">
              Muted
            </span>
          )}
        </div>

        <div className="relative bg-ink-light rounded-sm overflow-hidden flex items-center justify-center min-h-[300px]">
          <div className="w-20 h-20 rounded-full bg-slate/30 text-parchment flex items-center justify-center font-display text-2xl">
            {activeMeeting?.counterpart?.[0]?.toUpperCase() || "?"}
          </div>
          <span className="absolute bottom-3 left-3 text-parchment text-xs font-mono bg-ink/60 px-2 py-1 rounded-sm">
            {activeMeeting?.counterpart || "Waiting for counterpart"}
          </span>
        </div>
      </div>

      <div className="py-6 flex flex-wrap items-center justify-center gap-3 px-4 border-t border-ink-border">
        <button
          onClick={toggleMic}
          className={`px-4 py-3 rounded-sm text-sm font-medium transition-colors ${
            micOn
              ? "bg-ink-light text-parchment hover:bg-ink-border"
              : "bg-alert text-parchment"
          }`}
        >
          {micOn ? "Mute" : "Unmute"}
        </button>
        <button
          onClick={toggleCam}
          className={`px-4 py-3 rounded-sm text-sm font-medium transition-colors ${
            camOn
              ? "bg-ink-light text-parchment hover:bg-ink-border"
              : "bg-alert text-parchment"
          }`}
        >
          {camOn ? "Stop video" : "Start video"}
        </button>
        <button
          onClick={toggleScreenShare}
          className={`px-4 py-3 rounded-sm text-sm font-medium transition-colors ${
            screenSharing
              ? "bg-gold text-ink"
              : "bg-ink-light text-parchment hover:bg-ink-border"
          }`}
        >
          {screenSharing ? "Stop sharing" : "Share screen"}
        </button>
        <button
          onClick={handleEndCall}
          className="px-6 py-3 rounded-sm text-sm font-medium bg-alert text-parchment hover:bg-alert/80 transition-colors"
        >
          End call
        </button>
      </div>
    </div>
  );
}
