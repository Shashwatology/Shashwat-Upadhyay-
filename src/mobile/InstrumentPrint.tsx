import { useLayoutEffect, useRef } from "react";

export default function InstrumentPrint({ pulse }: { pulse: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    const w = 800,
      h = 340;
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = pulse ? "#77b6a73d" : "#d5aac629";
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 26) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 26) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    if (pulse) {
      for (let trace = 0; trace < 5; trace++) {
        ctx.beginPath();
        ctx.lineWidth = trace === 2 ? 3 : 1.4;
        ctx.strokeStyle = trace === 2 ? "#ffdb9e" : "#8cd1bc";
        for (let x = 0; x <= w; x += 2) {
          const t = ((x + trace * 12) % 185) / 185;
          const peak = (c: number, spread: number) =>
            Math.exp(-((t - c) ** 2) / spread);
          const y =
            75 +
            trace * 38 +
            4 * Math.sin(x / 78) -
            27 * peak(0.3, 0.005) +
            10 * peak(0.46, 0.002) -
            72 * peak(0.5, 0.0007) +
            28 * peak(0.54, 0.0018) -
            19 * peak(0.73, 0.01);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    } else {
      for (let row = 0; row < 13; row++)
        for (let col = 0; col < 27; col++) {
          const mark = (row * 17 + col * 11 + col * row) % 23;
          ctx.fillStyle =
            mark < 3 ? "#ffb879" : mark < 10 ? "#c9a1c5" : "#816c87";
          ctx.fillRect(
            8 + col * 30,
            13 + row * 25,
            mark < 3 ? 14 : 4,
            mark < 3 ? 5 : 3,
          );
        }
    }
  }, [pulse]);
  return (
    <canvas
      className="instrument-print"
      aria-hidden="true"
      ref={ref}
      width={800}
      height={340}
    />
  );
}
