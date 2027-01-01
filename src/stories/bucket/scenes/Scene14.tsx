// Scene 14: "Next morning. Same road. Same bucket. Same two hours."
// The same picture as scene 1, now with warm morning light.
import type { FC } from "react";
import type { SceneProps } from "../../../shared/storyTypes";
import { RoadWalk } from "../parts";

export const Scene14: FC<SceneProps> = ({ frame }) => <RoadWalk frame={frame} morning patch={1} />;
