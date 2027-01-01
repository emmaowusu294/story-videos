// Works out where the arms, legs and head of the stick man are.
// We only say where his hands and feet should be.
// The maths finds the knees and elbows for us.

export type Point = { x: number; y: number };

// The zero point is on the ground between his feet. Up is negative, as always in SVG.
// He looks to the right (positive x).
export type Pose = {
  hip: Point;
  lean: number; // how far his body leans forward, in degrees
  head: number; // how far his head drops forward, in degrees
  feet: [Point, Point]; // near foot, far foot
  hands: [Point, Point]; // near hand, far hand
};

// The size of each body part.
export const BODY = { leg: 96, arm: 74, torso: 138, head: 50, line: 20 };

const radians = (degrees: number) => (degrees * Math.PI) / 180;

// The shoulders sit at the top of the body.
export const shoulderOf = (pose: Pick<Pose, "hip" | "lean">): Point => ({
  x: pose.hip.x + Math.sin(radians(pose.lean)) * BODY.torso,
  y: pose.hip.y - Math.cos(radians(pose.lean)) * BODY.torso,
});

// The head sits above the shoulders.
export const headOf = (pose: Pose): Point => {
  const shoulder = shoulderOf(pose);
  const angle = radians(pose.lean + pose.head);
  const far = BODY.head + 24;
  return {
    x: shoulder.x + Math.sin(angle) * far,
    y: shoulder.y - Math.cos(angle) * far,
  };
};

// Finds the middle joint (knee or elbow) between two points.
// "bend" is 1 for knees (they bend forward) and -1 for elbows (they bend back).
export const findJoint = (from: Point, to: Point, part: number, bend: 1 | -1) => {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const wanted = Math.hypot(dx, dy) || 0.01;
  // An arm or leg cannot stretch longer than its two parts.
  const reach = Math.min(wanted, part * 2 - 0.5);
  const direction = Math.atan2(dy, dx);
  const open = Math.acos(reach / (2 * part));
  return {
    joint: {
      x: from.x + Math.cos(direction - open * bend) * part,
      y: from.y + Math.sin(direction - open * bend) * part,
    },
    end: {
      x: from.x + Math.cos(direction) * reach,
      y: from.y + Math.sin(direction) * reach,
    },
  };
};

// A hand that hangs from the shoulder at an angle (0 is straight down).
export const hangingHand = (shoulder: Point, angle: number, length = 138): Point => ({
  x: shoulder.x + Math.sin(radians(angle)) * length,
  y: shoulder.y + Math.cos(radians(angle)) * length,
});

// He stands and breathes a little.
export const standing = (frame = 0, lean = 2, head = 4): Pose => {
  const breath = Math.sin(frame / 14) * 1.5;
  const hip = { x: 0, y: -198 + breath };
  const shoulder = shoulderOf({ hip, lean });
  return {
    hip,
    lean,
    head,
    feet: [
      { x: 24, y: 0 },
      { x: -26, y: 0 },
    ],
    hands: [hangingHand(shoulder, 8), hangingHand(shoulder, -10)],
  };
};

// ---- Walking ----

// The length of one step on the ground.
const STEP = 128;
// The part of each walk cycle when a foot stays on the ground.
const ON_GROUND = 0.6;
// How far the body travels in one full cycle (two steps).
// Because this fits the step length exactly, the feet never slide.
export const WALK_CYCLE = STEP / ON_GROUND;

const walkingFoot = (cycle: number): Point => {
  const p = cycle - Math.floor(cycle);
  if (p < ON_GROUND) {
    // On the ground: the foot stays still while the body passes over it.
    return { x: STEP / 2 - (p / ON_GROUND) * STEP, y: 0 };
  }
  // In the air: the foot swings forward and lifts.
  const t = (p - ON_GROUND) / (1 - ON_GROUND);
  const soft = t * t * (3 - 2 * t);
  return { x: -STEP / 2 + soft * STEP, y: -Math.sin(t * Math.PI) * 32 };
};

// "distance" is how far he has walked (in his own size, before scaling).
// "carrying" keeps the near arm calmer, because it holds the bucket.
export const walking = (
  distance: number,
  { lean = 5, head = 3, carrying = true, swing = 30 } = {},
): Pose => {
  const cycle = distance / WALK_CYCLE;
  const turn = cycle * Math.PI * 2;
  // The body is lowest when both feet touch the ground.
  const hip = { x: 0, y: -182 - 7 * (1 - Math.cos(turn * 2)) * 0.5 };
  const shoulder = shoulderOf({ hip, lean });
  const near = carrying ? 13 + Math.sin(turn) * 5 : -Math.cos(turn) * swing;
  return {
    hip,
    lean,
    head: head + Math.sin(turn * 2) * 1.5,
    feet: [walkingFoot(cycle), walkingFoot(cycle + 0.5)],
    hands: [
      hangingHand(shoulder, near),
      hangingHand(shoulder, Math.cos(turn) * swing + 6, 130),
    ],
  };
};

// Mix two poses. 0 gives the first one and 1 gives the second one.
export const blend = (a: Pose, b: Pose, amount: number): Pose => {
  const mix = (x: number, y: number) => x + (y - x) * amount;
  const point = (p: Point, q: Point): Point => ({ x: mix(p.x, q.x), y: mix(p.y, q.y) });
  return {
    hip: point(a.hip, b.hip),
    lean: mix(a.lean, b.lean),
    head: mix(a.head, b.head),
    feet: [point(a.feet[0], b.feet[0]), point(a.feet[1], b.feet[1])],
    hands: [point(a.hands[0], b.hands[0]), point(a.hands[1], b.hands[1])],
  };
};
