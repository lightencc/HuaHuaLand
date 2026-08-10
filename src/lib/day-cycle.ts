export type DayPhase = "dawn" | "noon" | "dusk" | "night";

export const DAY_PHASES: DayPhase[] = ["dawn", "noon", "dusk", "night"];

export const DAY_PHASE_LABEL: Record<DayPhase, string> = {
  dawn: "清晨",
  noon: "正午",
  dusk: "黄昏",
  night: "夜晚",
};

/** Short label for compact buttons */
export const DAY_PHASE_SHORT: Record<DayPhase, string> = {
  dawn: "晨",
  noon: "午",
  dusk: "昏",
  night: "夜",
};

export type DayPhaseLook = {
  bg: string;
  fogNear: number;
  fogFar: number;
  exposure: number;
  ambient: { intensity: number; color: string };
  hemi: { sky: string; ground: string; intensity: number };
  sun: {
    visible: boolean;
    position: [number, number, number];
    color: string;
    intensity: number;
    /** hot white-gold center */
    core: string;
    /** mid warm glow */
    glow: string;
    /** outer soft corona */
    corona: string;
    /** sky wash around sun */
    skyWash: string;
    /** overall size multiplier (glow extent) */
    scale: number;
    /** core radius relative to base (smaller = more bloom-like) */
    coreSize: number;
  };
  moon: {
    visible: boolean;
    position: [number, number, number];
    intensity: number;
  };
  stars: number;
  /** ground / grass tint multiplier (rgb 0-1) */
  groundTint: string;
  grassDim: number;
  /** petal rim light */
  rim: { color: string; strength: number };
  /** overall flower color multiply */
  plantTint: [number, number, number];
  toast: string;
};

export const DAY_LOOK: Record<DayPhase, DayPhaseLook> = {
  dawn: {
    bg: "#d0d8e4",
    fogNear: 9,
    fogFar: 30,
    exposure: 0.92,
    ambient: { intensity: 0.55, color: "#b8cce0" },
    hemi: { sky: "#a8c4e0", ground: "#c4b8a8", intensity: 0.5 },
    sun: {
      visible: true,
      position: [-11, 13, 2],
      color: "#ffc090",
      intensity: 0.62,
      core: "#fff6e8",
      glow: "#ffd0a0",
      corona: "#ffb078",
      skyWash: "#ffc8a8",
      scale: 1.2,
      coreSize: 0.32,
    },
    moon: { visible: false, position: [14, 18, -10], intensity: 0 },
    stars: 0.05,
    groundTint: "#9eb0a8",
    grassDim: 0.78,
    rim: { color: "#a8d0ff", strength: 0.55 },
    plantTint: [0.88, 0.92, 1.0],
    toast: "清晨 · 冷蓝微光",
  },
  noon: {
    bg: "#f4efe6",
    fogNear: 80,
    fogFar: 200,
    exposure: 1.12,
    ambient: { intensity: 0.88, color: "#fff8f0" },
    hemi: { sky: "#dce8ff", ground: "#e8d8b8", intensity: 0.58 },
    sun: {
      visible: true,
      position: [12, 15, 3],
      color: "#fff5d8",
      intensity: 1.05,
      core: "#fffdf5",
      glow: "#fff3c4",
      corona: "#ffe9a0",
      skyWash: "#fff0d0",
      scale: 1.0,
      coreSize: 0.28,
    },
    moon: { visible: false, position: [-14, 20, -12], intensity: 0 },
    stars: 0,
    groundTint: "#b8c9a0",
    grassDim: 1,
    rim: { color: "#fff2c8", strength: 0.4 },
    plantTint: [1, 1, 1],
    toast: "正午 · 明亮清透",
  },
  dusk: {
    bg: "#e8c4a0",
    fogNear: 70,
    fogFar: 180,
    exposure: 0.85,
    ambient: { intensity: 0.48, color: "#e8b890" },
    hemi: { sky: "#f0a878", ground: "#8a6a50", intensity: 0.55 },
    sun: {
      visible: true,
      position: [14, 7, 1],
      color: "#ff8a48",
      intensity: 0.78,
      core: "#fff0d0",
      glow: "#ffb060",
      corona: "#ff7040",
      skyWash: "#ff9060",
      scale: 1.35,
      coreSize: 0.38,
    },
    moon: { visible: true, position: [-16, 14, -12], intensity: 0.25 },
    stars: 0.12,
    groundTint: "#a89070",
    grassDim: 0.72,
    rim: { color: "#ffb060", strength: 0.7 },
    plantTint: [1.05, 0.92, 0.82],
    toast: "黄昏 · 橙金余晖",
  },
  night: {
    bg: "#0a0e18",
    fogNear: 7,
    fogFar: 24,
    exposure: 0.42,
    ambient: { intensity: 0.16, color: "#6a7a9a" },
    hemi: { sky: "#1a2438", ground: "#050608", intensity: 0.42 },
    sun: {
      visible: false,
      position: [16, 22, -10],
      color: "#fff0d0",
      intensity: 0,
      core: "#fffdf5",
      glow: "#fff3c4",
      corona: "#ffe9a0",
      skyWash: "#fff0d0",
      scale: 1,
      coreSize: 0.3,
    },
    moon: { visible: true, position: [-14, 20, -12], intensity: 1.1 },
    stars: 0.6,
    groundTint: "#2a3a32",
    grassDim: 0.42,
    rim: { color: "#90b8ff", strength: 0.65 },
    plantTint: [0.55, 0.6, 0.75],
    toast: "夜晚 · 深蓝萤火",
  },
};

export function nextDayPhase(current: DayPhase): DayPhase {
  const i = DAY_PHASES.indexOf(current);
  return DAY_PHASES[(i + 1) % DAY_PHASES.length]!;
}
