import { useRef, useState } from "react";

export default function SignaturePad({ onSave, onCancel }) {
  const canvasRef = useRef(null);
  const drawing = useRef(false);
  const [hasDrawn, setHasDrawn] = useState(false);

  function getPos(e) {
    const rect = canvasRef.current.getBoundingClientRect();
    const point = e.touches ? e.touches[0] : e;
    return {
      x: point.clientX - rect.left,
      y: point.clientY - rect.top,
    };
  }

  function start(e) {
    drawing.current = true;
    const ctx = canvasRef.current.getContext("2d");
    const { x, y } = getPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  }

  function move(e) {
    if (!drawing.current) return;
    e.preventDefault();
    const ctx = canvasRef.current.getContext("2d");
    const { x, y } = getPos(e);
    ctx.lineTo(x, y);
    ctx.strokeStyle = "#10192B";
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.stroke();
    setHasDrawn(true);
  }

  function end() {
    drawing.current = false;
  }

  function clear() {
    const ctx = canvasRef.current.getContext("2d");
    ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    setHasDrawn(false);
  }

  function handleSave() {
    if (!hasDrawn) return;
    onSave(canvasRef.current.toDataURL("image/png"));
  }

  return (
    <div className="bg-white border border-ink/10 rounded-sm p-6 w-full max-w-md">
      <p className="font-display text-ink text-lg mb-1">Sign document</p>
      <p className="text-slate text-xs mb-4">
        Draw your signature in the box below.
      </p>
      <canvas
        ref={canvasRef}
        width={400}
        height={160}
        className="w-full border border-dashed border-ink/20 rounded-sm bg-parchment-dim/40 touch-none"
        onMouseDown={start}
        onMouseMove={move}
        onMouseUp={end}
        onMouseLeave={end}
        onTouchStart={start}
        onTouchMove={move}
        onTouchEnd={end}
      />
      <div className="flex gap-2 mt-4">
        <button
          onClick={clear}
          className="px-4 py-2 text-sm rounded-sm bg-parchment-dim text-ink hover:bg-ink/10 transition-colors"
        >
          Clear
        </button>
        <button
          onClick={onCancel}
          className="px-4 py-2 text-sm rounded-sm bg-parchment-dim text-ink hover:bg-ink/10 transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={handleSave}
          disabled={!hasDrawn}
          className="ml-auto px-5 py-2 text-sm rounded-sm bg-gold text-ink font-medium hover:bg-gold-light disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Save signature
        </button>
      </div>
    </div>
  );
}
