import React from "react";
import { Composition } from "remotion";
import { FPS, H, W } from "./theme";
import { FactsVideo, Spec, Timing } from "./facts/Facts";
import { FACTS } from "./facts/registry";

export const Root: React.FC = () => (
  <>
    {FACTS.map(({ id, spec, timing }) => (
      <Composition key={id} id={`Facts-${id}`} component={FactsVideo as React.FC<any>} fps={FPS} width={W} height={H}
        durationInFrames={(timing as Timing).lens.reduce((a, b) => a + b, 0)}
        defaultProps={{ spec: spec as unknown as Spec, timing: timing as Timing }} />
    ))}
  </>
);
