// The colours, sizes and font used by every story.

export const COLORS = {
  background: "#0B1020", // very dark ink blue
  line: "#F4F1E8", // off-white, for people and objects
  water: "#4DB8FF", // ONLY for water
  leak: "#FF6B3D", // ONLY for leaks and loss

  // Quiet colours that never fight with the water and the leak.
  inside: "#141A2E", // the dark inside of objects
  far: "#1A2138", // hills far away
  near: "#242C47", // hills and objects closer to us
  quiet: "#7D8296", // small details
  scarf: "#B8AE97", // the scarf of our stick man
  morning: "#F3DFAE", // the pale morning sun
  dawn: "#D8B46A", // the golden light around it
};

// The size and speed of the video.
export const VIDEO = { width: 1080, height: 1920, fps: 30 };

// TikTok puts buttons over these areas, so nothing important goes there.
// We also leave 140 on the left, so everything stays in the middle.
export const SAFE = { top: 200, bottom: 400, right: 140 };

// The middle of the picture, from left to right.
export const MIDDLE = VIDEO.width / 2;

// How far down the ground is in most scenes.
export const GROUND = 1180;

// The name we give to our font.
export const FONT = "Poppins ExtraBold";
