// Joins the script, the scenes and the camera movement between them.
import type { FC } from "react";
import { Story } from "../../shared/Story";
import type { StoryProps } from "../../shared/Story";
import type { StoryScene } from "../../shared/storyTypes";
import { Scene01 } from "./scenes/Scene01";
import { Scene02 } from "./scenes/Scene02";
import { Scene03 } from "./scenes/Scene03";
import { Scene04 } from "./scenes/Scene04";
import { Scene05 } from "./scenes/Scene05";
import { Scene06 } from "./scenes/Scene06";
import { Scene07 } from "./scenes/Scene07";
import { Scene08 } from "./scenes/Scene08";
import { Scene09 } from "./scenes/Scene09";
import { Scene10 } from "./scenes/Scene10";
import { Scene11 } from "./scenes/Scene11";
import { Scene12 } from "./scenes/Scene12";
import { Scene13 } from "./scenes/Scene13";
import { Scene14 } from "./scenes/Scene14";
import { Scene15 } from "./scenes/Scene15";
import { Scene16 } from "./scenes/Scene16";
import { script } from "./script";

// "enter" is how the camera travels INTO the scene.
const scenes: StoryScene[] = [
  { draw: Scene01, enter: "cut" },
  { draw: Scene02, enter: "side" },
  { draw: Scene03, enter: "side" },
  { draw: Scene04, enter: "cut" },
  { draw: Scene05, enter: "side" },
  { draw: Scene06, enter: "down" }, // we follow the drop
  { draw: Scene07, enter: "side" },
  { draw: Scene08, enter: "down" }, // we follow the pouring water
  { draw: Scene09, enter: "side" },
  { draw: Scene10, enter: "down" }, // we follow the dripping page
  { draw: Scene11, enter: "down" },
  { draw: Scene12, enter: "side" },
  { draw: Scene13, enter: "cut" },
  { draw: Scene14, enter: "side" },
  { draw: Scene15, enter: "side" },
  { draw: Scene16, enter: "side" },
];

export const BucketStory: FC<StoryProps> = ({ timings }) => (
  <Story script={script} scenes={scenes} timings={timings} />
);
