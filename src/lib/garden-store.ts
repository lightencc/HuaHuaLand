import { create } from "zustand";
import {
  PLANT_CATALOG,
  type PlantCategory,
  type MoodId,
} from "./plant-catalog";
import {
  type DayPhase,
  nextDayPhase,
  DAY_LOOK,
} from "./day-cycle";
import {
  type Season,
  nextSeason,
  SEASON_GRADE,
  SEASON_FULL,
} from "./season";

export type { DayPhase } from "./day-cycle";
export type { Season } from "./season";

export type PlacedPlant = {
  uid: string;
  plantId: string;
  x: number;
  y: number;
  z: number;
  scale: number;
  rotation: number;
  phase: number;
};

export type PlaceBatch = {
  ids: string[];
};

export type PhotoAspect = "free" | "1:1" | "4:5" | "3:4" | "9:16" | "16:9";

type GardenState = {
  plants: PlacedPlant[];
  history: PlaceBatch[];
  selectedPlantId: string;
  category: PlantCategory;
  moodFilter: MoodId | "all";
  placeMode: boolean;
  selectMode: boolean;
  size: number;
  count: number;
  scatter: number;
  height: number;
  wind: number;
  nightMode: boolean;
  /** Full day cycle: dawn → noon → dusk → night */
  dayPhase: DayPhase;
  /** Season color grade: spring → summer → autumn → winter */
  season: Season;
  glowIntensity: number;
  exposure: number;
  showGrid: boolean;
  showGround: boolean;
  bgColor: string;
  maxPlants: number;
  lastToast: string | null;
  panelOpen: boolean;
  activeTab: "plants" | "place" | "settings";
  seeded: boolean;

  /** Photo / camera mode */
  photoMode: boolean;
  photoAspect: PhotoAspect;
  photoPreview: string | null;
  captureRequestId: number;
  capturing: boolean;
  /** saved while in photo mode so we can restore */
  _prePhoto: {
    placeMode: boolean;
    showGrid: boolean;
    panelOpen: boolean;
  } | null;

  setSelectedPlantId: (id: string) => void;
  setCategory: (c: PlantCategory) => void;
  setMoodFilter: (m: MoodId | "all") => void;
  setPlaceMode: (v: boolean) => void;
  setSelectMode: (v: boolean) => void;
  setSize: (v: number) => void;
  setCount: (v: number) => void;
  setScatter: (v: number) => void;
  setHeight: (v: number) => void;
  setWind: (v: number) => void;
  setNightMode: (v: boolean) => void;
  setDayPhase: (p: DayPhase) => void;
  cycleDayPhase: () => void;
  setSeason: (s: Season) => void;
  cycleSeason: () => void;
  setGlowIntensity: (v: number) => void;
  setExposure: (v: number) => void;
  setShowGrid: (v: boolean) => void;
  setShowGround: (v: boolean) => void;
  setBgColor: (v: string) => void;
  setPanelOpen: (v: boolean) => void;
  togglePanel: () => void;
  setActiveTab: (t: "plants" | "place" | "settings") => void;
  placeAt: (x: number, z: number) => void;
  undo: () => void;
  clear: () => void;
  clearToast: () => void;
  seedDemo: () => void;

  enterPhotoMode: () => void;
  exitPhotoMode: () => void;
  setPhotoAspect: (a: PhotoAspect) => void;
  requestCapture: () => void;
  setCapturing: (v: boolean) => void;
  setPhotoPreview: (url: string | null) => void;
  clearPhotoPreview: () => void;
};

let uidCounter = 0;
function nextUid() {
  uidCounter += 1;
  return `p-${uidCounter}-${Math.random().toString(36).slice(2, 7)}`;
}

function defaultsForCategory(category: PlantCategory) {
  switch (category) {
    case "flower":
      return { size: 1.4, count: 12, scatter: 2.5, height: 0 };
    case "grass":
      return { size: 0.65, count: 28, scatter: 3.5, height: 0 };
    case "tree":
      return { size: 4.0, count: 3, scatter: 4.0, height: 0 };
    case "cloud":
      return { size: 5.0, count: 1, scatter: 0, height: 6 };
    default:
      return { size: 1.2, count: 10, scatter: 2, height: 0 };
  }
}

function makePlant(
  plantId: string,
  x: number,
  z: number,
  scale: number,
  y = 0,
): PlacedPlant {
  return {
    uid: nextUid(),
    plantId,
    x,
    y,
    z,
    scale,
    rotation: (Math.random() - 0.5) * 0.25,
    phase: Math.random() * Math.PI * 2,
  };
}

function nearPond(x: number, z: number) {
  // keep clearing around the photo-anchor pond
  return Math.hypot(x - 7.2, z - 6.5) < 4.0;
}

function buildDemoGarden(): PlacedPlant[] {
  const plants: PlacedPlant[] = [];
  const addCluster = (
    plantId: string,
    cx: number,
    cz: number,
    n: number,
    radius: number,
    scale: number,
    y = 0,
  ) => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random()) * radius;
      const x = cx + Math.cos(a) * r;
      const z = cz + Math.sin(a) * r;
      if (y < 0.5 && nearPond(x, z)) continue;
      plants.push(
        makePlant(
          plantId,
          x,
          z,
          scale * (0.85 + Math.random() * 0.3),
          y,
        ),
      );
    }
  };

  addCluster("grass_tuft", 0, 0, 36, 9, 0.55);
  addCluster("grass_tuft", 4, -3, 16, 5, 0.5);
  addCluster("fern", -3, 2, 10, 4, 0.75);

  addCluster("f_joy_01_marigold", 0.5, 0.5, 14, 2.0, 1.3);
  addCluster("f_rom_01_peony", -3.2, -0.8, 8, 1.4, 1.4);
  addCluster("f_calm_07_delphinium", -1.8, -2.4, 10, 1.5, 1.55);
  addCluster("f_ten_00_lavender", -2.4, 1.4, 12, 1.8, 1.15);
  addCluster("f_nrg_00_poppy", 3.2, 1.8, 10, 1.6, 1.35);
  addCluster("f_hope_00_daffodil", 1.4, 3.0, 10, 1.5, 1.25);
  addCluster("f_calm_02_daisy", -0.6, 3.2, 10, 1.5, 1.25);
  addCluster("f_frsh_09_dandelion", 2.6, -1.6, 8, 1.5, 1.25);
  addCluster("f_rom_00_pink_rose", 4.2, -0.4, 6, 1.2, 1.35);
  addCluster("f_mel_00_iris", -4.0, 2.5, 6, 1.3, 1.4);
  // frame the pond for photos — ring of flowers outside water
  addCluster("f_calm_02_daisy", 7.2, 6.5, 8, 4.6, 1.15);
  addCluster("f_hope_00_daffodil", 7.2, 6.5, 6, 4.8, 1.2);
  // hardy winter flowers — remain when others sleep
  addCluster("f_frsh_00_snowdrop", -1.5, 1.2, 8, 2.2, 1.1);
  addCluster("f_frsh_06_hellebore", 2.0, -2.5, 6, 1.8, 1.2);
  addCluster("f_frsh_04_forgetmenot", -4.5, -1.0, 6, 1.6, 1.05);

  plants.push(makePlant("tree_maple", -7, -5, 4.2));
  plants.push(makePlant("tree_maple", -5.5, 6, 3.8));
  // trees kept off the pond clearing
  plants.push(makePlant("tree_green", 11, 1, 4.0));
  plants.push(makePlant("tree_green", 6.5, -6, 3.6));
  plants.push(makePlant("tree_maple", -1, 9, 3.5));
  plants.push(makePlant("cloud_pink", -2, -4, 5.5, 7.5));
  plants.push(makePlant("cloud_white", 5, -2, 4.8, 6.5));

  return plants;
}

const defaultFlower =
  PLANT_CATALOG.find((p) => p.id === "f_joy_01_marigold") ?? PLANT_CATALOG[0]!;

export const PHOTO_ASPECTS: {
  id: PhotoAspect;
  label: string;
  ratio: number | null;
}[] = [
  { id: "free", label: "自由", ratio: null },
  { id: "1:1", label: "1:1", ratio: 1 },
  { id: "4:5", label: "4:5", ratio: 4 / 5 },
  { id: "3:4", label: "3:4", ratio: 3 / 4 },
  { id: "9:16", label: "9:16", ratio: 9 / 16 },
  { id: "16:9", label: "16:9", ratio: 16 / 9 },
];

export function aspectRatioValue(aspect: PhotoAspect): number | null {
  return PHOTO_ASPECTS.find((a) => a.id === aspect)?.ratio ?? null;
}

export const useGardenStore = create<GardenState>((set, get) => ({
  plants: [],
  history: [],
  selectedPlantId: defaultFlower.id,
  category: "flower",
  moodFilter: "all",
  placeMode: true,
  selectMode: false,
  size: defaultFlower.defaultScale,
  count: 12,
  scatter: 2.5,
  height: 0,
  wind: 0.14,
  nightMode: false,
  dayPhase: "noon",
  season: "autumn",
  glowIntensity: 0.35,
  exposure: 0.45,
  showGrid: false,
  showGround: true,
  bgColor: "#f4efe6",
  maxPlants: 4000,
  lastToast: null,
  panelOpen: false,
  activeTab: "plants",
  seeded: false,

  photoMode: false,
  photoAspect: "4:5",
  photoPreview: null,
  captureRequestId: 0,
  capturing: false,
  _prePhoto: null,

  setSelectedPlantId: (id) => {
    const def = PLANT_CATALOG.find((p) => p.id === id);
    if (!def) return;
    const d = defaultsForCategory(def.category);
    set({
      selectedPlantId: id,
      category: def.category,
      size: def.defaultScale,
      count: d.count,
      scatter: d.scatter,
      height: d.height,
      ...(def.mood ? { moodFilter: def.mood } : {}),
    });
  },
  setCategory: (c) => {
    const first =
      c === "flower"
        ? PLANT_CATALOG.find(
            (p) =>
              p.category === "flower" &&
              (get().moodFilter === "all" || p.mood === get().moodFilter),
          ) ?? PLANT_CATALOG.find((p) => p.category === "flower")
        : PLANT_CATALOG.find((p) => p.category === c);
    if (!first) return;
    const d = defaultsForCategory(c);
    set({
      category: c,
      selectedPlantId: first.id,
      size: first.defaultScale,
      count: d.count,
      scatter: d.scatter,
      height: d.height,
    });
  },
  setMoodFilter: (m) => {
    const first =
      m === "all"
        ? PLANT_CATALOG.find((p) => p.category === "flower")
        : PLANT_CATALOG.find((p) => p.category === "flower" && p.mood === m);
    set({
      moodFilter: m,
      category: "flower",
      ...(first
        ? {
            selectedPlantId: first.id,
            size: first.defaultScale,
          }
        : {}),
    });
  },
  setPlaceMode: (v) =>
    set({ placeMode: v, selectMode: v ? false : get().selectMode }),
  setSelectMode: (v) =>
    set({ selectMode: v, placeMode: v ? false : get().placeMode }),
  setSize: (v) => set({ size: v }),
  setCount: (v) => set({ count: Math.round(v) }),
  setScatter: (v) => set({ scatter: v }),
  setHeight: (v) => set({ height: v }),
  setWind: (v) => set({ wind: v }),
  setNightMode: (v) =>
    set({
      nightMode: v,
      dayPhase: v ? "night" : "noon",
      lastToast: v ? DAY_LOOK.night.toast : DAY_LOOK.noon.toast,
    }),
  setDayPhase: (p) =>
    set({
      dayPhase: p,
      nightMode: p === "night",
      lastToast: DAY_LOOK[p].toast,
    }),
  cycleDayPhase: () => {
    const next = nextDayPhase(get().dayPhase);
    set({
      dayPhase: next,
      nightMode: next === "night",
      lastToast: DAY_LOOK[next].toast,
    });
  },
  setSeason: (s) =>
    set({
      season: s,
      lastToast: SEASON_GRADE[s].toast,
    }),
  cycleSeason: () => {
    const next = nextSeason(get().season);
    set({
      season: next,
      lastToast: SEASON_GRADE[next].toast,
    });
  },
  setGlowIntensity: (v) => set({ glowIntensity: v }),
  setExposure: (v) => set({ exposure: v }),
  setShowGrid: (v) => set({ showGrid: v }),
  setShowGround: (v) => set({ showGround: v }),
  setBgColor: (v) => set({ bgColor: v }),
  setPanelOpen: (v) => set({ panelOpen: v }),
  togglePanel: () => set({ panelOpen: !get().panelOpen }),
  setActiveTab: (t) => set({ activeTab: t }),

  placeAt: (x, z) => {
    if (get().photoMode) return;
    const {
      selectedPlantId,
      size,
      count,
      scatter,
      height,
      plants,
      maxPlants,
      history,
    } = get();
    const room = maxPlants - plants.length;
    if (room <= 0) {
      set({ lastToast: `已达上限 ${maxPlants}` });
      return;
    }
    const n = Math.min(count, room);
    const batch: PlacedPlant[] = [];
    const ids: string[] = [];
    for (let i = 0; i < n; i++) {
      const angle = Math.random() * Math.PI * 2;
      const r = scatter > 0 ? Math.sqrt(Math.random()) * scatter : 0;
      const px = x + Math.cos(angle) * r;
      const pz = z + Math.sin(angle) * r;
      const scaleJitter = size * (0.85 + Math.random() * 0.3);
      const uid = nextUid();
      ids.push(uid);
      batch.push({
        uid,
        plantId: selectedPlantId,
        x: px,
        y: height,
        z: pz,
        scale: scaleJitter,
        rotation: (Math.random() - 0.5) * 0.25,
        phase: Math.random() * Math.PI * 2,
      });
    }
    const def = PLANT_CATALOG.find((p) => p.id === selectedPlantId);
    const label = def?.nameZh ?? "素材";
    set({
      plants: [...plants, ...batch],
      history: [...history, { ids }].slice(-80),
      lastToast: `已添加 ${label} × ${n}（共 ${plants.length + n}）`,
    });
  },

  undo: () => {
    const { history, plants } = get();
    if (history.length === 0) return;
    const last = history[history.length - 1]!;
    const remove = new Set(last.ids);
    set({
      plants: plants.filter((p) => !remove.has(p.uid)),
      history: history.slice(0, -1),
      lastToast: `已撤销 ${last.ids.length} 个`,
    });
  },

  clear: () => {
    set({ plants: [], history: [], lastToast: "场景已清空" });
  },

  clearToast: () => set({ lastToast: null }),

  seedDemo: () => {
    const state = get();
    if (!state.seeded && state.plants.length === 0) {
      const plants = buildDemoGarden();
      set({
        plants,
        seeded: true,
        lastToast: `示例花园已就绪（${plants.length} 株 · 100 种花卉）`,
      });
      return;
    }
    // Keep pond clearing open as a photo spot (migrate older demos)
    if (state.plants.some((p) => p.y < 0.5 && nearPond(p.x, p.z))) {
      const plants = state.plants.filter(
        (p) => p.y >= 0.5 || !nearPond(p.x, p.z),
      );
      set({ plants, seeded: true });
    }
  },

  enterPhotoMode: () => {
    const s = get();
    if (s.photoMode) return;
    set({
      photoMode: true,
      photoPreview: null,
      panelOpen: false,
      placeMode: false,
      showGrid: false,
      _prePhoto: {
        placeMode: s.placeMode,
        showGrid: s.showGrid,
        panelOpen: s.panelOpen,
      },
      lastToast: "拍照模式 · 调整构图后按下快门",
    });
  },

  exitPhotoMode: () => {
    const s = get();
    const prev = s._prePhoto;
    set({
      photoMode: false,
      photoPreview: null,
      capturing: false,
      placeMode: prev?.placeMode ?? true,
      showGrid: prev?.showGrid ?? true,
      panelOpen: prev?.panelOpen ?? false,
      _prePhoto: null,
      lastToast: null,
    });
  },

  setPhotoAspect: (a) => set({ photoAspect: a }),

  requestCapture: () => {
    if (get().capturing) return;
    set({
      capturing: true,
      captureRequestId: get().captureRequestId + 1,
    });
  },

  setCapturing: (v) => set({ capturing: v }),

  setPhotoPreview: (url) =>
    set({
      photoPreview: url,
      capturing: false,
      lastToast: url ? "已拍好 · 可保存或重拍" : null,
    }),

  clearPhotoPreview: () => set({ photoPreview: null }),
}));
