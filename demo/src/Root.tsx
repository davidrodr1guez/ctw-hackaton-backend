import React from "react";
import { Composition } from "remotion";
import { loadFont } from "@remotion/google-fonts/Outfit";
import { TrazoDemo, FPS, WIDTH, HEIGHT, DURATION } from "./TrazoDemo";
import "../../web/src/ds/tokens/tokens.css";
import "../../web/src/ds/components/components.css";
import "./demo.css";

loadFont("normal", { weights: ["500", "600", "700", "800"] });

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
