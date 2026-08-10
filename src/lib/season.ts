export type Season = "spring" | "summer" | "autumn" | "winter";

export const SEASONS: Season[] = ["spring", "summer", "autumn", "winter"];

export const SEASON_LABEL: Record<Season, string> = {
  spring: "春",
  summer: "夏",
  autumn: "秋",
  winter: "冬",
};

export const SEASON_FULL: Record<Season, string> = {
  spring: "春天",
  summer: "夏天",
  autumn: "秋天",
  winter: "冬天",
};

export type SeasonGrade = {
  /** CSS filter applied to the canvas (smoothly transitioned) */
  cssFilter: string;
  /** RGB multiply on plants / ground (0–1+) */
  plantMul: [number, number, number];
  groundMul: [number, number, number];
  /** Ambient light color & intensity scale */
  ambient: string;
  ambientScale: number;
  /** Exposure offset added to phase exposure */
  exposureAdd: number;
  /** Soft full-screen grade tint (hex) + opacity for WebGL overlay */
  veil: string;
  veilOpacity: number;
  toast: string;
};

/**
 * Color grading per season.
 * Spring: clear, pink-green, higher sat
 * Summer: bright dense green, higher contrast
 * Autumn: warm orange-gold
 * Winter: desat cool blue-gray, brighter (snow bounce)
 */
export const SEASON_GRADE: Record<Season, SeasonGrade> = {
  spring: {
    cssFilter:
      "saturate(1.28) hue-rotate(-14deg) brightness(1.06) contrast(1.03)",
    plantMul: [1.02, 1.06, 1.0],
    groundMul: [0.95, 1.08, 0.98],
    ambient: "#f0ffe8",
    ambientScale: 1.05,
    exposureAdd: 0.04,
    veil: "#ffe8f0",
    veilOpacity: 0.07,
    toast: "春天 · 清透粉绿",
  },
  summer: {
    cssFilter:
      "saturate(1.35) hue-rotate(10deg) brightness(1.08) contrast(1.14)",
    plantMul: [0.96, 1.1, 0.94],
    groundMul: [0.88, 1.12, 0.85],
    ambient: "#e8ffe0",
    ambientScale: 1.1,
    exposureAdd: 0.08,
    veil: "#d8ffc8",
    veilOpacity: 0.05,
    toast: "夏天 · 浓绿明亮",
  },
  autumn: {
    cssFilter:
      "saturate(1.08) hue-rotate(-12deg) sepia(0.18) brightness(1.02) contrast(1.05)",
    plantMul: [1.08, 0.98, 0.88],
    groundMul: [1.1, 0.95, 0.78],
    ambient: "#ffe8d0",
    ambientScale: 1.0,
    exposureAdd: 0.0,
    veil: "#ffd0a0",
    veilOpacity: 0.08,
    toast: "秋天 · 橙金暖调",
  },
  winter: {
    cssFilter:
      "saturate(0.48) hue-rotate(18deg) brightness(1.16) contrast(0.92)",
    plantMul: [0.88, 0.92, 1.05],
    groundMul: [0.85, 0.9, 1.0],
    ambient: "#e0eaf5",
    ambientScale: 1.12,
    exposureAdd: 0.1,
    veil: "#d0e0f0",
    veilOpacity: 0.12,
    toast: "冬天 · 冷蓝雪光",
  },
};

export function nextSeason(current: Season): Season {
  const i = SEASONS.indexOf(current);
  return SEASONS[(i + 1) % SEASONS.length]!;
}


/** Seasonal tree billboard swaps (high visual weight) */
export const SEASON_TREE_SRC: Record<
  string,
  Record<Season, string>
> = {
  tree_maple: {
    spring: "/plants/seasons/tree_maple_spring.png",
    summer: "/plants/seasons/tree_maple_summer.png",
    autumn: "/plants/seasons/tree_maple_autumn.png",
    winter: "/plants/seasons/tree_maple_winter.png",
  },
  tree_green: {
    spring: "/plants/seasons/tree_green_spring.png",
    summer: "/plants/seasons/tree_green_summer.png",
    autumn: "/plants/seasons/tree_green_autumn.png",
    winter: "/plants/seasons/tree_green_winter.png",
  },
};

export const SEASON_GRASS_SRC: Record<Season, string> = {
  spring: "/plants/seasons/grass_spring.png",
  summer: "/plants/seasons/grass_summer.png",
  autumn: "/plants/seasons/grass_autumn.png",
  winter: "/plants/seasons/grass_winter.png",
};

export const SEASON_FERN_SRC: Record<Season, string> = {
  spring: "/plants/seasons/fern_spring.png",
  summer: "/plants/seasons/fern_summer.png",
  autumn: "/plants/seasons/fern_autumn.png",
  winter: "/plants/seasons/fern_winter.png",
};

export const SEASON_GROUND_SRC: Record<Season, string> = {
  spring: "/textures/ground-spring.jpg",
  summer: "/textures/ground-summer.jpg",
  autumn: "/textures/ground-autumn.jpg",
  winter: "/textures/ground-winter.jpg",
};

/**
 * Winter-hardy flowers that remain visible (scarcity).
 * Everyone else sleeps until spring.
 */
export const WINTER_HARDY_FLOWERS = new Set([
  "f_frsh_00_snowdrop",
  "f_frsh_06_hellebore",
  "f_frsh_04_forgetmenot",
  "f_calm_04_anemone",
  "f_hope_04_forsythia",
  "f_frsh_01_bluebell",
]);

export function resolvePlantSrc(
  plantId: string,
  baseSrc: string,
  season: Season,
  category: string,
): string {
  if (category === "tree" && SEASON_TREE_SRC[plantId]) {
    return SEASON_TREE_SRC[plantId]![season];
  }
  if (plantId === "grass_tuft" || plantId === "grass") {
    return SEASON_GRASS_SRC[season];
  }
  if (plantId === "fern") {
    return SEASON_FERN_SRC[season];
  }
  return baseSrc;
}

/** Should this flower be drawn in the current season? */
export function isFlowerAwake(
  plantId: string,
  category: string,
  season: Season,
): boolean {
  if (category !== "flower") return true;
  if (season !== "winter") return true;
  return WINTER_HARDY_FLOWERS.has(plantId);
}
