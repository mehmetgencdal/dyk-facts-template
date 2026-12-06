// Custom one-off scene elements: export a component and register it here; use in a spec as
// { "type": "custom", "name": "<Name>", "at": 0, ...props }. Components get the element's JSON as props
// and should render full-frame (AbsoluteFill / 1080×1920 svg) using useCurrentFrame() (scene-relative).
import React from "react";
export const CUSTOM: Record<string, React.FC<any>> = {};
