"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Camera,
  Download,
  X,
  RotateCcw,
  Grid3X3,
  Share2,
  Aperture,
} from "lucide-react";
import {
  PHOTO_ASPECTS,
  aspectRatioValue,
  useGardenStore,
  type PhotoAspect,
} from "@/lib/garden-store";
import { DAY_PHASE_SHORT, DAY_PHASE_LABEL } from "@/lib/day-cycle";
import { cn } from "@/lib/cn";

function Viewfinder({ aspect }: { aspect: PhotoAspect }) {
  const ratio = aspectRatioValue(aspect);
  const style = useMemo(() => {
    if (!ratio) {
      return {
        width: "min(92vw, 92vh)",
        height: "min(92vw, 92vh)",
        maxWidth: "92%",
        maxHeight: "72%",
      } as const;
    }
    // Fit aspect box inside available area
    return {
      aspectRatio: String(ratio),
      width: ratio >= 1 ? "min(88vw, 70vh)" : "auto",
      height: ratio < 1 ? "min(68vh, 88vw)" : "auto",
      maxWidth: "90%",
      maxHeight: "70%",
    } as const;
  }, [ratio]);

  return (
    <div
      className="pointer-events-none relative shadow-[0_0_0_9999px_rgba(12,14,18,0.42)]"
      style={style}
    >
      {/* corner brackets */}
      <span className="absolute left-0 top-0 h-7 w-7 border-l-2 border-t-2 border-paper/90" />
      <span className="absolute right-0 top-0 h-7 w-7 border-r-2 border-t-2 border-paper/90" />
      <span className="absolute bottom-0 left-0 h-7 w-7 border-b-2 border-l-2 border-paper/90" />
      <span className="absolute bottom-0 right-0 h-7 w-7 border-b-2 border-r-2 border-paper/90" />
      {/* center crosshair */}
      <span className="absolute left-1/2 top-1/2 h-px w-5 -translate-x-1/2 -translate-y-1/2 bg-paper/40" />
      <span className="absolute left-1/2 top-1/2 h-5 w-px -translate-x-1/2 -translate-y-1/2 bg-paper/40" />
      {/* rule of thirds */}
      <span className="absolute left-1/3 top-0 h-full w-px bg-paper/15" />
      <span className="absolute left-2/3 top-0 h-full w-px bg-paper/15" />
      <span className="absolute left-0 top-1/3 h-px w-full bg-paper/15" />
      <span className="absolute left-0 top-2/3 h-px w-full bg-paper/15" />
    </div>
  );
}

function PreviewSheet({
  url,
  onRetake,
  onClose,
}: {
  url: string;
  onRetake: () => void;
  onClose: () => void;
}) {
  const [busy, setBusy] = useState(false);

  const download = useCallback(async () => {
    setBusy(true);
    try {
      const a = document.createElement("a");
      a.href = url;
      a.download = `watercolor-garden-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } finally {
      setBusy(false);
    }
  }, [url]);

  const share = useCallback(async () => {
    setBusy(true);
    try {
      const res = await fetch(url);
      const blob = await res.blob();
      const file = new File([blob], `watercolor-garden-${Date.now()}.png`, {
        type: "image/png",
      });
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: "水彩花园",
          text: "我的水彩花园一角",
        });
      } else {
        await download();
      }
    } catch {
      // user cancelled share
    } finally {
      setBusy(false);
    }
  }, [url, download]);

  return (
    <div className="absolute inset-0 z-50 flex flex-col bg-ink/88 backdrop-blur-md">
      <div className="flex items-center justify-between px-4 pb-2 pt-[calc(var(--grok-banner-h,0px)+0.75rem)]">
        <p className="text-sm font-medium text-paper">成片预览</p>
        <button
          type="button"
          onClick={onClose}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-paper/10 text-paper transition hover:bg-paper/20"
          aria-label="关闭预览"
        >
          <X className="h-5 w-5" strokeWidth={1.75} />
        </button>
      </div>

      <div className="flex min-h-0 flex-1 items-center justify-center px-4 py-2">
        <img
          src={url}
          alt="花园照片"
          className="max-h-full max-w-full rounded-2xl object-contain shadow-2xl ring-1 ring-paper/20"
        />
      </div>

      <div className="flex items-center justify-center gap-3 px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3">
        <button
          type="button"
          onClick={onRetake}
          disabled={busy}
          className="flex items-center gap-2 rounded-2xl bg-paper/12 px-4 py-3 text-sm font-medium text-paper transition hover:bg-paper/20"
        >
          <RotateCcw className="h-4 w-4" strokeWidth={1.75} />
          重拍
        </button>
        <button
          type="button"
          onClick={share}
          disabled={busy}
          className="flex items-center gap-2 rounded-2xl bg-paper/12 px-4 py-3 text-sm font-medium text-paper transition hover:bg-paper/20"
        >
          <Share2 className="h-4 w-4" strokeWidth={1.75} />
          分享
        </button>
        <button
          type="button"
          onClick={download}
          disabled={busy}
          className="flex items-center gap-2 rounded-2xl bg-paper px-5 py-3 text-sm font-semibold text-ink transition hover:bg-paper-soft"
        >
          <Download className="h-4 w-4" strokeWidth={1.75} />
          保存
        </button>
      </div>
    </div>
  );
}

export function PhotoMode() {
  const photoMode = useGardenStore((s) => s.photoMode);
  const photoAspect = useGardenStore((s) => s.photoAspect);
  const setPhotoAspect = useGardenStore((s) => s.setPhotoAspect);
  const photoPreview = useGardenStore((s) => s.photoPreview);
  const capturing = useGardenStore((s) => s.capturing);
  const exitPhotoMode = useGardenStore((s) => s.exitPhotoMode);
  const requestCapture = useGardenStore((s) => s.requestCapture);
  const clearPhotoPreview = useGardenStore((s) => s.clearPhotoPreview);
  const showGrid = useGardenStore((s) => s.showGrid);
  const setShowGrid = useGardenStore((s) => s.setShowGrid);
  const dayPhase = useGardenStore((s) => s.dayPhase);
  const cycleDayPhase = useGardenStore((s) => s.cycleDayPhase);
  
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    if (!photoMode) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (photoPreview) clearPhotoPreview();
        else exitPhotoMode();
      }
      if (e.key === " " || e.key === "Enter") {
        if (!photoPreview && !capturing) {
          e.preventDefault();
          setFlash(true);
          requestCapture();
          window.setTimeout(() => setFlash(false), 180);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [
    photoMode,
    photoPreview,
    capturing,
    exitPhotoMode,
    clearPhotoPreview,
    requestCapture,
  ]);

  if (!photoMode) return null;

  if (photoPreview) {
    return (
      <PreviewSheet
        url={photoPreview}
        onRetake={clearPhotoPreview}
        onClose={exitPhotoMode}
      />
    );
  }

  return (
    <div className="pointer-events-none absolute inset-0 z-40 flex flex-col">
      {/* top bar */}
      <div className="pointer-events-auto flex items-center justify-between gap-2 px-3 pb-2 pt-[calc(var(--grok-banner-h,0px)+0.75rem)] sm:px-4">
        <button
          type="button"
          onClick={exitPhotoMode}
          className="flex h-10 items-center gap-1.5 rounded-2xl border border-paper/20 bg-ink/55 px-3 text-sm font-medium text-paper shadow-soft backdrop-blur-md transition hover:bg-ink/70"
        >
          <X className="h-4 w-4" strokeWidth={1.75} />
          退出
        </button>
        <div className="flex items-center gap-1.5 rounded-2xl border border-paper/15 bg-ink/50 px-2.5 py-1.5 text-paper shadow-soft backdrop-blur-md">
          <Aperture className="h-3.5 w-3.5 opacity-80" strokeWidth={1.75} />
          <span className="text-xs font-medium tracking-wide">拍照模式</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowGrid(!showGrid)}
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-2xl border shadow-soft backdrop-blur-md transition",
              showGrid
                ? "border-sage/40 bg-sage/25 text-paper"
                : "border-paper/20 bg-ink/55 text-paper hover:bg-ink/70",
            )}
            aria-label="网格"
            aria-pressed={showGrid}
          >
            <Grid3X3 className="h-4 w-4" strokeWidth={1.75} />
          </button>
          <button
            type="button"
            onClick={cycleDayPhase}
            className="flex h-10 items-center justify-center gap-1 rounded-2xl border border-paper/20 bg-ink/55 px-2.5 text-paper shadow-soft backdrop-blur-md transition hover:bg-ink/70"
            aria-label={`时段：${DAY_PHASE_LABEL[dayPhase]}`}
          >
            <span className="text-xs font-semibold">
              {DAY_PHASE_SHORT[dayPhase]}
            </span>
          </button>
        </div>
      </div>

      {/* viewfinder */}
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-3">
        <Viewfinder aspect={photoAspect} />
        {flash && (
          <div className="pointer-events-none absolute inset-0 bg-paper/70 animate-pulse" />
        )}
      </div>

      {/* bottom controls */}
      <div className="pointer-events-auto flex flex-col items-center gap-3 px-3 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2">
        <div className="flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-paper/15 bg-ink/55 p-1 shadow-soft backdrop-blur-md">
          {PHOTO_ASPECTS.map((a) => {
            const on = photoAspect === a.id;
            return (
              <button
                key={a.id}
                type="button"
                onClick={() => setPhotoAspect(a.id)}
                className={cn(
                  "shrink-0 rounded-full px-3 py-1.5 text-[11px] font-medium transition",
                  on
                    ? "bg-paper text-ink"
                    : "text-paper/80 hover:bg-paper/10 hover:text-paper",
                )}
              >
                {a.label}
              </button>
            );
          })}
        </div>

        <p className="text-[11px] text-paper/70">
          拖动旋转 · 双指缩放构图 · 空格快门
        </p>

        <button
          type="button"
          onClick={() => {
            if (capturing) return;
            setFlash(true);
            requestCapture();
            window.setTimeout(() => setFlash(false), 180);
          }}
          disabled={capturing}
          className="group relative flex h-[4.5rem] w-[4.5rem] items-center justify-center rounded-full bg-paper/20 p-1.5 shadow-lg ring-2 ring-paper/80 transition active:scale-95 disabled:opacity-60"
          aria-label="快门"
        >
          <span
            className={cn(
              "flex h-full w-full items-center justify-center rounded-full bg-paper transition",
              capturing && "scale-90 opacity-80",
            )}
          >
            <Camera
              className="h-6 w-6 text-ink"
              strokeWidth={1.75}
            />
          </span>
        </button>
      </div>
    </div>
  );
}
