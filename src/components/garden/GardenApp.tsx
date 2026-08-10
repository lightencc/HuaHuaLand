"use client";

import { useEffect, useState } from "react";
import { ControlPanel } from "./ControlPanel";
import { PhotoMode } from "./PhotoMode";
import { useGardenStore } from "@/lib/garden-store";

export function GardenApp() {
  const [ready, setReady] = useState(false);
  const [GardenCanvas, setGardenCanvas] = useState<null | React.ComponentType>(
    null,
  );
  const seedDemo = useGardenStore((s) => s.seedDemo);

  useEffect(() => {
    seedDemo();
  }, [seedDemo]);

  useEffect(() => {
    let cancelled = false;
    import("./GardenScene").then((mod) => {
      if (!cancelled) {
        setGardenCanvas(() => mod.GardenCanvas);
        setReady(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-paper">
      <div className="absolute inset-0">
        {ready && GardenCanvas ? (
          <GardenCanvas />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-paper">
            <div className="h-10 w-10 animate-pulse rounded-full bg-sage/25" />
            <p className="text-sm text-ink-muted">正在铺开画纸…</p>
          </div>
        )}
      </div>
      <ControlPanel />
      <PhotoMode />
    </div>
  );
}
