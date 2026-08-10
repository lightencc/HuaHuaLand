"use client";

import { useEffect, useMemo } from "react";
import {
  Flower2,
  Trees,
  Cloud,
  Leaf,
  Undo2,
  Trash2,
  Moon,
  Sun,
  Sunrise,
  Sunset,
  Settings2,
  Sprout,
  X,
  ChevronDown,
  ChevronUp,
  SlidersHorizontal,
  Camera,
  Snowflake,
  Flower,
  Leaf as LeafIcon,
  SunMedium,
} from "lucide-react";
import { useGardenStore } from "@/lib/garden-store";
import {
  DAY_PHASE_LABEL,
  DAY_PHASE_SHORT,
  DAY_PHASES,
} from "@/lib/day-cycle";
import {
  SEASONS,
  SEASON_LABEL,
  SEASON_FULL,
  SEASON_GRADE,
} from "@/lib/season";
import {
  CATEGORIES,
  MOODS,
  PLANT_CATALOG,
  plantsByCategory,
  plantsByMood,
  FLOWER_COUNT,
  type PlantCategory,
  type MoodId,
} from "@/lib/plant-catalog";
import { cn } from "@/lib/cn";

const categoryIcon: Record<PlantCategory, typeof Flower2> = {
  flower: Flower2,
  grass: Leaf,
  tree: Trees,
  cloud: Cloud,
};

function SliderRow({
  label,
  value,
  min,
  max,
  step,
  onChange,
  display,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  display?: string;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-xs font-medium text-ink-muted">{label}</span>
        <span className="font-mono text-xs tabular-nums text-ink-subtle">
          {display ?? value.toFixed(step < 1 ? 2 : 0)}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="garden-slider"
      />
    </label>
  );
}

function PlantGrid() {
  const category = useGardenStore((s) => s.category);
  const moodFilter = useGardenStore((s) => s.moodFilter);
  const selectedPlantId = useGardenStore((s) => s.selectedPlantId);
  const setSelectedPlantId = useGardenStore((s) => s.setSelectedPlantId);

  const items = useMemo(() => {
    if (category === "flower") {
      return plantsByMood(moodFilter);
    }
    return plantsByCategory(category);
  }, [category, moodFilter]);

  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
      {items.map((p) => {
        const active = p.id === selectedPlantId;
        return (
          <button
            key={p.id}
            type="button"
            onClick={() => setSelectedPlantId(p.id)}
            className={cn(
              "group relative flex aspect-square flex-col items-center justify-end overflow-hidden rounded-xl border bg-paper-soft p-1.5 transition-all duration-200",
              active
                ? "border-sage shadow-soft ring-2 ring-sage/30"
                : "border-line hover:border-sage/50 hover:bg-paper",
            )}
          >
            <img
              src={p.src}
              alt={p.name}
              className="h-[72%] w-full object-contain drop-shadow-sm transition-transform duration-200 group-hover:scale-105"
              draggable={false}
            />
            <span className="mt-0.5 truncate text-[10px] font-medium text-ink-muted">
              {p.nameZh}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function ControlPanel() {
  const photoMode = useGardenStore((s) => s.photoMode);
  const enterPhotoMode = useGardenStore((s) => s.enterPhotoMode);
  const panelOpen = useGardenStore((s) => s.panelOpen);
  const setPanelOpen = useGardenStore((s) => s.setPanelOpen);
  const togglePanel = useGardenStore((s) => s.togglePanel);
  const activeTab = useGardenStore((s) => s.activeTab);
  const setActiveTab = useGardenStore((s) => s.setActiveTab);
  const category = useGardenStore((s) => s.category);
  const setCategory = useGardenStore((s) => s.setCategory);
  const moodFilter = useGardenStore((s) => s.moodFilter);
  const setMoodFilter = useGardenStore((s) => s.setMoodFilter);
  const placeMode = useGardenStore((s) => s.placeMode);
  const setPlaceMode = useGardenStore((s) => s.setPlaceMode);
  const size = useGardenStore((s) => s.size);
  const setSize = useGardenStore((s) => s.setSize);
  const count = useGardenStore((s) => s.count);
  const setCount = useGardenStore((s) => s.setCount);
  const scatter = useGardenStore((s) => s.scatter);
  const setScatter = useGardenStore((s) => s.setScatter);
  const height = useGardenStore((s) => s.height);
  const setHeight = useGardenStore((s) => s.setHeight);
  const wind = useGardenStore((s) => s.wind);
  const setWind = useGardenStore((s) => s.setWind);
  const dayPhase = useGardenStore((s) => s.dayPhase);
  const setDayPhase = useGardenStore((s) => s.setDayPhase);
  const cycleDayPhase = useGardenStore((s) => s.cycleDayPhase);
  const season = useGardenStore((s) => s.season);
  const cycleSeason = useGardenStore((s) => s.cycleSeason);
  const setSeason = useGardenStore((s) => s.setSeason);
  const glowIntensity = useGardenStore((s) => s.glowIntensity);
  const setGlowIntensity = useGardenStore((s) => s.setGlowIntensity);
  const exposure = useGardenStore((s) => s.exposure);
  const setExposure = useGardenStore((s) => s.setExposure);
  const showGrid = useGardenStore((s) => s.showGrid);
  const setShowGrid = useGardenStore((s) => s.setShowGrid);
  const showGround = useGardenStore((s) => s.showGround);
  const setShowGround = useGardenStore((s) => s.setShowGround);
  const plants = useGardenStore((s) => s.plants);
  const history = useGardenStore((s) => s.history);
  const undo = useGardenStore((s) => s.undo);
  const clear = useGardenStore((s) => s.clear);
  const lastToast = useGardenStore((s) => s.lastToast);
  const clearToast = useGardenStore((s) => s.clearToast);
  const maxPlants = useGardenStore((s) => s.maxPlants);
  const selectedPlantId = useGardenStore((s) => s.selectedPlantId);
  const selected = PLANT_CATALOG.find((p) => p.id === selectedPlantId);

  const moodCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of PLANT_CATALOG) {
      if (p.category !== "flower" || !p.mood) continue;
      m.set(p.mood, (m.get(p.mood) ?? 0) + 1);
    }
    return m;
  }, []);

  useEffect(() => {
    if (!lastToast || photoMode) return;
    const t = setTimeout(clearToast, 2200);
    return () => clearTimeout(t);
  }, [lastToast, clearToast, photoMode]);

  // Hide entire builder chrome while photographing
  if (photoMode) return null;

  return (
    <>
      <header className="pointer-events-none absolute left-0 right-0 top-[var(--grok-banner-h,0px)] z-40 flex items-start justify-between gap-2 p-3 sm:p-4">
        <div className="pointer-events-auto flex items-center gap-2 rounded-2xl border border-line bg-paper/90 px-3 py-2 shadow-soft backdrop-blur-md">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sage/15 text-sage-deep">
            <Sprout className="h-4 w-4" strokeWidth={1.75} />
          </span>
          <div className="leading-tight">
            <p className="text-sm font-semibold tracking-tight text-ink">
              水彩花园
            </p>
            <p className="text-[10px] text-ink-subtle">
              {FLOWER_COUNT} 种花卉 · 按心情选花
            </p>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={enterPhotoMode}
            className="flex h-10 items-center justify-center gap-1.5 rounded-2xl border border-line bg-paper/90 px-3 text-ink shadow-soft backdrop-blur-md transition hover:bg-paper-soft"
            aria-label="拍照模式"
          >
            <Camera className="h-4 w-4" strokeWidth={1.75} />
            <span className="text-xs font-medium">拍照</span>
          </button>
          <button
            type="button"
            onClick={cycleDayPhase}
            className="flex h-10 items-center justify-center gap-1 rounded-2xl border border-line bg-paper/90 px-2.5 text-ink shadow-soft backdrop-blur-md transition hover:bg-paper-soft"
            aria-label={`时段：${DAY_PHASE_LABEL[dayPhase]}，点击切换`}
            title={`${DAY_PHASE_LABEL[dayPhase]} · 点击切换`}
          >
            {dayPhase === "dawn" && (
              <Sunrise className="h-4 w-4" strokeWidth={1.75} />
            )}
            {dayPhase === "noon" && (
              <Sun className="h-4 w-4" strokeWidth={1.75} />
            )}
            {dayPhase === "dusk" && (
              <Sunset className="h-4 w-4" strokeWidth={1.75} />
            )}
            {dayPhase === "night" && (
              <Moon className="h-4 w-4" strokeWidth={1.75} />
            )}
            <span className="text-[11px] font-semibold tracking-wide">
              {DAY_PHASE_SHORT[dayPhase]}
            </span>
          </button>
          <button
            type="button"
            onClick={cycleSeason}
            className="flex h-10 items-center justify-center gap-1 rounded-2xl border border-line bg-paper/90 px-2.5 text-ink shadow-soft backdrop-blur-md transition hover:bg-paper-soft"
            aria-label={`季节：${SEASON_FULL[season]}，点击切换`}
            title={`${SEASON_FULL[season]} · ${SEASON_GRADE[season].toast} · 点击切换`}
          >
            {season === "spring" && (
              <Flower className="h-4 w-4 text-pink-500/80" strokeWidth={1.75} />
            )}
            {season === "summer" && (
              <SunMedium className="h-4 w-4 text-emerald-600/80" strokeWidth={1.75} />
            )}
            {season === "autumn" && (
              <LeafIcon className="h-4 w-4 text-orange-500/80" strokeWidth={1.75} />
            )}
            {season === "winter" && (
              <Snowflake className="h-4 w-4 text-sky-500/80" strokeWidth={1.75} />
            )}
            <span className="text-[11px] font-semibold tracking-wide">
              {SEASON_LABEL[season]}
            </span>
          </button>
          <button
            type="button"
            onClick={togglePanel}
            className={cn(
              "flex h-10 items-center justify-center gap-1.5 rounded-2xl border px-3 text-ink shadow-soft backdrop-blur-md transition",
              panelOpen
                ? "border-sage/40 bg-sage/15 text-sage-deep"
                : "border-line bg-paper/90 hover:bg-paper-soft",
            )}
            aria-label={panelOpen ? "收起配置" : "打开配置"}
            aria-expanded={panelOpen}
          >
            {panelOpen ? (
              <>
                <X className="h-4 w-4" strokeWidth={1.75} />
                <span className="hidden text-xs font-medium sm:inline">
                  收起
                </span>
              </>
            ) : (
              <>
                <SlidersHorizontal className="h-4 w-4" strokeWidth={1.75} />
                <span className="text-xs font-medium">配置</span>
              </>
            )}
          </button>
        </div>
      </header>

      <div
        className={cn(
          "absolute bottom-0 left-0 right-0 z-30 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 transition-all duration-300 ease-out sm:px-4",
          panelOpen
            ? "pointer-events-none translate-y-3 opacity-0"
            : "translate-y-0 opacity-100",
        )}
      >
        <div className="mx-auto flex max-w-xl items-center gap-2 rounded-2xl border border-line bg-paper/92 p-2 shadow-panel backdrop-blur-xl">
          <button
            type="button"
            onClick={() => setPanelOpen(true)}
            className="flex min-w-0 flex-1 items-center gap-2 rounded-xl px-1.5 py-1 text-left transition hover:bg-paper-soft"
            aria-label="打开配置面板"
          >
            {selected && (
              <img
                src={selected.src}
                alt=""
                className="h-10 w-10 shrink-0 object-contain"
                draggable={false}
              />
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-ink">
                {selected?.nameZh ?? "选择花卉"}
              </p>
              <p className="truncate text-[10px] text-ink-subtle">
                {placeMode
                  ? "点击地面种植 · 点此展开配置"
                  : "浏览模式 · 点此展开配置"}
              </p>
            </div>
            <ChevronUp
              className="h-4 w-4 shrink-0 text-ink-subtle"
              strokeWidth={1.75}
            />
          </button>

          <div className="flex shrink-0 items-center gap-1 border-l border-line pl-2">
            <button
              type="button"
              onClick={enterPhotoMode}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-ink-muted transition hover:bg-paper-soft hover:text-ink"
              aria-label="拍照"
            >
              <Camera className="h-4 w-4" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={() => setPlaceMode(!placeMode)}
              className={cn(
                "rounded-xl px-2.5 py-2 text-[11px] font-medium transition",
                placeMode
                  ? "bg-sage/20 text-sage-deep"
                  : "bg-paper-soft text-ink-muted",
              )}
              aria-pressed={placeMode}
            >
              {placeMode ? "种植中" : "种植"}
            </button>
            <button
              type="button"
              onClick={undo}
              disabled={history.length === 0}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-ink-muted transition hover:bg-paper-soft hover:text-ink disabled:opacity-35"
              aria-label="回退"
            >
              <Undo2 className="h-4 w-4" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={() => setPanelOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink text-paper transition hover:opacity-90"
              aria-label="展开配置"
            >
              <SlidersHorizontal className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </div>

      {panelOpen && (
        <button
          type="button"
          aria-label="关闭配置面板"
          className="absolute inset-0 z-20 bg-ink/20 backdrop-blur-[1px] sm:hidden"
          onClick={() => setPanelOpen(false)}
        />
      )}

      <aside
        className={cn(
          "absolute z-30 flex flex-col border border-line bg-paper/96 shadow-panel backdrop-blur-xl transition-all duration-300 ease-out",
          "left-3 right-3 bottom-3 max-h-[min(70vh,36rem)] rounded-3xl",
          "sm:left-4 sm:right-auto sm:bottom-4 sm:top-[calc(var(--grok-banner-h,0px)+4.5rem)] sm:max-h-none sm:w-[min(22rem,calc(100vw-2rem))] sm:rounded-[1.75rem]",
          panelOpen
            ? "pointer-events-auto translate-y-0 opacity-100 sm:translate-x-0"
            : "pointer-events-none translate-y-[110%] opacity-0 sm:translate-x-[-110%] sm:translate-y-0",
        )}
        aria-hidden={!panelOpen}
      >
        <div className="flex flex-col">
          <button
            type="button"
            onClick={() => setPanelOpen(false)}
            className="flex w-full flex-col items-center gap-1 pt-2 pb-1 sm:hidden"
            aria-label="收起面板"
          >
            <span className="h-1 w-10 rounded-full bg-line-strong" />
            <span className="flex items-center gap-1 text-[11px] text-ink-subtle">
              <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.75} />
              收起，看场景
            </span>
          </button>

          <div className="flex items-center gap-1 border-b border-line p-2">
            {(
              [
                { id: "plants" as const, label: "素材", icon: Flower2 },
                { id: "place" as const, label: "摆放", icon: Sprout },
                { id: "settings" as const, label: "设置", icon: Settings2 },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const on = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "flex flex-1 items-center justify-center gap-1.5 rounded-2xl px-2 py-2.5 text-xs font-medium transition",
                    on
                      ? "bg-ink text-paper"
                      : "text-ink-muted hover:bg-paper-soft hover:text-ink",
                  )}
                >
                  <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
                  {tab.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setPanelOpen(false)}
              className="ml-0.5 flex h-9 w-9 items-center justify-center rounded-2xl text-ink-subtle transition hover:bg-paper-soft hover:text-ink"
              aria-label="收起配置"
              title="收起配置"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3 sm:p-4">
          {activeTab === "plants" && (
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((c) => {
                  const Icon = categoryIcon[c.id];
                  const on = category === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCategory(c.id)}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition",
                        on
                          ? "bg-sage/20 text-sage-deep ring-1 ring-sage/40"
                          : "bg-paper-soft text-ink-muted hover:text-ink",
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
                      {c.labelZh}
                      {c.id === "flower" ? ` ${FLOWER_COUNT}` : ""}
                    </button>
                  );
                })}
              </div>

              {category === "flower" && (
                <div className="flex flex-col gap-2">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-ink-subtle">
                    心情
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setMoodFilter("all")}
                      className={cn(
                        "rounded-full px-2.5 py-1 text-[11px] font-medium transition",
                        moodFilter === "all"
                          ? "bg-ink text-paper"
                          : "bg-paper-soft text-ink-muted hover:text-ink",
                      )}
                    >
                      全部
                    </button>
                    {MOODS.map((m) => {
                      const on = moodFilter === m.id;
                      const n = moodCounts.get(m.id) ?? 0;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setMoodFilter(m.id as MoodId)}
                          className={cn(
                            "rounded-full px-2.5 py-1 text-[11px] font-medium transition",
                            on
                              ? "bg-ink text-paper"
                              : "bg-paper-soft text-ink-muted hover:text-ink",
                          )}
                        >
                          {m.labelZh}
                          <span className="ml-1 opacity-60">{n}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <PlantGrid />
              {selected && (
                <p className="text-center text-[11px] text-ink-subtle">
                  当前：{selected.nameZh}
                  {selected.mood
                    ? ` · ${MOODS.find((m) => m.id === selected.mood)?.labelZh ?? ""}`
                    : ""}
                </p>
              )}
            </div>
          )}

          {activeTab === "place" && (
            <div className="flex flex-col gap-4">
              <label className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-paper-soft px-3 py-3">
                <span className="text-sm font-medium text-ink">开启摆放模式</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={placeMode}
                  onClick={() => setPlaceMode(!placeMode)}
                  className={cn(
                    "relative h-7 w-12 rounded-full transition",
                    placeMode ? "bg-sage" : "bg-line-strong",
                  )}
                >
                  <span
                    className={cn(
                      "absolute top-0.5 h-6 w-6 rounded-full bg-paper shadow transition",
                      placeMode ? "left-[1.35rem]" : "left-0.5",
                    )}
                  />
                </button>
              </label>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={undo}
                  disabled={history.length === 0}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl border border-line bg-paper-soft py-2.5 text-xs font-medium text-ink transition hover:bg-paper disabled:opacity-40"
                >
                  <Undo2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                  回退 ({history.length})
                </button>
                <button
                  type="button"
                  onClick={clear}
                  disabled={plants.length === 0}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl border border-line bg-paper-soft py-2.5 text-xs font-medium text-ink transition hover:bg-rose-soft disabled:opacity-40"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                  清空
                </button>
              </div>

              <div className="flex flex-col gap-3 rounded-2xl border border-line bg-paper-soft/60 p-3">
                <SliderRow
                  label="放置高度"
                  value={height}
                  min={0}
                  max={12}
                  step={0.25}
                  onChange={setHeight}
                />
                <SliderRow
                  label="素材大小"
                  value={size}
                  min={0.2}
                  max={10}
                  step={0.1}
                  onChange={setSize}
                />
                <SliderRow
                  label="每次数量"
                  value={count}
                  min={1}
                  max={80}
                  step={1}
                  onChange={setCount}
                  display={String(count)}
                />
                <SliderRow
                  label="散布半径"
                  value={scatter}
                  min={0}
                  max={12}
                  step={0.1}
                  onChange={setScatter}
                />
              </div>

              <button
                type="button"
                onClick={enterPhotoMode}
                className="flex items-center justify-center gap-2 rounded-2xl border border-line bg-ink px-3 py-3 text-sm font-medium text-paper transition hover:opacity-90"
              >
                <Camera className="h-4 w-4" strokeWidth={1.75} />
                进入拍照模式
              </button>
            </div>
          )}

          {activeTab === "settings" && (
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-3 rounded-2xl border border-line bg-paper-soft/60 p-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                  动画
                </p>
                <SliderRow
                  label="风吹摆动"
                  value={wind}
                  min={0}
                  max={0.6}
                  step={0.01}
                  onChange={setWind}
                />
              </div>

              <div className="flex flex-col gap-3 rounded-2xl border border-line bg-paper-soft/60 p-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                  昼夜
                </p>
                <div className="grid grid-cols-4 gap-1.5">
                  {DAY_PHASES.map((phase) => {
                    const active = dayPhase === phase;
                    return (
                      <button
                        key={phase}
                        type="button"
                        onClick={() => setDayPhase(phase)}
                        className={cn(
                          "flex flex-col items-center gap-1 rounded-xl border px-1 py-2 text-[11px] font-medium transition",
                          active
                            ? "border-sage/50 bg-sage/15 text-sage-deep"
                            : "border-line bg-paper text-ink-muted hover:bg-paper-soft",
                        )}
                      >
                        {phase === "dawn" && (
                          <Sunrise className="h-3.5 w-3.5" strokeWidth={1.75} />
                        )}
                        {phase === "noon" && (
                          <Sun className="h-3.5 w-3.5" strokeWidth={1.75} />
                        )}
                        {phase === "dusk" && (
                          <Sunset className="h-3.5 w-3.5" strokeWidth={1.75} />
                        )}
                        {phase === "night" && (
                          <Moon className="h-3.5 w-3.5" strokeWidth={1.75} />
                        )}
                        {DAY_PHASE_LABEL[phase]}
                      </button>
                    );
                  })}
                </div>
                <SliderRow
                  label="花朵发光"
                  value={glowIntensity}
                  min={0}
                  max={1}
                  step={0.01}
                  onChange={setGlowIntensity}
                />
                <SliderRow
                  label="场景曝光"
                  value={exposure}
                  min={0}
                  max={1}
                  step={0.01}
                  onChange={setExposure}
                />
              </div>

              <div className="flex flex-col gap-3 rounded-2xl border border-line bg-paper-soft/60 p-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                  季节
                </p>
                <div className="grid grid-cols-4 gap-1.5">
                  {SEASONS.map((s) => {
                    const active = season === s;
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSeason(s)}
                        className={cn(
                          "flex flex-col items-center gap-1 rounded-xl border px-1 py-2 text-[11px] font-medium transition",
                          active
                            ? "border-sage/50 bg-sage/15 text-sage-deep"
                            : "border-line bg-paper text-ink-muted hover:bg-paper-soft",
                        )}
                      >
                        {s === "spring" && (
                          <Flower className="h-3.5 w-3.5" strokeWidth={1.75} />
                        )}
                        {s === "summer" && (
                          <SunMedium className="h-3.5 w-3.5" strokeWidth={1.75} />
                        )}
                        {s === "autumn" && (
                          <LeafIcon className="h-3.5 w-3.5" strokeWidth={1.75} />
                        )}
                        {s === "winter" && (
                          <Snowflake className="h-3.5 w-3.5" strokeWidth={1.75} />
                        )}
                        {SEASON_FULL[s]}
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] leading-relaxed text-ink-subtle">
                  {SEASON_GRADE[season].toast} · 切换时约 2.5 秒渐变
                </p>
              </div>

              <div className="flex flex-col gap-3 rounded-2xl border border-line bg-paper-soft/60 p-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                  地面
                </p>
                <label className="flex items-center justify-between gap-3 text-sm text-ink">
                  显示地面
                  <input
                    type="checkbox"
                    checked={showGround}
                    onChange={(e) => setShowGround(e.target.checked)}
                    className="h-4 w-4 accent-[var(--color-sage)]"
                  />
                </label>
                <label className="flex items-center justify-between gap-3 text-sm text-ink">
                  显示网格
                  <input
                    type="checkbox"
                    checked={showGrid}
                    onChange={(e) => setShowGrid(e.target.checked)}
                    className="h-4 w-4 accent-[var(--color-sage)]"
                  />
                </label>
              </div>

              <button
                type="button"
                onClick={enterPhotoMode}
                className="flex items-center justify-center gap-2 rounded-2xl border border-line bg-ink px-3 py-3 text-sm font-medium text-paper transition hover:opacity-90"
              >
                <Camera className="h-4 w-4" strokeWidth={1.75} />
                拍照模式
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-line px-4 py-2.5">
          <span className="text-[11px] tabular-nums text-ink-subtle">
            场景 {plants.length} / {maxPlants}
          </span>
          <button
            type="button"
            onClick={() => setPanelOpen(false)}
            className="inline-flex items-center gap-1 rounded-full bg-sage/15 px-3 py-1.5 text-[11px] font-medium text-sage-deep transition hover:bg-sage/25"
          >
            <ChevronDown
              className="h-3.5 w-3.5 sm:rotate-90"
              strokeWidth={1.75}
            />
            收起面板
          </button>
        </div>
      </aside>

      {lastToast && (
        <div
          className={cn(
            "pointer-events-none absolute left-1/2 z-40 -translate-x-1/2 transition-all",
            panelOpen ? "bottom-[min(72vh,38rem)] sm:bottom-6" : "bottom-24",
          )}
        >
          <div className="rounded-full border border-line bg-ink/90 px-4 py-2 text-xs font-medium text-paper shadow-soft backdrop-blur-md">
            {lastToast}
          </div>
        </div>
      )}
    </>
  );
}
