// The list of all covers. The name is the name of the story folder.
// To add a cover: make "cover.tsx" in the story folder, and add one line here.
import type { CoverInfo } from "./shared/Cover";
import { cover as bucket } from "./stories/bucket/cover";
import { cover as intro } from "./stories/intro/cover";
import { cover as knock } from "./stories/knock/cover";
import { cover as spotlight } from "./stories/spotlight/cover";

export const covers: Record<string, CoverInfo> = { intro, bucket, spotlight, knock };
