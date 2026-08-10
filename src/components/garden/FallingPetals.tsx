"use client";

import { useMemo, useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { useGardenStore } from "@/lib/garden-store";
import type { Season } from "@/lib/season";
import type { DayPhase } from "@/lib/day-cycle";

type ParticleKind =
  | "sakura"
  | "maple"
  | "snow"
  | "rain"
  | "mote"
  | "firefly";

type Particle = {
  alive: boolean;
  kind: ParticleKind;
  tex: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  rot: number;
  spin: number;
  tumble: number;
  age: number;
  life: number;
  scale: number;
  sway: number;
  phase: number;
  /** additive glow (motes / fireflies) */
  glow: number;
};

const MAX = 48;
const BOUNDS = 16;

const SAKURA_SRCS = [
  "/fx/sakura_pink.png",
  "/fx/sakura_deep.png",
  "/fx/sakura_white.png",
  "/fx/petal_pink.png",
];
const MAPLE_SRCS = [
  "/fx/maple_red.png",
  "/fx/maple_orange.png",
  "/fx/maple_gold.png",
  "/fx/leaf_autumn.png",
];
const SNOW_SRCS = [
  "/fx/snowflake.png",
  "/fx/snowflake_soft.png",
  "/fx/snow_dot.png",
  "/fx/snow_dot_sm.png",
];
const RAIN_SRCS = ["/fx/rain_streak.png"];
const MOTE_SRCS = ["/fx/sun_mote.png", "/fx/sun_mote_warm.png"];
const FIREFLY_SRCS = ["/fx/summer_firefly.png"];

function pickKind(
  season: Season,
  dayPhase: DayPhase,
): ParticleKind {
  if (season === "spring") return "sakura";
  if (season === "autumn") return "maple";
  if (season === "winter") return "snow";
  // summer: dusk/night fireflies, day motes, occasional rain bursts
  if (dayPhase === "dusk" || dayPhase === "night") {
    return Math.random() < 0.75 ? "firefly" : "mote";
  }
  if (dayPhase === "dawn") {
    return Math.random() < 0.35 ? "rain" : "mote";
  }
  // noon: mostly light motes, rare rain
  return Math.random() < 0.12 ? "rain" : "mote";
}

function spawn(
  p: Particle,
  kind: ParticleKind,
  wind: number,
  near?: { x: number; z: number },
) {
  p.alive = true;
  p.kind = kind;
  p.glow = 0;

  const nTex =
    kind === "sakura"
      ? SAKURA_SRCS.length
      : kind === "maple"
        ? MAPLE_SRCS.length
        : kind === "snow"
          ? SNOW_SRCS.length
          : kind === "rain"
            ? RAIN_SRCS.length
            : kind === "firefly"
              ? FIREFLY_SRCS.length
              : MOTE_SRCS.length;
  p.tex = Math.floor(Math.random() * nTex);

  const cx = near
    ? near.x + (Math.random() - 0.5) * 5
    : (Math.random() - 0.5) * 20;
  const cz = near
    ? near.z + (Math.random() - 0.5) * 5
    : (Math.random() - 0.5) * 20;
  p.x = THREE.MathUtils.clamp(cx, -BOUNDS, BOUNDS);
  p.z = THREE.MathUtils.clamp(cz, -BOUNDS, BOUNDS);
  p.phase = Math.random() * Math.PI * 2;
  p.age = 0;
  p.rot = Math.random() * Math.PI * 2;

  if (kind === "sakura") {
    p.y = 2.5 + Math.random() * 3.5;
    p.vx = (Math.random() - 0.5) * 0.4 + wind * 0.9;
    p.vy = -0.12 - Math.random() * 0.16;
    p.vz = (Math.random() - 0.5) * 0.35;
    p.spin = (Math.random() - 0.5) * 2.4;
    p.tumble = (Math.random() - 0.5) * 1.6;
    p.life = 7 + Math.random() * 6;
    p.scale = 0.16 + Math.random() * 0.14;
    p.sway = 0.55 + Math.random() * 0.7;
  } else if (kind === "maple") {
    p.y = 2.8 + Math.random() * 3.8;
    p.vx = (Math.random() - 0.5) * 0.45 + wind * 1.1;
    p.vy = -0.2 - Math.random() * 0.22;
    p.vz = (Math.random() - 0.5) * 0.4;
    p.spin = (Math.random() - 0.5) * 3.2;
    p.tumble = (Math.random() - 0.5) * 2.2;
    p.life = 8 + Math.random() * 7;
    p.scale = 0.22 + Math.random() * 0.2;
    p.sway = 0.5 + Math.random() * 0.8;
  } else if (kind === "snow") {
    p.y = 3.5 + Math.random() * 4.5;
    p.vx = (Math.random() - 0.5) * 0.15 + wind * 0.35;
    p.vy = -0.06 - Math.random() * 0.08; // slow drift
    p.vz = (Math.random() - 0.5) * 0.15;
    p.spin = (Math.random() - 0.5) * 0.8;
    p.tumble = (Math.random() - 0.5) * 0.4;
    p.life = 12 + Math.random() * 10;
    p.scale = 0.1 + Math.random() * 0.16;
    p.sway = 0.7 + Math.random() * 0.9;
  } else if (kind === "rain") {
    p.y = 4 + Math.random() * 3;
    p.vx = -0.15 + wind * 0.3;
    p.vy = -2.8 - Math.random() * 1.4; // fast fall
    p.vz = 0.05;
    p.spin = 0;
    p.tumble = 0;
    p.life = 1.2 + Math.random() * 0.8;
    p.scale = 0.18 + Math.random() * 0.12;
    p.sway = 0.05;
    p.rot = -0.35;
  } else if (kind === "firefly") {
    p.y = 0.4 + Math.random() * 2.2;
    p.vx = (Math.random() - 0.5) * 0.25;
    p.vy = (Math.random() - 0.5) * 0.12;
    p.vz = (Math.random() - 0.5) * 0.25;
    p.spin = 0;
    p.tumble = 0;
    p.life = 5 + Math.random() * 5;
    p.scale = 0.08 + Math.random() * 0.08;
    p.sway = 0.3;
    p.glow = 0.7 + Math.random() * 0.3;
  } else {
    // sun motes — float slowly in light beams
    p.y = 1.2 + Math.random() * 3.5;
    p.vx = (Math.random() - 0.5) * 0.12 + wind * 0.2;
    p.vy = 0.02 + Math.random() * 0.06;
    p.vz = (Math.random() - 0.5) * 0.12;
    p.spin = (Math.random() - 0.5) * 0.5;
    p.tumble = 0;
    p.life = 6 + Math.random() * 5;
    p.scale = 0.06 + Math.random() * 0.1;
    p.sway = 0.4;
    p.glow = 0.5 + Math.random() * 0.4;
  }
}

function spawnRate(season: Season, dayPhase: DayPhase): number {
  // particles per second baseline
  if (season === "spring") return 2.4;
  if (season === "autumn") return 2.8;
  if (season === "winter") return 3.6;
  // summer
  if (dayPhase === "dusk" || dayPhase === "night") return 2.0;
  if (dayPhase === "dawn") return 1.6;
  return 1.4;
}

export function FallingPetals() {
  const wind = useGardenStore((s) => s.wind);
  const dayPhase = useGardenStore((s) => s.dayPhase);
  const season = useGardenStore((s) => s.season);
  const plants = useGardenStore((s) => s.plants);

  const sakuraTexs = useTexture(SAKURA_SRCS) as THREE.Texture[];
  const mapleTexs = useTexture(MAPLE_SRCS) as THREE.Texture[];
  const snowTexs = useTexture(SNOW_SRCS) as THREE.Texture[];
  const rainTexs = useTexture(RAIN_SRCS) as THREE.Texture[];
  const moteTexs = useTexture(MOTE_SRCS) as THREE.Texture[];
  const fireflyTexs = useTexture(FIREFLY_SRCS) as THREE.Texture[];

  useEffect(() => {
    for (const t of [
      ...sakuraTexs,
      ...mapleTexs,
      ...snowTexs,
      ...rainTexs,
      ...moteTexs,
      ...fireflyTexs,
    ]) {
      t.colorSpace = THREE.SRGBColorSpace;
    }
  }, [sakuraTexs, mapleTexs, snowTexs, rainTexs, moteTexs, fireflyTexs]);

  const particles = useMemo(() => {
    const arr: Particle[] = [];
    for (let i = 0; i < MAX; i++) {
      arr.push({
        alive: false,
        kind: "sakura",
        tex: 0,
        x: 0,
        y: -10,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        rot: 0,
        spin: 0,
        tumble: 0,
        age: 0,
        life: 1,
        scale: 0.2,
        sway: 0.5,
        phase: 0,
        glow: 0,
      });
    }
    return arr;
  }, []);

  const meshes = useRef<(THREE.Mesh | null)[]>([]);
  const mats = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const spawnAcc = useRef(0);
  const rainBurst = useRef(0);
  const prevSeason = useRef(season);

  // clear particles on season change for a clean handoff
  useEffect(() => {
    if (prevSeason.current !== season) {
      for (const p of particles) p.alive = false;
      spawnAcc.current = 0;
      prevSeason.current = season;
    }
  }, [season, particles]);

  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    const w = wind;

    // summer rain: occasional short bursts at day
    if (season === "summer" && (dayPhase === "noon" || dayPhase === "dawn")) {
      rainBurst.current -= d;
      if (rainBurst.current <= 0 && Math.random() < d * 0.08) {
        rainBurst.current = 2.5 + Math.random() * 2;
      }
    } else {
      rainBurst.current = 0;
    }

    let rate = spawnRate(season, dayPhase);
    if (rainBurst.current > 0) rate = 14; // dense shower

    spawnAcc.current += d * rate;
    while (spawnAcc.current >= 1) {
      spawnAcc.current -= 1;
      const count =
        season === "winter"
          ? Math.random() < 0.4
            ? 2
            : 1
          : Math.random() < 0.3
            ? 2
            : 1;
      for (let n = 0; n < count; n++) {
        const slot = particles.find((p) => !p.alive);
        if (!slot) break;
        let kind: ParticleKind =
          rainBurst.current > 0 ? "rain" : pickKind(season, dayPhase);
        // force season signature when not in rain burst
        if (rainBurst.current <= 0) {
          if (season === "spring") kind = "sakura";
          else if (season === "autumn") kind = "maple";
          else if (season === "winter") kind = "snow";
        }
        let near: { x: number; z: number } | undefined;
        if (plants.length > 0 && Math.random() < 0.55 && kind !== "rain") {
          const pl = plants[Math.floor(Math.random() * plants.length)]!;
          near = { x: pl.x, z: pl.z };
        }
        spawn(slot, kind, w, near);
      }
    }

    for (let i = 0; i < MAX; i++) {
      const p = particles[i]!;
      const mesh = meshes.current[i];
      const mat = mats.current[i];
      if (!mesh || !mat) continue;

      if (!p.alive) {
        mesh.visible = false;
        continue;
      }

      p.age += d;
      p.phase += d;

      if (p.kind === "firefly") {
        // wander + pulse
        p.x += (p.vx + Math.sin(p.phase * 1.7) * 0.15) * d;
        p.z += (p.vz + Math.cos(p.phase * 1.3) * 0.15) * d;
        p.y += (p.vy + Math.sin(p.phase * 2.1) * 0.08) * d;
        p.y = THREE.MathUtils.clamp(p.y, 0.25, 3.2);
        p.x = THREE.MathUtils.clamp(p.x, -BOUNDS, BOUNDS);
        p.z = THREE.MathUtils.clamp(p.z, -BOUNDS, BOUNDS);
        p.glow =
          0.35 +
          Math.sin(p.phase * 4.2) * 0.35 +
          Math.sin(p.phase * 1.1) * 0.15;
      } else if (p.kind === "mote") {
        p.x += (p.vx + Math.sin(p.phase * 0.9) * p.sway * 0.15) * d;
        p.z += (p.vz + Math.cos(p.phase * 0.7) * p.sway * 0.12) * d;
        p.y += p.vy * d;
        p.rot += p.spin * d;
        p.glow = 0.4 + Math.sin(p.phase * 2.5) * 0.25;
      } else if (p.kind === "rain") {
        p.x += p.vx * d;
        p.y += p.vy * d;
        p.z += p.vz * d;
      } else {
        // sakura / maple / snow — flutter fall
        const flutter = Math.sin(p.phase * 3.0 + p.sway) * p.sway;
        const drift =
          p.kind === "snow"
            ? flutter * 0.45 + w * 0.4
            : flutter * 0.35 + w * 0.9;
        p.x += (p.vx + drift) * d;
        p.z += (p.vz + Math.cos(p.phase * 2.2) * p.sway * 0.22) * d;
        p.y += p.vy * d;
        if (p.kind === "snow") {
          p.vy = Math.max(p.vy - d * 0.005, -0.18);
        } else {
          p.vy = Math.max(p.vy - d * 0.02, -0.55);
        }
        p.rot += p.spin * d;
        p.vx *= 1 - d * 0.06;
        p.vz *= 1 - d * 0.06;
      }

      const groundY = p.kind === "firefly" || p.kind === "mote" ? -1 : 0.05;
      let opacity = 1;

      if (p.kind === "rain") {
        opacity = Math.min(1, p.age * 4) * Math.min(1, (p.life - p.age) * 3);
        if (p.y < 0.05 || p.age >= p.life) {
          p.alive = false;
          mesh.visible = false;
          continue;
        }
      } else if (p.kind === "firefly" || p.kind === "mote") {
        const fadeIn = Math.min(1, p.age * 2);
        const fadeOut = Math.min(1, (p.life - p.age) * 1.4);
        opacity = fadeIn * fadeOut * (0.5 + p.glow * 0.5);
        if (p.age >= p.life) {
          p.alive = false;
          mesh.visible = false;
          continue;
        }
      } else if (p.y <= groundY) {
        p.y = groundY;
        p.vy = 0;
        p.vx *= 0.88;
        p.vz *= 0.88;
        const landAge = p.age - p.life * 0.5;
        opacity = Math.max(0, 1 - Math.max(0, landAge) * 0.7);
        if (opacity <= 0.02 || p.age > p.life) {
          p.alive = false;
          mesh.visible = false;
          continue;
        }
      } else {
        const fadeIn = Math.min(1, p.age * 2.2);
        const fadeOut = Math.min(1, (p.life - p.age) * 1.1);
        opacity = fadeIn * fadeOut;
        if (p.age >= p.life) {
          p.alive = false;
          mesh.visible = false;
          continue;
        }
      }

      // texture pack
      let pack: THREE.Texture[] = sakuraTexs;
      if (p.kind === "maple") pack = mapleTexs;
      else if (p.kind === "snow") pack = snowTexs;
      else if (p.kind === "rain") pack = rainTexs;
      else if (p.kind === "mote") pack = moteTexs;
      else if (p.kind === "firefly") pack = fireflyTexs;

      const tex = pack[p.tex % pack.length];
      if (mat.map !== tex) {
        mat.map = tex ?? null;
        mat.needsUpdate = true;
      }

      const additive =
        p.kind === "mote" || p.kind === "firefly" || p.kind === "snow";
      mat.blending = additive
        ? THREE.AdditiveBlending
        : THREE.NormalBlending;
      mat.opacity =
        opacity *
        (p.kind === "snow"
          ? 0.85
          : p.kind === "rain"
            ? 0.45
            : p.kind === "mote"
              ? 0.7
              : p.kind === "firefly"
                ? 0.9
                : 0.92);

      mesh.visible = true;
      mesh.position.set(p.x, p.y, p.z);

      if (p.kind === "rain") {
        mesh.rotation.set(-0.5, 0, -0.25);
        const s = p.scale;
        mesh.scale.set(s * 0.35, s * 1.8, s);
      } else if (p.kind === "firefly" || p.kind === "mote") {
        mesh.rotation.set(0, p.phase, 0);
        const pulse = 1 + p.glow * 0.35;
        const s = p.scale * pulse;
        mesh.scale.set(s, s, s);
      } else {
        mesh.rotation.set(
          Math.sin(p.phase * 1.6) * 0.7 + p.tumble * p.age * 0.12,
          p.rot,
          Math.cos(p.phase * 2.0) * 0.55,
        );
        const s =
          p.scale *
          (0.92 + Math.sin(p.phase * 3.5) * 0.08) *
          (p.kind === "maple" ? 1.15 : 1);
        mesh.scale.set(s, s * (p.kind === "sakura" ? 1.1 : 1.2), s);
      }
    }
  });

  return (
    <group>
      {Array.from({ length: MAX }, (_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            meshes.current[i] = el;
          }}
          visible={false}
          frustumCulled={false}
        >
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial
            ref={(el) => {
              mats.current[i] = el;
            }}
            transparent
            depthWrite={false}
            side={THREE.DoubleSide}
            toneMapped={false}
            opacity={0}
            fog
          />
        </mesh>
      ))}
    </group>
  );
}
