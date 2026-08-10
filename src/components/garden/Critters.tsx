"use client";

import {
  useMemo,
  useRef,
  useEffect,
  useCallback,
  type MutableRefObject,
} from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { Billboard, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { useGardenStore } from "@/lib/garden-store";
import { getPlant } from "@/lib/plant-catalog";

type CritterKind = "butterfly" | "bee" | "firefly";

/** 0 flying · 1 approaching flower · 2 perched */
type FlightMode = 0 | 1 | 2;

type Critter = {
  id: string;
  kind: CritterKind;
  variant: number;
  x: number;
  y: number;
  z: number;
  homeY: number;
  scale: number;
  phase: number;
  speed: number;
  flip: number;
  spook: number;
  hop: number;
  tx: number;
  tz: number;
  ty: number;
  glow: number;
  move: number;
  /** flight state */
  mode: FlightMode;
  /** seconds left perched / cooldown before next perch hunt */
  perchT: number;
  cooldown: number;
};

type FlowerSpot = { x: number; y: number; z: number };

const BOUNDS = 14;

function rand(a: number, b: number) {
  return a + Math.random() * (b - a);
}

function makeCritters(): Critter[] {
  const list: Critter[] = [];
  let n = 0;
  const push = (
    partial: Omit<
      Critter,
      | "id"
      | "spook"
      | "hop"
      | "tx"
      | "tz"
      | "ty"
      | "glow"
      | "flip"
      | "move"
      | "mode"
      | "perchT"
      | "cooldown"
    > & { flip?: number },
  ) => {
    n += 1;
    const x = partial.x;
    const z = partial.z;
    list.push({
      id: `c-${n}`,
      spook: 0,
      hop: 0,
      tx: x + rand(-3, 3),
      tz: z + rand(-3, 3),
      ty: partial.homeY,
      glow: rand(0.5, 1),
      flip: partial.flip ?? (Math.random() > 0.5 ? 1 : -1),
      move: 0,
      mode: 0,
      perchT: 0,
      // stagger first landings
      cooldown: rand(2, 8),
      ...partial,
    });
  };

  for (let i = 0; i < 8; i++) {
    const y = rand(0.6, 2.4);
    push({
      kind: "butterfly",
      variant: i % 2,
      x: rand(-12, 12),
      y,
      z: rand(-12, 12),
      homeY: y,
      scale: rand(0.35, 0.55),
      phase: rand(0, Math.PI * 2),
      speed: rand(0.9, 1.6),
    });
  }

  for (let i = 0; i < 10; i++) {
    const y = rand(0.5, 2.0);
    push({
      kind: "bee",
      variant: 0,
      x: rand(-10, 10),
      y,
      z: rand(-10, 10),
      homeY: y,
      scale: rand(0.22, 0.34),
      phase: rand(0, Math.PI * 2),
      speed: rand(1.4, 2.4),
    });
  }

  for (let i = 0; i < 28; i++) {
    const y = rand(0.4, 2.8);
    push({
      kind: "firefly",
      variant: 0,
      x: rand(-13, 13),
      y,
      z: rand(-13, 13),
      homeY: y,
      scale: rand(0.08, 0.14),
      phase: rand(0, Math.PI * 2),
      speed: rand(0.35, 0.7),
    });
  }

  return list;
}

const TOAST: Record<CritterKind, string[]> = {
  butterfly: ["蝴蝶翩翩起舞", "停在花上歇了歇", "翅膀闪了一下光"],
  bee: ["小蜜蜂嗡嗡飞开了", "停在花心采蜜", "绕着你转了一圈"],
  firefly: ["萤火虫亮了一下", "点点荧光跟着你", "夜色里多了一盏小灯"],
};

function pickToast(kind: CritterKind) {
  const arr = TOAST[kind];
  return arr[Math.floor(Math.random() * arr.length)]!;
}

function texAspect(tex: THREE.Texture, fallback: number) {
  const img = tex.image as { width?: number; height?: number } | undefined;
  if (img?.width && img?.height) return img.width / img.height;
  return fallback;
}

function pickFlowerSpot(
  from: Critter,
  flowers: FlowerSpot[],
): FlowerSpot | null {
  if (flowers.length === 0) return null;
  // prefer nearby flowers
  let best: FlowerSpot | null = null;
  let bestScore = Infinity;
  const samples = Math.min(flowers.length, 24);
  for (let i = 0; i < samples; i++) {
    const f =
      flowers[
        samples === flowers.length
          ? i
          : Math.floor(Math.random() * flowers.length)
      ]!;
    const d = Math.hypot(f.x - from.x, f.z - from.z);
    const score = d + Math.random() * 3;
    if (score < bestScore) {
      bestScore = score;
      best = f;
    }
  }
  return best;
}

function AnimatedCritter({
  critter,
  frames,
  aspects,
  visible,
  onPoke,
}: {
  critter: MutableRefObject<Critter>;
  frames: THREE.Texture[];
  aspects: number[];
  visible: boolean;
  onPoke: () => void;
}) {
  const group = useRef<THREE.Group>(null);
  const mesh = useRef<THREE.Mesh>(null);
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  const lastFrame = useRef(-1);

  useFrame(() => {
    const c = critter.current;
    if (!group.current || !mesh.current || !mat.current) return;
    group.current.visible = visible;
    if (!visible) return;

    const n = frames.length;
    let frame = 0;
    let bob = 0;
    let sx = 1;
    let sy = 1;
    let rot = 0;
    const perched = c.mode === 2;

    if (c.kind === "bee") {
      if (perched) {
        // gentle wing idle while nectaring
        const flap = Math.sin(c.phase * 8);
        frame = flap > 0.3 ? 0 : 1;
        bob = Math.sin(c.phase * 1.6) * 0.012;
        sx = 1 + Math.abs(flap) * 0.03;
        sy = 1 - Math.abs(flap) * 0.02;
        rot = Math.sin(c.phase * 0.9) * 0.04;
      } else {
        const flap = Math.sin(c.phase * 28);
        frame = flap > 0 ? 0 : 1;
        bob = Math.sin(c.phase * 4.5) * 0.04;
        sx = 1 + Math.abs(flap) * 0.08;
        sy = 1 - Math.abs(flap) * 0.05;
        rot = Math.sin(c.phase * 3) * 0.12;
      }
    } else if (c.kind === "butterfly") {
      if (perched) {
        // mostly open wings, rare soft fold — the calm moment
        const rest = Math.sin(c.phase * 1.1);
        frame = rest > 0.75 ? 1 : 0;
        bob = Math.sin(c.phase * 0.9) * 0.008;
        sx = frame === 0 ? 1.05 : 0.92;
        sy = 1 + Math.sin(c.phase * 0.7) * 0.02;
        rot = Math.sin(c.phase * 0.5) * 0.03;
      } else {
        const flap = Math.sin(c.phase * 14);
        frame = flap > 0.1 ? 0 : 1;
        bob = Math.sin(c.phase * 5) * 0.05;
        sx = 0.88 + (flap > 0 ? 0.2 : 0);
        sy = 1 + Math.abs(flap) * 0.06;
        rot = Math.sin(c.phase * 3.5) * 0.1;
      }
    }

    frame = THREE.MathUtils.clamp(frame, 0, n - 1);
    if (frame !== lastFrame.current) {
      lastFrame.current = frame;
      mat.current.map = frames[frame]!;
      mat.current.needsUpdate = true;
    }

    const aspect = aspects[frame] ?? aspects[0] ?? 1;
    const s = c.scale * (1 + c.spook * 0.1);

    group.current.position.set(c.x, c.y + bob + s * 0.42, c.z);
    mesh.current.scale.set(c.flip * s * aspect * sx, s * sy, 1);
    mesh.current.rotation.z = rot * c.flip;
  });

  const handle = useCallback(
    (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      onPoke();
    },
    [onPoke],
  );

  return (
    <Billboard follow>
      <group ref={group}>
        <mesh ref={mesh} onPointerDown={handle} onClick={handle}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial
            ref={mat}
            map={frames[0]}
            transparent
            alphaTest={0.1}
            depthWrite={false}
            side={THREE.DoubleSide}
            toneMapped={false}
            fog
          />
        </mesh>
      </group>
    </Billboard>
  );
}

function FireflyOrb({
  critter,
  visible,
  onPoke,
}: {
  critter: MutableRefObject<Critter>;
  visible: boolean;
  onPoke: () => void;
}) {
  const group = useRef<THREE.Group>(null);
  const core = useRef<THREE.MeshBasicMaterial>(null);
  const glow = useRef<THREE.MeshBasicMaterial>(null);
  const trail = useRef<THREE.MeshBasicMaterial>(null);

  useFrame(({ clock }) => {
    const c = critter.current;
    if (!group.current) return;
    group.current.visible = visible;
    if (!visible) return;
    group.current.position.set(c.x, c.y, c.z);
    const pulse =
      0.35 +
      Math.sin(clock.elapsedTime * 3.2 + c.phase) * 0.35 +
      c.spook * 0.4;
    const g = Math.max(0, Math.min(1, pulse * c.glow));
    if (core.current) core.current.opacity = 0.55 + g * 0.45;
    if (glow.current) glow.current.opacity = 0.15 + g * 0.45;
    if (trail.current) trail.current.opacity = 0.08 + g * 0.2;
    const s = c.scale * (1.2 + g * 0.8 + c.spook * 0.5);
    group.current.scale.setScalar(s);
    group.current.rotation.z = Math.sin(c.phase * 1.2) * 0.2;
  });

  const handle = useCallback(
    (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      onPoke();
    },
    [onPoke],
  );

  return (
    <group ref={group}>
      <mesh scale={[1.6, 0.55, 1]} position={[0, 0, -0.2]}>
        <sphereGeometry args={[1, 10, 10]} />
        <meshBasicMaterial
          ref={trail}
          color="#a8ff70"
          transparent
          opacity={0.12}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh onPointerDown={handle} onClick={handle}>
        <sphereGeometry args={[1, 12, 12]} />
        <meshBasicMaterial
          ref={glow}
          color="#b8ff6a"
          transparent
          opacity={0.25}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh scale={0.35} onPointerDown={handle} onClick={handle}>
        <sphereGeometry args={[1, 10, 10]} />
        <meshBasicMaterial
          ref={core}
          color="#e8ff9a"
          transparent
          opacity={0.9}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

function retarget(c: Critter) {
  c.tx = THREE.MathUtils.clamp(c.x + rand(-5, 5), -BOUNDS, BOUNDS);
  c.tz = THREE.MathUtils.clamp(c.z + rand(-5, 5), -BOUNDS, BOUNDS);
  c.ty = THREE.MathUtils.clamp(c.homeY + rand(-0.8, 1.2), 0.3, 4.5);
}

function takeOff(c: Critter) {
  c.mode = 0;
  c.perchT = 0;
  c.cooldown = c.kind === "bee" ? rand(3, 9) : rand(4, 12);
  c.ty = c.y + rand(0.5, 1.4);
  c.homeY = THREE.MathUtils.clamp(c.ty, 0.6, 3.2);
  retarget(c);
}

export function Critters() {
  const nightMode = useGardenStore((s) => s.nightMode);
  const photoMode = useGardenStore((s) => s.photoMode);
  const plants = useGardenStore((s) => s.plants);

  const setToast = useCallback((msg: string) => {
    useGardenStore.setState({ lastToast: msg });
  }, []);

  const bfOrangeOpen = useTexture("/critters/butterfly_orange.png");
  const bfOrangeSide = useTexture("/critters/butterfly_orange_side.png");
  const bfBlueOpen = useTexture("/critters/butterfly_blue.png");
  const bfBlueSide = useTexture("/critters/butterfly_blue_side.png");
  const beeA = useTexture("/critters/bee.png");
  const beeB = useTexture("/critters/bee_flap.png");

  useEffect(() => {
    for (const t of [
      bfOrangeOpen,
      bfOrangeSide,
      bfBlueOpen,
      bfBlueSide,
      beeA,
      beeB,
    ]) {
      t.colorSpace = THREE.SRGBColorSpace;
    }
  }, [
    bfOrangeOpen,
    bfOrangeSide,
    bfBlueOpen,
    bfBlueSide,
    beeA,
    beeB,
  ]);

  // Build landing spots from placed flowers (updated when plants change)
  const flowerSpots = useMemo(() => {
    const spots: FlowerSpot[] = [];
    for (const p of plants) {
      const def = getPlant(p.plantId);
      if (!def || def.category !== "flower") continue;
      // perch near upper third of the flower billboard
      const y = p.y + p.scale * 0.55;
      spots.push({ x: p.x, y, z: p.z });
    }
    return spots;
  }, [plants]);

  const flowerRef = useRef(flowerSpots);
  flowerRef.current = flowerSpots;

  const critters = useMemo(() => makeCritters(), []);
  const refs = useMemo(
    () => critters.map((c) => ({ current: c })),
    [critters],
  );

  // occasional quiet toast when something lands
  const lastLandToast = useRef(0);

  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    const flowers = flowerRef.current;
    const now = performance.now();

    for (const ref of refs) {
      const c = ref.current;

      if (c.spook > 0) c.spook = Math.max(0, c.spook - d * 1.2);
      if (c.hop > 0) c.hop = Math.max(0, c.hop - d * 2.4);
      c.phase += d;
      c.move = Math.max(0, c.move - d * 1.5);

      // —— fireflies: free float only ——
      if (c.kind === "firefly") {
        const spd = c.speed * (1 + c.spook * 2.2);
        c.x += Math.sin(c.phase * 0.9 + c.phase) * spd * d * 0.8;
        c.z += Math.cos(c.phase * 0.7) * spd * d * 0.8;
        c.y += Math.sin(c.phase * 1.4) * d * 0.25;
        c.move = 0.6;
        c.x = THREE.MathUtils.clamp(c.x, -BOUNDS, BOUNDS);
        c.z = THREE.MathUtils.clamp(c.z, -BOUNDS, BOUNDS);
        c.y = THREE.MathUtils.clamp(c.y, 0.25, 3.2);
        continue;
      }

      // spook interrupts perch / approach
      if (c.spook > 0.3 && c.mode !== 0) {
        takeOff(c);
      }

      // —— perched: rest on flower ——
      if (c.mode === 2) {
        c.perchT -= d;
        c.move = 0;
        // tiny settle sway
        c.x += Math.sin(c.phase * 0.7) * d * 0.01;
        c.z += Math.cos(c.phase * 0.55) * d * 0.01;
        if (c.perchT <= 0) {
          takeOff(c);
        }
        continue;
      }

      // —— decide to seek a flower ——
      if (c.mode === 0) {
        c.cooldown -= d;
        if (c.cooldown <= 0 && flowers.length > 0 && c.spook <= 0) {
          const spot = pickFlowerSpot(c, flowers);
          if (spot) {
            c.mode = 1;
            // slight offset so multiple critters don't stack perfectly
            c.tx = spot.x + rand(-0.12, 0.12);
            c.tz = spot.z + rand(-0.12, 0.12);
            c.ty = spot.y + (c.kind === "bee" ? rand(0.02, 0.12) : rand(0.05, 0.18));
            c.perchT = 0;
          } else {
            c.cooldown = rand(2, 5);
          }
        }
      }

      const boost = 1 + c.spook * 2.2;
      const spd = c.speed * boost;

      let dx = c.tx - c.x;
      let dz = c.tz - c.z;
      let dy = c.ty - c.y;
      const dist = Math.hypot(dx, dz);
      const dist3 = Math.hypot(dx, dy, dz);

      // free roam retarget
      if (c.mode === 0 && dist < 0.35 && Math.abs(dy) < 0.25) {
        retarget(c);
        dx = c.tx - c.x;
        dz = c.tz - c.z;
        dy = c.ty - c.y;
      }

      // arrive at flower → perch
      if (c.mode === 1 && dist3 < 0.28) {
        c.mode = 2;
        c.x = c.tx;
        c.y = c.ty;
        c.z = c.tz;
        // butterflies rest longer — more healing
        c.perchT =
          c.kind === "butterfly" ? rand(3.5, 8.5) : rand(2.2, 5.5);
        c.move = 0;
        if (now - lastLandToast.current > 9000 && Math.random() < 0.35) {
          lastLandToast.current = now;
          useGardenStore.setState({
            lastToast:
              c.kind === "butterfly" ? "蝴蝶停在了花上" : "小蜜蜂在采蜜",
          });
        }
        continue;
      }

      if (c.kind === "butterfly") {
        const step =
          spd * d * (c.spook > 0 ? 1.6 : c.mode === 1 ? 0.85 : 1);
        if (dist > 0.01) {
          c.x += (dx / dist) * step * 0.85;
          c.z += (dz / dist) * step * 0.85;
          c.flip = dx >= 0 ? 1 : -1;
          c.move = c.mode === 1 ? 0.6 : 1;
        }
        c.y += dy * d * (c.mode === 1 ? 1.1 : 0.7);
        if (c.mode === 0) {
          c.y += Math.sin(c.phase * 5) * 0.012;
        }
      } else if (c.kind === "bee") {
        const step = spd * d * (c.mode === 1 ? 0.7 : 1);
        if (c.mode === 1) {
          // approach more directly when landing
          if (dist > 0.01) {
            c.x += (dx / dist) * step * 0.9;
            c.z += (dz / dist) * step * 0.9;
            c.flip = dx >= 0 ? 1 : -1;
          }
          c.y += dy * d * 1.2;
          c.move = 0.7;
        } else {
          c.x +=
            Math.cos(c.phase * 2.3) * 0.01 * spd +
            (dx / (dist || 1)) * step * 0.5;
          c.z +=
            Math.sin(c.phase * 1.7) * 0.01 * spd +
            (dz / (dist || 1)) * step * 0.5;
          c.y += Math.sin(c.phase * 4.5) * 0.014 + dy * d * 0.5;
          c.flip = Math.cos(c.phase * 2.3) >= 0 ? 1 : -1;
          c.move = 1;
        }
        c.x = THREE.MathUtils.clamp(c.x, -BOUNDS, BOUNDS);
        c.z = THREE.MathUtils.clamp(c.z, -BOUNDS, BOUNDS);
        c.y = THREE.MathUtils.clamp(c.y, 0.3, 3.5);
      }
    }
  });

  const poke = useCallback(
    (index: number) => {
      if (photoMode) return;
      const c = refs[index]!.current;
      if (c.kind === "bee" && nightMode) return;
      if (c.kind === "firefly" && !nightMode) return;

      c.spook = 1;
      c.move = 1;
      if (c.kind === "butterfly" || c.kind === "bee") {
        takeOff(c);
        c.ty = c.y + rand(0.5, 1.4);
        const a = Math.random() * Math.PI * 2;
        c.tx = THREE.MathUtils.clamp(c.x + Math.cos(a) * 3.5, -BOUNDS, BOUNDS);
        c.tz = THREE.MathUtils.clamp(c.z + Math.sin(a) * 3.5, -BOUNDS, BOUNDS);
      } else if (c.kind === "firefly") {
        c.glow = 1.5;
        c.ty = c.y + 0.6;
      }
      setToast(pickToast(c.kind));
    },
    [refs, nightMode, photoMode, setToast],
  );

  const packs = useMemo(
    () => ({
      bee: {
        frames: [beeA, beeB],
        aspects: [texAspect(beeA, 1.15), texAspect(beeB, 1.15)],
      },
      bfO: {
        frames: [bfOrangeOpen, bfOrangeSide],
        aspects: [
          texAspect(bfOrangeOpen, 1.15),
          texAspect(bfOrangeSide, 0.75),
        ],
      },
      bfB: {
        frames: [bfBlueOpen, bfBlueSide],
        aspects: [texAspect(bfBlueOpen, 1.15), texAspect(bfBlueSide, 0.7)],
      },
    }),
    [
      beeA,
      beeB,
      bfOrangeOpen,
      bfOrangeSide,
      bfBlueOpen,
      bfBlueSide,
    ],
  );

  return (
    <group>
      {refs.map((ref, i) => {
        const c = ref.current;
        if (c.kind === "firefly") {
          return (
            <FireflyOrb
              key={c.id}
              critter={ref}
              visible={nightMode}
              onPoke={() => poke(i)}
            />
          );
        }

        const visible = c.kind === "bee" ? !nightMode : true;
        let frames = packs.bee.frames;
        let aspects = packs.bee.aspects;

        if (c.kind === "bee") {
          frames = packs.bee.frames;
          aspects = packs.bee.aspects;
        } else if (c.kind === "butterfly") {
          const pack = c.variant === 0 ? packs.bfO : packs.bfB;
          frames = pack.frames;
          aspects = pack.aspects;
        }

        return (
          <AnimatedCritter
            key={c.id}
            critter={ref}
            frames={frames}
            aspects={aspects}
            visible={visible}
            onPoke={() => poke(i)}
          />
        );
      })}
    </group>
  );
}
