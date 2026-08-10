"use client";

import { useMemo, useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { useGardenStore } from "@/lib/garden-store";
import { DAY_LOOK } from "@/lib/day-cycle";

/** Winding garden path control points (x, z) */
export const PATH_POINTS: [number, number][] = [
  [-10.5, 9.5],
  [-7.2, 6.8],
  [-4.0, 3.2],
  [-1.5, 0.5],
  [1.2, -1.8],
  [3.8, -4.5],
  [5.5, -7.2],
  [7.0, -10.0],
];

/** Open clearing — camera-friendly photo spot */
export const POND_CENTER = { x: 7.2, z: 6.5 };
export const POND_RADIUS = 3.4;
export const PATH_HALF_WIDTH = 1.25;

export function distToPath(x: number, z: number): number {
  let minD = Infinity;
  for (let i = 0; i < PATH_POINTS.length - 1; i++) {
    const [ax, az] = PATH_POINTS[i]!;
    const [bx, bz] = PATH_POINTS[i + 1]!;
    const abx = bx - ax;
    const abz = bz - az;
    const len2 = abx * abx + abz * abz || 1;
    let t = ((x - ax) * abx + (z - az) * abz) / len2;
    t = Math.max(0, Math.min(1, t));
    const px = ax + abx * t;
    const pz = az + abz * t;
    const d = Math.hypot(x - px, z - pz);
    if (d < minD) minD = d;
  }
  return minD;
}

export function isOnHardscape(x: number, z: number): boolean {
  if (distToPath(x, z) < PATH_HALF_WIDTH + 0.2) return true;
  if (Math.hypot(x - POND_CENTER.x, z - POND_CENTER.z) < POND_RADIUS + 0.45)
    return true;
  return false;
}

function dayTint(dayPhase: string): number {
  if (dayPhase === "night") return 0.42;
  if (dayPhase === "dusk") return 0.88;
  if (dayPhase === "dawn") return 0.9;
  return 1;
}

/** Flat watercolor decal on the ground */
function GroundDecal({
  map,
  position,
  rotationY = 0,
  width,
  height,
  opacity = 1,
  y = 0.02,
  color = "#ffffff",
}: {
  map: THREE.Texture;
  position: [number, number];
  rotationY?: number;
  width: number;
  height: number;
  opacity?: number;
  y?: number;
  color?: string;
}) {
  return (
    <mesh
      rotation={[-Math.PI / 2, 0, rotationY]}
      position={[position[0], y, position[1]]}
      receiveShadow
    >
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial
        map={map}
        color={color}
        transparent
        opacity={opacity}
        depthWrite={false}
        side={THREE.DoubleSide}
        toneMapped={false}
        alphaTest={0.04}
        fog
      />
    </mesh>
  );
}

function WindingPath() {
  const dayPhase = useGardenStore((s) => s.dayPhase);
  const showGround = useGardenStore((s) => s.showGround);
  const strip = useTexture("/features/path_strip.png");
  const curve = useTexture("/features/path_curve.png");

  useEffect(() => {
    for (const t of [strip, curve]) {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
    }
  }, [strip, curve]);

  const segments = useMemo(() => {
    const c = new THREE.CatmullRomCurve3(
      PATH_POINTS.map(([x, z]) => new THREE.Vector3(x, 0, z)),
      false,
      "catmullrom",
      0.5,
    );
    const pts = c.getSpacedPoints(22);
    const segs: {
      pos: [number, number];
      rot: number;
      len: number;
      width: number;
      useCurve: boolean;
    }[] = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i]!;
      const b = pts[i + 1]!;
      const mx = (a.x + b.x) / 2;
      const mz = (a.z + b.z) / 2;
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const len = Math.hypot(dx, dz);
      segs.push({
        pos: [mx, mz],
        rot: Math.atan2(dx, dz),
        len: len * 1.55,
        width: 2.8 + Math.sin(i * 0.55) * 0.3,
        useCurve: i % 5 === 2,
      });
    }
    return segs;
  }, []);

  if (!showGround) return null;

  const dim = dayTint(dayPhase);
  const tint =
    dayPhase === "night"
      ? new THREE.Color("#5a5548")
      : dayPhase === "dusk"
        ? new THREE.Color("#d0b090")
        : dayPhase === "dawn"
          ? new THREE.Color("#c8b8a8")
          : new THREE.Color("#ffffff");
  tint.multiplyScalar(dim);

  return (
    <group>
      {segments.map((s, i) => (
        <GroundDecal
          key={i}
          map={s.useCurve ? curve : strip}
          position={s.pos}
          rotationY={s.rot + (s.useCurve ? 0.15 : 0)}
          width={s.width}
          height={s.len}
          y={0.018 + (i % 3) * 0.001}
          color={`#${tint.getHexString()}`}
          opacity={dayPhase === "night" ? 0.75 : 0.95}
        />
      ))}
    </group>
  );
}

function GardenStones() {
  const dayPhase = useGardenStore((s) => s.dayPhase);
  const showGround = useGardenStore((s) => s.showGround);
  const round = useTexture("/features/stone_round.png");
  const flat = useTexture("/features/stone_flat.png");
  const cluster = useTexture("/features/stone_cluster.png");

  useEffect(() => {
    for (const t of [round, flat, cluster]) {
      t.colorSpace = THREE.SRGBColorSpace;
    }
  }, [round, flat, cluster]);

  const stones = useMemo(() => {
    const list: {
      pos: [number, number];
      kind: "round" | "flat" | "cluster";
      scale: number;
      rot: number;
    }[] = [];
    const rnd = (s: number) => {
      let x = s;
      return () => {
        x = (x * 16807) % 2147483647;
        return (x - 1) / 2147483646;
      };
    };
    const r = rnd(91);

    // path edges — soft singles only
    for (let i = 0; i < PATH_POINTS.length - 1; i++) {
      if (r() > 0.55) continue;
      const [ax, az] = PATH_POINTS[i]!;
      const [bx, bz] = PATH_POINTS[i + 1]!;
      const t = 0.25 + r() * 0.5;
      const mx = ax + (bx - ax) * t;
      const mz = az + (bz - az) * t;
      const dx = bx - ax;
      const dz = bz - az;
      const len = Math.hypot(dx, dz) || 1;
      const nx = -dz / len;
      const nz = dx / len;
      const side = r() > 0.5 ? 1 : -1;
      const dist = 1.25 + r() * 0.5;
      list.push({
        pos: [mx + nx * side * dist, mz + nz * side * dist],
        kind: r() > 0.5 ? "round" : "flat",
        scale: 0.7 + r() * 0.45,
        rot: r() * Math.PI * 2,
      });
    }

    // pond ring — framing the photo anchor
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + r() * 0.2;
      const rad = POND_RADIUS * 0.95 + r() * 0.5;
      list.push({
        pos: [
          POND_CENTER.x + Math.cos(a) * rad,
          POND_CENTER.z + Math.sin(a) * rad,
        ],
        kind: r() > 0.6 ? "flat" : "round",
        scale: 0.65 + r() * 0.5,
        rot: r() * Math.PI * 2,
      });
    }

    // a few soft clusters off to the side
    const clusters: [number, number][] = [
      [-6.5, -2],
      [2.2, 8.0],
      [-3.2, 8.5],
    ];
    for (const [cx, cz] of clusters) {
      list.push({
        pos: [cx, cz],
        kind: "cluster",
        scale: 1.5 + r() * 0.35,
        rot: r() * Math.PI * 2,
      });
      for (let k = 0; k < 2; k++) {
        list.push({
          pos: [cx + (r() - 0.5) * 1.5, cz + (r() - 0.5) * 1.5],
          kind: r() > 0.5 ? "round" : "flat",
          scale: 0.55 + r() * 0.35,
          rot: r() * Math.PI * 2,
        });
      }
    }
    return list;
  }, []);

  if (!showGround) return null;

  const dim = dayTint(dayPhase);
  const color = new THREE.Color(
    dayPhase === "dusk"
      ? "#e8c8a8"
      : dayPhase === "dawn"
        ? "#d0d0d8"
        : "#ffffff",
  ).multiplyScalar(dim);

  return (
    <group>
      {stones.map((s, i) => {
        const map =
          s.kind === "cluster" ? cluster : s.kind === "flat" ? flat : round;
        const aspect =
          s.kind === "cluster" ? 1.3 : s.kind === "flat" ? 1.25 : 1.05;
        const w = s.scale * aspect;
        const h = s.scale * (s.kind === "cluster" ? 1.0 : 0.92);
        return (
          <GroundDecal
            key={i}
            map={map}
            position={s.pos}
            rotationY={s.rot}
            width={w}
            height={h}
            y={0.03 + (i % 5) * 0.0012}
            color={`#${color.getHexString()}`}
            opacity={dayPhase === "night" ? 0.72 : 0.97}
          />
        );
      })}
    </group>
  );
}

const pondVert = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

/** Watercolor pond with soft sky wash + gentle concentric ripples */
const pondFrag = /* glsl */ `
uniform sampler2D map;
uniform sampler2D rippleMap;
uniform vec3 skyColor;
uniform vec3 tint;
uniform float time;
uniform float skyMix;
uniform float rippleAmt;
uniform float opacity;
varying vec2 vUv;

void main() {
  vec2 uv = vUv;
  // slow undulation — fake breeze on the surface
  vec2 wobble = vec2(
    sin(uv.y * 14.0 + time * 0.9) * 0.006,
    cos(uv.x * 12.0 + time * 0.7) * 0.005
  );
  vec4 tex = texture2D(map, uv + wobble);
  if (tex.a < 0.04) discard;

  // radial coords from center for reflection & ripples
  vec2 p = uv * 2.0 - 1.0;
  float r = length(p);

  // soft sky reflection (brighter toward center/top of pond)
  float skyMask = (1.0 - smoothstep(0.05, 0.85, r)) * (0.55 + 0.45 * (1.0 - uv.y));
  vec3 col = tex.rgb * tint;
  col = mix(col, skyColor, skyMask * skyMix);

  // traveling ripple rings
  float phase = r * 10.0 - time * 1.4;
  float ring = 0.5 + 0.5 * sin(phase);
  ring *= smoothstep(0.95, 0.15, r);
  // sample ripple texture with scroll
  vec2 ruv = uv + wobble * 2.0 + vec2(time * 0.02, -time * 0.015);
  float rippleTex = texture2D(rippleMap, ruv).a;
  float ripple = ring * 0.35 + rippleTex * 0.45;
  col += skyColor * ripple * rippleAmt * 0.55;
  col += vec3(0.9, 0.95, 1.0) * ripple * rippleAmt * 0.25;

  float a = tex.a * opacity;
  gl_FragColor = vec4(col, a);
}
`;

function GardenPond() {
  const dayPhase = useGardenStore((s) => s.dayPhase);
  const showGround = useGardenStore((s) => s.showGround);
  const pond = useTexture("/features/pond_lilies.png");
  const shimmer = useTexture("/features/pond_shimmer.png");
  const ripple = useTexture("/features/pond_ripple.png");
  const mat = useRef<THREE.ShaderMaterial>(null);
  const highlight = useRef<THREE.MeshBasicMaterial>(null);

  useEffect(() => {
    pond.colorSpace = THREE.SRGBColorSpace;
    shimmer.colorSpace = THREE.SRGBColorSpace;
    ripple.colorSpace = THREE.SRGBColorSpace;
    ripple.wrapS = ripple.wrapT = THREE.RepeatWrapping;
  }, [pond, shimmer, ripple]);

  const uniforms = useMemo(
    () => ({
      map: { value: pond },
      rippleMap: { value: ripple },
      skyColor: { value: new THREE.Color("#dce8ff") },
      tint: { value: new THREE.Color("#ffffff") },
      time: { value: 0 },
      skyMix: { value: 0.35 },
      rippleAmt: { value: 0.55 },
      opacity: { value: 0.96 },
    }),
    [pond, ripple],
  );

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const look = DAY_LOOK[dayPhase];
    if (mat.current) {
      mat.current.uniforms.time.value = t;
      mat.current.uniforms.map.value = pond;
      mat.current.uniforms.rippleMap.value = ripple;
      // sky reflection color follows phase
      if (dayPhase === "night") {
        mat.current.uniforms.skyColor.value.set("#1a2848");
        mat.current.uniforms.skyMix.value = 0.28;
        mat.current.uniforms.rippleAmt.value = 0.25;
        mat.current.uniforms.opacity.value = 0.78;
        mat.current.uniforms.tint.value.set("#6a88a0");
      } else if (dayPhase === "dusk") {
        mat.current.uniforms.skyColor.value.set(look.sun.skyWash || "#ffb080");
        mat.current.uniforms.skyMix.value = 0.42;
        mat.current.uniforms.rippleAmt.value = 0.5;
        mat.current.uniforms.opacity.value = 0.94;
        mat.current.uniforms.tint.value.set("#e8c8a8");
      } else if (dayPhase === "dawn") {
        mat.current.uniforms.skyColor.value.set("#b8d0e8");
        mat.current.uniforms.skyMix.value = 0.4;
        mat.current.uniforms.rippleAmt.value = 0.45;
        mat.current.uniforms.opacity.value = 0.94;
        mat.current.uniforms.tint.value.set("#c8d8e0");
      } else {
        mat.current.uniforms.skyColor.value.set("#e8f0ff");
        mat.current.uniforms.skyMix.value = 0.38;
        mat.current.uniforms.rippleAmt.value = 0.55;
        mat.current.uniforms.opacity.value = 0.97;
        mat.current.uniforms.tint.value.set("#ffffff");
      }
    }
    if (highlight.current) {
      highlight.current.opacity =
        (dayPhase === "night" ? 0.12 : 0.22) +
        Math.sin(t * 0.65) * 0.05 +
        Math.sin(t * 1.3) * 0.03;
    }
  });

  if (!showGround) return null;

  const size = POND_RADIUS * 2.4;

  return (
    <group position={[POND_CENTER.x, 0, POND_CENTER.z]}>
      {/* soft bank shadow under pond */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.014, 0]}>
        <circleGeometry args={[POND_RADIUS * 1.08, 48]} />
        <meshBasicMaterial
          color="#3a4434"
          transparent
          opacity={0.18}
          depthWrite={false}
        />
      </mesh>

      {/* main watercolor pond — sky reflection + ripples */}
      <mesh rotation={[-Math.PI / 2, 0, 0.15]} position={[0, 0.024, 0]}>
        <planeGeometry args={[size, size * 0.84]} />
        <shaderMaterial
          ref={mat}
          vertexShader={pondVert}
          fragmentShader={pondFrag}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>

      {/* secondary highlight sheen drifting across */}
      <mesh rotation={[-Math.PI / 2, 0, -0.2]} position={[0.15, 0.032, -0.1]}>
        <planeGeometry args={[size * 0.72, size * 0.55]} />
        <meshBasicMaterial
          ref={highlight}
          map={shimmer}
          color={
            dayPhase === "dusk"
              ? "#ffd0a0"
              : dayPhase === "night"
                ? "#90b0e0"
                : "#f0f6ff"
          }
          transparent
          opacity={0.2}
          depthWrite={false}
          side={THREE.DoubleSide}
          toneMapped={false}
          blending={THREE.AdditiveBlending}
          alphaTest={0.02}
        />
      </mesh>
    </group>
  );
}

export function GardenFeatures() {
  return (
    <group>
      <WindingPath />
      <GardenPond />
      <GardenStones />
    </group>
  );
}
