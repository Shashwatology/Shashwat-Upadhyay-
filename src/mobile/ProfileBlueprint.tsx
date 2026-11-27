import { useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import { Layers, MoveHorizontal } from "lucide-react";
import gsap from "gsap";

type Point = readonly [number, number];

// These are the continuous outlines of two hand-lettered block initials.
const initials: readonly (readonly Point[])[] = [
  [
    [0, 0],
    [4.5, 0],
    [4.5, 1.24],
    [1.28, 1.24],
    [1.28, 2.42],
    [4.5, 2.42],
    [4.5, 6],
    [0, 6],
    [0, 4.76],
    [3.22, 4.76],
    [3.22, 3.66],
    [0, 3.66],
  ],
  [
    [5.7, 0],
    [6.98, 0],
    [6.98, 4.76],
    [9.12, 4.76],
    [9.12, 0],
    [10.4, 0],
    [10.4, 6],
    [5.7, 6],
  ],
];

function drawBlueprint(
  canvas: HTMLCanvasElement,
  dark: boolean,
  separation: number,
  turn: number,
) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx || !width || !height) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const bitmapWidth = Math.round(width * dpr),
    bitmapHeight = Math.round(height * dpr);
  if (canvas.width !== bitmapWidth || canvas.height !== bitmapHeight) {
    canvas.width = bitmapWidth;
    canvas.height = bitmapHeight;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const paper = dark ? "#111213" : "#fff";
  const pencil = dark ? "#d2d5d7" : "#575b60";
  const hatch = dark ? "#73787b" : "#abb0b3";
  const guide = dark ? "#26292b" : "#eff0f0";
  const extrusion = 0.7;
  const angle = Math.PI / 4 + turn;
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const drawingWidth = 10.4 * cos + 6 * sin;
  const drawingHeight = (10.4 * sin + 6 * cos) * 0.58 + extrusion;
  const margin = Math.min(width * 0.065, height * 0.09);
  const scale =
    Math.min(
      (width - margin * 2) / 12.1,
      (height - margin * 2) / 8.0,
    ) *
    (1 - separation * 0.12);
  const left = (width - drawingWidth * scale) / 2;
  const top =
    (height - drawingHeight * scale) / 2 + (10.4 * sin * 0.58 + separation * 0.6) * scale;
  const project = ([x, y]: Point): Point => [
    left + (x * cos + y * sin) * scale,
    top + (y * cos - x * sin) * 0.58 * scale,
  ];

  function outline(points: readonly Point[]): Path2D {
    const path = new Path2D();
    path.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++)
      path.lineTo(points[i][0], points[i][1]);
    path.closePath();
    return path;
  }

  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, width, height);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.strokeStyle = guide;
  ctx.lineWidth = 0.55;
  ctx.beginPath();
  const guideLines: readonly (readonly [Point, Point])[] = [
    [
      [-30, 0],
      [35, 0],
    ],
    [
      [-30, 6],
      [35, 6],
    ],
    [
      [0, -30],
      [0, 35],
    ],
    [
      [10.4, -30],
      [10.4, 35],
    ],
  ];
  for (const [start, end] of guideLines) {
    ctx.moveTo(...project(start));
    ctx.lineTo(...project(end));
  }
  ctx.stroke();

  // The U is farther away on the projection, so the foreground S paints last.
  for (const letter of [...initials].reverse()) {
    const base = letter.map(project);
    const lift = separation * scale * (letter === initials[0] ? 1.1 : 1.55);
    const points: Point[] = base.map(([x, y]) => [x, y - lift]);
    const depth = extrusion * scale;
    if (separation > 0) {
      ctx.save();
      ctx.globalAlpha = separation * 0.8;
      ctx.strokeStyle = pencil;
      ctx.lineWidth = 0.8;
      ctx.setLineDash([2, 3]);
      ctx.stroke(outline(base.map(([x, y]) => [x, y + depth])));
      ctx.beginPath();
      base.forEach(([x, y]) => {
        ctx.moveTo(x, y + depth);
        ctx.lineTo(x, y - lift + depth);
      });
      ctx.stroke();
      ctx.restore();
    }
    for (let i = 0; i < points.length; i++) {
      const a = points[i],
        b = points[(i + 1) % points.length];
      if (b[0] >= a[0]) continue;
      const face = outline([a, b, [b[0], b[1] + depth], [a[0], a[1] + depth]]);
      ctx.fillStyle = dark ? "#323638" : "#e4e6e7";
      ctx.fill(face);
      ctx.strokeStyle = pencil;
      ctx.lineWidth = 0.75;
      ctx.stroke(face);
    }
    const face = outline(points);
    ctx.fillStyle = paper;
    ctx.fill(face);
    ctx.save();
    ctx.clip(face);
    ctx.strokeStyle = hatch;
    ctx.lineWidth = 0.52;
    ctx.beginPath();
    const spacing = Math.max(3.4, Math.min(6.5, scale * 0.23));
    for (let x = -height; x < width; x += spacing) {
      ctx.moveTo(x, height);
      ctx.lineTo(x + height * 0.86, 0);
    }
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = pencil;
    ctx.lineWidth = 0.75;
    ctx.stroke(face);
  }
}

export default function ProfileBlueprint({ dark }: { dark: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const state = useRef({ separation: 0, turn: 0, assembly: 0, sweep: 0 });
  const redraw = useRef<() => void>(() => {});
  const drag = useRef<{ id: number; x: number; y: number; turn: number } | null>(null);
  const suppressClick = useRef(false);
  const [layers, setLayers] = useState(false);
  const [hovering, setHovering] = useState(false);
  const separation = layers ? 1 : hovering ? 0.4 : 0;

  useLayoutEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const render = () => {
      const { separation, turn, assembly, sweep } = state.current;
      drawBlueprint(canvas, dark, Math.max(separation, assembly), turn + sweep);
    };
    redraw.current = render;
    render();
    const resize = new ResizeObserver(render);
    resize.observe(canvas);
    return () => {
      resize.disconnect();
      redraw.current = () => {};
    };
  }, [dark]);

  useLayoutEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const media = gsap.matchMedia();
    media.add("(max-width: 690px) and (prefers-reduced-motion: no-preference)", () => {
      const pose = state.current;
      const intro = gsap.timeline({ paused: true, onUpdate: () => redraw.current() });
      intro.fromTo(pose, { assembly: 1, sweep: -0.33 }, {
        assembly: 0, sweep: 0.16, duration: 1.35, ease: "power2.inOut",
      }).to(pose, { sweep: 0, duration: 0.85, ease: "sine.inOut" });
      const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) intro.play();
        else intro.pause();
      });
      observer.observe(canvas);
      return () => {
        observer.disconnect();
        pose.assembly = pose.sweep = 0;
        redraw.current();
      };
    });
    return () => media.revert();
  }, []);

  useLayoutEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const tween = gsap.to(state.current, {
      separation,
      duration: motion.matches ? 0 : 0.36,
      ease: "power3.out",
      onUpdate: () => redraw.current(),
    });
    const settle = () => {
      if (motion.matches) tween.progress(1);
    };
    motion.addEventListener("change", settle);
    return () => {
      tween.kill();
      motion.removeEventListener("change", settle);
    };
  }, [separation]);

  function turnTo(angle: number) {
    state.current.turn = gsap.utils.clamp(-0.52, 0.52, angle);
    redraw.current();
  }
  function move(event: PointerEvent<HTMLButtonElement>) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (!suppressClick.current) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
      if (Math.abs(dy) > Math.abs(dx)) { drag.current = null; return; }
      suppressClick.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    turnTo(start.turn + dx * 1.8 / event.currentTarget.clientWidth);
  }

  return (
    <button
      className="blueprint-cover"
      type="button"
      aria-label="Construction layers of the SU monogram"
      aria-description="Tap to separate the layers. Drag sideways or use the arrow keys to rotate."
      aria-pressed={layers}
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0) return;
        suppressClick.current = false;
        drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, turn: state.current.turn };
      }}
      onPointerMove={move}
      onPointerUp={() => { drag.current = null; }}
      onPointerCancel={() => { drag.current = null; setHovering(false); }}
      onLostPointerCapture={() => { drag.current = null; }}
      onPointerEnter={(event) => setHovering(event.pointerType === "mouse")}
      onPointerLeave={() => { setHovering(false); if (!suppressClick.current) drag.current = null; }}
      onClick={(event) => {
        if (!suppressClick.current || event.detail === 0) setLayers((value) => !value);
        suppressClick.current = false;
      }}
      onKeyDown={(event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        turnTo(state.current.turn + (event.key === "ArrowLeft" ? -0.12 : 0.12));
      }}
    >
      <canvas ref={ref} aria-hidden="true" style={{ display: "block", width: "100%", height: "100%" }} />
      <span className="turn-hint" aria-hidden="true"><MoveHorizontal size={14} /> Drag to rotate</span>
      <span className="layer-toggle" aria-hidden="true"><Layers size={14} /> Layers</span>
    </button>
  );
}
