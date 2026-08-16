import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Push } from "./motion";

export function Caption({
  index,
  title,
  body,
  origin = 0,
}: {
  index: string;
  title: string;
  body: string;
  origin?: number;
}) {
  const frame = Math.max(0, useCurrentFrame() - origin);
  const { fps } = useVideoConfig();
  const words = title.split(" ");

  const indexSpring = spring({ fps, frame, config: { damping: 18, stiffness: 90 } });
  const bodySpring = spring({ fps, frame, delay: 14, config: { damping: 20, stiffness: 80 } });
  const rule = interpolate(frame, [8, 28], [0, 72], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <div className="demo-caption">
      <p
        className="demo-caption__index"
        style={{ opacity: indexSpring, transform: `translateY(${interpolate(indexSpring, [0, 1], [10, 0])}px)` }}
      >
        {index}
      </p>
      <h2 className="demo-caption__title">
        {words.map((word, i) => {
          const s = spring({
            fps,
            frame,
            delay: 4 + i * 3,
            config: { damping: 14, stiffness: 130, mass: 0.6 },
          });
          return (
            <span
              key={`${word}-${i}`}
              style={{
                display: "inline-block",
                marginRight: i === words.length - 1 ? 0 : "0.28em",
                opacity: s,
                transform: `translateY(${interpolate(s, [0, 1], [22, 0])}px)`,
              }}
            >
              {word}
            </span>
          );
        })}
      </h2>
      <span className="demo-caption__rule" style={{ width: rule }} />
      <p
        className="demo-caption__body"
        style={{ opacity: bodySpring, transform: `translateY(${interpolate(bodySpring, [0, 1], [14, 0])}px)` }}
      >
        {body}
      </p>
    </div>
  );
}

export function Stage({
  caption,
  phone,
  duration = 240,
}: {
  caption: React.ReactNode;
  phone: React.ReactNode;
  duration?: number;
}) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ fps, frame, config: { damping: 18, stiffness: 90, mass: 0.85 } });
  const float = Math.sin(frame / 34) * 7;
  const drift = Math.cos(frame / 48) * 3;

  return (
    <div className="demo-stage">
      <div className="demo-stage__copy">{caption}</div>
      <div
        className="demo-stage__phone"
        style={{
          opacity: enter,
          transform: `translateY(${interpolate(enter, [0, 1], [48, 0]) + float}px) translateX(${drift}px) scale(${interpolate(enter, [0, 1], [0.92, 1])}) rotate(${interpolate(enter, [0, 1], [1.4, 0])}deg)`,
        }}
      >
        <Push duration={duration}>{phone}</Push>
      </div>
    </div>
  );
}

export function CaptionSwap({
  beats,
}: {
  beats: Array<{ at: number; index: string; title: string; body: string }>;
}) {
  const frame = useCurrentFrame();
  return (
    <div className="demo-caption-swap">
      {beats.map((beat, i) => {
        const from = beat.at;
        const to = beats[i + 1]?.at ?? 100_000;
        const enter =
          i === 0
            ? 1
            : interpolate(frame, [from, from + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const exit = interpolate(frame, [to - 12, to], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const opacity = frame < from ? 0 : Math.min(enter, exit);
        if (opacity <= 0 && frame < from) return null;
        return (
          <div key={`${beat.title}-${beat.at}`} style={{ position: "absolute", left: 0, right: 0, top: 0, opacity }}>
            <Caption origin={from} index={beat.index} title={beat.title} body={beat.body} />
          </div>
        );
      })}
    </div>
  );
}
