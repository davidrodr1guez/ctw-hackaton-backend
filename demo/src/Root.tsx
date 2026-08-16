import React from "react";
import { Composition } from "remotion";
import { TrazoDemo, FPS, WIDTH, HEIGHT, DURATION } from "./TrazoDemo";
import "../../web/src/ds/tokens/tokens.css";
import "../../web/src/ds/components/components.css";
import "./demo.css";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="TrazoDemo"
      component={TrazoDemo}
      durationInFrames={DURATION}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
  );
};
