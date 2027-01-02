// The list of all videos and pictures in this project.
// Each story gets one <Composition>. A <Still> is a single picture.
import { Composition, Still } from "remotion";
import { Avatar } from "./brand/Avatar";
import { Banner } from "./brand/Banner";
import { Preview } from "./brand/Preview";
import { CoverPreview } from "./CoverPreview";
import { covers } from "./covers";
import { Cover, COVER } from "./shared/Cover";
import "./shared/font";
import { VIDEO } from "./shared/theme";
import { loadTimings, totalLength } from "./shared/timing";
import { BucketStory } from "./stories/bucket";
import { script as bucket } from "./stories/bucket/script";
import { IntroStory } from "./stories/intro";
import { script as intro } from "./stories/intro/script";
import { KnockStory } from "./stories/knock";
import { script as knock } from "./stories/knock/script";
import { SpotlightStory } from "./stories/spotlight";
import { script as spotlight } from "./stories/spotlight/script";

export const Root = () => (
  <>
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

    <Composition
      id="intro"
      component={IntroStory}
      width={VIDEO.width}
      height={VIDEO.height}
      fps={VIDEO.fps}
      durationInFrames={1} // replaced below, like in The Bucket
      defaultProps={{ timings: [] }}
      calculateMetadata={async () => {
        const timings = await loadTimings(intro.slug);
        return { props: { timings }, durationInFrames: totalLength(intro, timings) };
      }}
    />

    <Composition
      id="spotlight"
      component={SpotlightStory}
      width={VIDEO.width}
      height={VIDEO.height}
      fps={VIDEO.fps}
      durationInFrames={1} // replaced below, like in The Bucket
      defaultProps={{ timings: [] }}
      calculateMetadata={async () => {
        const timings = await loadTimings(spotlight.slug);
        return { props: { timings }, durationInFrames: totalLength(spotlight, timings) };
      }}
    />

    <Composition
      id="knock"
      component={KnockStory}
      width={VIDEO.width}
      height={VIDEO.height}
      fps={VIDEO.fps}
      durationInFrames={1} // replaced below, like in The Bucket
      defaultProps={{ timings: [] }}
      calculateMetadata={async () => {
        const timings = await loadTimings(knock.slug);
        return { props: { timings }, durationInFrames: totalLength(knock, timings) };
      }}
    />

    {/* The covers. Save one with: npm run cover intro */}
    {Object.entries(covers).map(([name, cover]) => (
      <Still key={name} id={`cover-${name}`} component={() => <Cover cover={cover} />} width={COVER.width} height={COVER.height} />
    ))}
    <Still id="covers-preview" component={CoverPreview} width={3332} height={1720} defaultProps={{ pictures: [] as string[] }} />
    <Still id="covers-preview-small" component={CoverPreview} width={384} height={180} defaultProps={{ pictures: [] as string[], small: true }} />

    {/* Pictures for the channel. Save them with: npm run brand */}
    <Still id="profile-front" component={Avatar} width={1080} height={1080} defaultProps={{ look: "front" as const }} />
    <Still id="profile-thinking" component={Avatar} width={1080} height={1080} defaultProps={{ look: "thinking" as const }} />
    <Still id="profile-question" component={Avatar} width={1080} height={1080} defaultProps={{ look: "question" as const }} />
    <Still id="banner" component={Banner} width={1920} height={1080} />
    <Still id="brand-preview" component={Preview} width={1600} height={1200} defaultProps={{ avatar: "", banner: "" }} />
  </>
);
