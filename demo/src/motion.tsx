import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export function useSpring(delay = 0, config?: { damping?: number; stiffness?: number; mass?: number }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({
    fps,
    frame,
    delay,
    config: { damping: 16, stiffness: 120, mass: 0.7, ...config },
  });
}

export function Rise({
  children,
  delay = 0,
  from = 22,
  collapse = false,
  style,
}: {
  children: React.ReactNode;
  delay?: number;
  from?: number;
  collapse?: boolean;
  style?: React.CSSProperties;
}) {
  const s = useSpring(delay);
  if (collapse && s < 0.03) return null;
  return (
    <div
      style={{
        opacity: s,
        transform: `translateY(${interpolate(s, [0, 1], [from, 0])}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function Scene({ duration, children }: { duration: number; children: React.ReactNode }) {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [duration - 16, duration], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div style={{ position: "absolute", inset: 0, background: "#0a0a0a", opacity }}>{children}</div>
  );
}

/**
 * Slow, continuous camera push over the life of a scene — the "Apple demo"
 * cue that the shot is alive, not a static slide. Barely perceptible per
 * frame, unmistakable across the scene.
 */
export function Push({
  duration,
  from = 1,
  to = 1.045,
  children,
}: {
  duration: number;
  from?: number;
  to?: number;
  children: React.ReactNode;
}) {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, duration], [from, to], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  return <div style={{ height: "100%", transform: `scale(${scale})` }}>{children}</div>;
}

/**
 * A soft diagonal light band that crosses the device once — the "card
 * shine sweep" beat. Sits above the screen content, blended so it glints
 * rather than washes it out.
 */
export function Shine({ at, span = 34 }: { at: number; span?: number }) {
  const frame = useCurrentFrame();
  const t = frame - at;
  if (t < -4 || t > span + 4) return null;
  const pos = interpolate(t, [0, span], [-40, 150], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const opacity = interpolate(t, [0, 6, span - 6, span], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div className="demo-shine" style={{ opacity }}>
      <div className="demo-shine__band" style={{ left: `${pos}%` }} />
    </div>
  );
}

export function Tap({ x, y, at }: { x: string; y: string; at: number }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame - at;
  if (t < -12 || t > 26) return null;

  const enter = interpolate(t, [-12, 0], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const press = spring({ fps, frame: Math.max(t, 0), config: { damping: 11, stiffness: 240, mass: 0.45 } });
  const scale = interpolate(enter, [0, 1], [1.7, 1]) * interpolate(press, [0, 1], [1, 0.7]);
  const ring = interpolate(t, [0, 20], [1, 2.8], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ringOp = interpolate(t, [0, 20], [0.6, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const opacity = interpolate(t, [-12, 0, 16, 26], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div className="demo-tap" style={{ left: x, top: y, opacity, transform: `scale(${scale})` }}>
      <span className="demo-tap__ring" style={{ transform: `scale(${ring})`, opacity: ringOp }} />
    </div>
  );
}

export function Flash({ at, hold = 10 }: { at: number; hold?: number }) {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [at, at + 3, at + hold], [0, 0.92, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  if (opacity <= 0) return null;
  return <div className="demo-flash" style={{ opacity }} />;
}

export function Scan({ active }: { active: boolean }) {
  const frame = useCurrentFrame();
  if (!active) return null;
  const cycle = ((frame % 36) / 36) * 100;
  const opacity = interpolate(frame % 36, [0, 8, 28, 36], [0.15, 1, 1, 0.15]);
  return (
    <div className="demo-scan">
      <div className="demo-scan__bar" style={{ top: `${cycle}%`, opacity }} />
    </div>
  );
}

export function count(frame: number, from: number, to: number, start: number, dur: number) {
  return Math.round(
    interpolate(frame, [start, start + dur], [from, to], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );
}
