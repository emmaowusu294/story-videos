// Small camera movements for hits. Add the results to the <Camera>.

// The picture shakes when something lands, and then calms down.
// "hits" is a list of moments: [frame, how strong in pixels].
export const shake = (frame: number, hits: [number, number][]) => {
  let x = 0;
  let y = 0;
  let tilt = 0;
  for (const [start, size] of hits) {
    const age = frame - start;
    if (age < 0 || age > 18) continue;
    // Every frame the shake gets weaker.
    const power = size * Math.exp(-age / 4);
    x += Math.sin(age * 2.3 + 1) * power * 0.7;
    y += Math.cos(age * 2.7) * power; // up and down is the strongest
    tilt += Math.sin(age * 1.9) * power * 0.03;
  }
  return { x, y, tilt };
};

// A zoom punch: the camera jumps closer and glides back.
// Add it to "zoom". A size of 0.06 means 6% closer.
export const punch = (frame: number, starts: number[], size = 0.06) => {
  let zoom = 0;
  for (const start of starts) {
    const age = frame - start;
    if (age >= 0) zoom += size * Math.exp(-age / 4.5);
  }
  return zoom;
};
