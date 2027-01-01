// Scene 14: "Next morning. Same road. Same bucket. Same two hours."
// The same picture as scene 1, now with warm morning light.
import type { FC } from "react";
import { footsteps } from "../../../shared/Sounds";
import type { SceneProps, SceneSounds } from "../../../shared/storyTypes";
import { roadCycle, RoadWalk } from "../parts";

export const Scene14: FC<SceneProps> = ({ frame }) => <RoadWalk frame={frame} morning patch={1} />;

export const sounds14: SceneSounds = ({ length }) => footsteps(roadCycle, 0, length);
