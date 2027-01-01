// The list of all videos in this project. Each story gets one <Composition>.
import { Composition } from "remotion";
import "./shared/font";
import { VIDEO } from "./shared/theme";
import { loadTimings, totalLength } from "./shared/timing";
import { BucketStory } from "./stories/bucket";
import { script as bucket } from "./stories/bucket/script";

export const Root = () => (
  <Composition
    id="the-bucket"
    component={BucketStory}
    width={VIDEO.width}
    height={VIDEO.height}
    fps={VIDEO.fps}
    durationInFrames={1} // replaced below: the voice decides the real length
    defaultProps={{ timings: [] }}
    calculateMetadata={async () => {
      const timings = await loadTimings(bucket.slug);
      return { props: { timings }, durationInFrames: totalLength(bucket, timings) };
    }}
  />
);
