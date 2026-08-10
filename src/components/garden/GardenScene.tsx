"use client";

import {
  useMemo,
  useRef,
  useState,
  useEffect,
  useCallback,
  Suspense,
} from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { OrbitControls, Billboard, useTexture, Grid } from "@react-three/drei";
import * as THREE from "three";
import {
  useGardenStore,
  aspectRatioValue,
  type PlacedPlant,
} from "@/lib/garden-store";
import { DAY_LOOK } from "@/lib/day-cycle";
import {
  SEASON_GRADE,
  SEASON_GROUND_SRC,
  SEASON_GRASS_SRC,
  SEASON_FERN_SRC,
  resolvePlantSrc,
  isFlowerAwake,
} from "@/lib/season";
import { PLANT_CATALOG, getPlant, type PlantDef } from "@/lib/plant-catalog";
import { Critters } from "./Critters";
import { FallingPetals } from "./FallingPetals";
import { GardenFeatures, isOnHardscape } from "./GardenFeatures";

const GROUND_SIZE = 48;
const CLICK_THRESHOLD_PX = 10;

function GroundPlane({ onPlace }: { onPlace: (x: number, z: number) => void }) {
  const showGround = useGardenStore((s) => s.showGround);
  const showGrid = useGardenStore((s) => s.showGrid);
  const placeMode = useGardenStore((s) => s.placeMode);
  const dayPhase = useGardenStore((s) => s.dayPhase);
  const season = useGardenStore((s) => s.season);
  const look = DAY_LOOK[dayPhase];
  const groundColor = useMemo(() => {
    const c = new THREE.Color(look.groundTint);
    const m = SEASON_GRADE[season].groundMul;
    c.r *= m[0];
    c.g *= m[1];
    c.b *= m[2];
    return c;
  }, [look.groundTint, season]);
  const groundSpring = useTexture(SEASON_GROUND_SRC.spring);
  const groundSummer = useTexture(SEASON_GROUND_SRC.summer);
  const groundAutumn = useTexture(SEASON_GROUND_SRC.autumn);
  const groundWinter = useTexture(SEASON_GROUND_SRC.winter);
  const texture =
    season === "spring"
      ? groundSpring
      : season === "summer"
        ? groundSummer
        : season === "winter"
          ? groundWinter
          : groundAutumn;
  const pointer = useRef<{
    x: number;
    y: number;
    point: THREE.Vector3;
    active: boolean;
  } | null>(null);

  useEffect(() => {
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(4, 4);
    texture.colorSpace = THREE.SRGBColorSpace;
  }, [texture]);

  const onPointerDown = useCallback(
    (e: ThreeEvent<PointerEvent>) => {
      if (!placeMode) return;
      if ("button" in e && e.button !== 0) return;
      pointer.current = {
        x: e.clientX,
        y: e.clientY,
        point: e.point.clone(),
        active: true,
      };
    },
    [placeMode],
  );

  const onPointerUp = useCallback(
    (e: ThreeEvent<PointerEvent>) => {
      if (!placeMode || !pointer.current?.active) return;
      const dx = e.clientX - pointer.current.x;
      const dy = e.clientY - pointer.current.y;
      const dist = Math.hypot(dx, dy);
      pointer.current.active = false;
      if (dist <= CLICK_THRESHOLD_PX) {
        e.stopPropagation();
        onPlace(pointer.current.point.x, pointer.current.point.z);
      }
    },
    [onPlace, placeMode],
  );

  return (
    <group>
      {showGround ? (
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, -0.01, 0]}
          receiveShadow
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
        >
          <planeGeometry args={[GROUND_SIZE, GROUND_SIZE]} />
          <meshStandardMaterial
            map={texture}
            color={groundColor}
            roughness={0.95}
            metalness={0}
            fog
          />
        </mesh>
      ) : (
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, -0.01, 0]}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
        >
          <planeGeometry args={[GROUND_SIZE, GROUND_SIZE]} />
          <meshBasicMaterial transparent opacity={0} />
        </mesh>
      )}
      {showGrid && (
        <Grid
          args={[GROUND_SIZE, GROUND_SIZE]}
          cellSize={1}
          cellThickness={0.22}
          cellColor={
            dayPhase === "night"
              ? "#243038"
              : dayPhase === "dusk"
                ? "#d0bca0"
                : "#d0cbbf"
          }
          sectionSize={5}
          sectionThickness={0.35}
          sectionColor={
            dayPhase === "night"
              ? "#2c3840"
              : dayPhase === "dusk"
                ? "#c4ae92"
                : "#c2bcb0"
          }
          fadeDistance={26}
          fadeStrength={2.8}
          infiniteGrid={false}
          position={[0, 0.004, 0]}
        />
      )}
    </group>
  );
}


/** Permanent low grass carpet so the plot never looks bare */
function GroundVegetation() {
  const showGround = useGardenStore((s) => s.showGround);
  const dayPhase = useGardenStore((s) => s.dayPhase);
  const season = useGardenStore((s) => s.season);
  const wind = useGardenStore((s) => s.wind);
  const grassSpring = useTexture(SEASON_GRASS_SRC.spring);
  const grassSummer = useTexture(SEASON_GRASS_SRC.summer);
  const grassAutumn = useTexture(SEASON_GRASS_SRC.autumn);
  const grassWinter = useTexture(SEASON_GRASS_SRC.winter);
  const fernSpring = useTexture(SEASON_FERN_SRC.spring);
  const fernSummer = useTexture(SEASON_FERN_SRC.summer);
  const fernAutumn = useTexture(SEASON_FERN_SRC.autumn);
  const fernWinter = useTexture(SEASON_FERN_SRC.winter);
  const grassTex =
    season === "spring"
      ? grassSpring
      : season === "summer"
        ? grassSummer
        : season === "winter"
          ? grassWinter
          : grassAutumn;
  const fernTex =
    season === "spring"
      ? fernSpring
      : season === "summer"
        ? fernSummer
        : season === "winter"
          ? fernWinter
          : fernAutumn;
  const grassRef = useRef<THREE.InstancedMesh>(null);
  const fernRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const look = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    grassTex.colorSpace = THREE.SRGBColorSpace;
    fernTex.colorSpace = THREE.SRGBColorSpace;
  }, [grassTex, fernTex]);

  const grassData = useMemo(() => {
    // Deterministic pseudo-random carpet
    const n = 520;
    const items: { x: number; z: number; s: number; phase: number; y: number }[] =
      [];
    let seed = 42;
    const rnd = () => {
      seed = (seed * 16807 + 0) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < n; i++) {
      // denser near center, still cover whole pad
      const t = rnd();
      const radius = Math.sqrt(t) * (GROUND_SIZE * 0.46);
      const a = rnd() * Math.PI * 2;
      const x = Math.cos(a) * radius + (rnd() - 0.5) * 1.2;
      const z = Math.sin(a) * radius + (rnd() - 0.5) * 1.2;
      if (isOnHardscape(x, z)) continue;
      items.push({
        x,
        z,
        s: 0.45 + rnd() * 0.55,
        phase: rnd() * Math.PI * 2,
        y: 0,
      });
    }
    return items;
  }, []);

  const fernData = useMemo(() => {
    const n = 70;
    const items: { x: number; z: number; s: number; phase: number }[] = [];
    let seed = 99;
    const rnd = () => {
      seed = (seed * 48271) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < n; i++) {
      const radius = 3 + Math.sqrt(rnd()) * (GROUND_SIZE * 0.38);
      const a = rnd() * Math.PI * 2;
      const x = Math.cos(a) * radius;
      const z = Math.sin(a) * radius;
      if (isOnHardscape(x, z)) continue;
      items.push({
        x,
        z,
        s: 0.55 + rnd() * 0.5,
        phase: rnd() * Math.PI * 2,
      });
    }
    return items;
  }, []);

  // Second denser micro-grass ring for lawn fill
  const microData = useMemo(() => {
    const n = 380;
    const items: { x: number; z: number; s: number; phase: number }[] = [];
    let seed = 7;
    const rnd = () => {
      seed = (seed * 69621) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < n; i++) {
      const radius = Math.sqrt(rnd()) * (GROUND_SIZE * 0.42);
      const a = rnd() * Math.PI * 2;
      const x = Math.cos(a) * radius;
      const z = Math.sin(a) * radius;
      if (isOnHardscape(x, z)) continue;
      items.push({
        x,
        z,
        s: 0.28 + rnd() * 0.28,
        phase: rnd() * Math.PI * 2,
      });
    }
    return items;
  }, []);

  const microRef = useRef<THREE.InstancedMesh>(null);

  useFrame(({ camera, clock }) => {
    if (!showGround) return;
    const t = clock.elapsedTime;
    const update = (
      mesh: THREE.InstancedMesh | null,
      data: { x: number; z: number; s: number; phase: number }[],
      aspect: number,
      baseH: number,
    ) => {
      if (!mesh) return;
      for (let i = 0; i < data.length; i++) {
        const d = data[i]!;
        const sway =
          Math.sin(t * 1.5 + d.phase) * wind * 0.08 +
          Math.sin(t * 0.7 + d.phase * 1.7) * wind * 0.04;
        const h = d.s * baseH;
        const w = h * aspect;
        dummy.position.set(d.x, h * 0.5, d.z);
        look.set(camera.position.x, dummy.position.y, camera.position.z);
        dummy.lookAt(look);
        dummy.rotateZ(sway);
        dummy.scale.set(w, h, 1);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    };

    update(grassRef.current, grassData, 0.78, 1.0);
    update(microRef.current, microData, 0.85, 0.75);
    update(fernRef.current, fernData, 0.66, 1.15);

    // day-phase tint on materials
    const dim = DAY_LOOK[dayPhase].grassDim;
    const tint = new THREE.Color(DAY_LOOK[dayPhase].groundTint);
    const sm = SEASON_GRADE[season].groundMul;
    for (const ref of [grassRef, microRef, fernRef]) {
      const m = ref.current?.material as THREE.MeshBasicMaterial | undefined;
      if (m) {
        // winter textures already carry snow — keep them bright
        const lift = season === "winter" ? 0.35 : 0.15;
        m.color.setRGB(
          dim * 0.85 * tint.r * sm[0] + lift,
          dim * tint.g * sm[1] + lift * 0.9,
          dim * 0.8 * tint.b * sm[2] + lift,
        );
      }
    }
  });

  if (!showGround) return null;

  return (
    <group>
      <instancedMesh
        ref={grassRef}
        args={[undefined, undefined, grassData.length]}
        frustumCulled={false}
      >
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          map={grassTex}
          transparent
          alphaTest={0.12}
          depthWrite
          side={THREE.DoubleSide}
          toneMapped={false}
          fog
        />
      </instancedMesh>
      <instancedMesh
        ref={microRef}
        args={[undefined, undefined, microData.length]}
        frustumCulled={false}
      >
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          map={grassTex}
          transparent
          alphaTest={0.15}
          depthWrite
          side={THREE.DoubleSide}
          toneMapped={false}
          opacity={0.92}
          fog
        />
      </instancedMesh>
      <instancedMesh
        ref={fernRef}
        args={[undefined, undefined, fernData.length]}
        frustumCulled={false}
      >
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          map={fernTex}
          transparent
          alphaTest={0.12}
          depthWrite
          side={THREE.DoubleSide}
          toneMapped={false}
          fog
        />
      </instancedMesh>
    </group>
  );
}

function GhostPreviewInner({ def }: { def: PlantDef }) {
  const placeMode = useGardenStore((s) => s.placeMode);
  const photoMode = useGardenStore((s) => s.photoMode);
  const size = useGardenStore((s) => s.size);
  const height = useGardenStore((s) => s.height);
  const scatter = useGardenStore((s) => s.scatter);
  const count = useGardenStore((s) => s.count);
  const texture = useTexture(def.src);
  const { raycaster, camera, pointer } = useThree();
  const [pos, setPos] = useState<[number, number, number] | null>(null);
  const plane = useMemo(
    () => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0),
    [],
  );
  const hit = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
  }, [texture]);

  useFrame(() => {
    if (!placeMode || photoMode) {
      setPos(null);
      return;
    }
    raycaster.setFromCamera(pointer, camera);
    const ok = raycaster.ray.intersectPlane(plane, hit);
    if (ok) setPos([hit.x, height, hit.z]);
  });

  const ghosts = useMemo(() => {
    const items: [number, number][] = [[0, 0]];
    const n = Math.min(count, 8);
    for (let i = 1; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const r = scatter * 0.7;
      items.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    return items;
  }, [count, scatter]);

  if (!placeMode || photoMode || !pos) return null;

  const w = size * def.aspect;
  const h = size;

  return (
    <group position={pos}>
      {ghosts.map(([dx, dz], i) => (
        <Billboard key={i} follow position={[dx, h / 2, dz]}>
          <mesh>
            <planeGeometry args={[w, h]} />
            <meshBasicMaterial
              map={texture}
              transparent
              opacity={0.42}
              depthWrite={false}
              side={THREE.DoubleSide}
              alphaTest={0.05}
            />
          </mesh>
        </Billboard>
      ))}
      {scatter > 0.1 && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <ringGeometry args={[Math.max(0.05, scatter - 0.05), scatter, 48]} />
          <meshBasicMaterial
            color="#6b8f71"
            transparent
            opacity={0.25}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  );
}

function GhostPreview() {
  const selectedPlantId = useGardenStore((s) => s.selectedPlantId);
  const def = getPlant(selectedPlantId) ?? PLANT_CATALOG[0]!;
  return (
    <Suspense fallback={null}>
      <GhostPreviewInner key={def.id} def={def} />
    </Suspense>
  );
}

const plantVert = /* glsl */ `
#include <common>
#include <fog_pars_vertex>
varying vec2 vUv;
varying float vViewDist;
varying vec3 vWorldPos;
void main() {
  vUv = uv;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorldPos = world.xyz;
  vec4 mvPosition = viewMatrix * world;
  vViewDist = length(mvPosition.xyz);
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}
`;

const plantFrag = /* glsl */ `
#include <common>
#include <fog_pars_fragment>
uniform sampler2D map;
uniform vec3 plantTint;
uniform vec3 rimColor;
uniform float rimStrength;
uniform float glowMix;
uniform vec3 glowColor;
uniform float alphaCut;
uniform float hazeStart;
uniform float hazeEnd;
uniform float hazeAmount;
uniform vec3 sunWorld;
uniform float cloudWarm;
uniform vec3 sunWarmColor;
varying vec2 vUv;
varying float vViewDist;
varying vec3 vWorldPos;

void main() {
  vec4 tex = texture2D(map, vUv);
  if (tex.a < alphaCut) discard;

  // Alpha-edge rim (petal edges catch light)
  vec2 px = vec2(1.0 / 220.0, 1.0 / 220.0);
  float aL = texture2D(map, vUv + vec2(-px.x, 0.0)).a;
  float aR = texture2D(map, vUv + vec2( px.x, 0.0)).a;
  float aU = texture2D(map, vUv + vec2(0.0,  px.y)).a;
  float aD = texture2D(map, vUv + vec2(0.0, -px.y)).a;
  float edge = abs(aL - aR) + abs(aU - aD);
  edge = smoothstep(0.12, 0.9, edge);
  float soft = smoothstep(0.12, 0.5, tex.a) * (1.0 - smoothstep(0.5, 0.92, tex.a));
  float rim = max(edge * 0.75, soft * 0.9);
  // rim fades with distance so far plants stay soft
  float nearBoost = 1.0 - smoothstep(hazeStart * 0.5, hazeEnd, vViewDist);
  rim *= 0.35 + nearBoost * 0.65;

  vec3 base = tex.rgb * plantTint;
  // night flower glow mix (also fades slightly with distance)
  base = mix(base, glowColor, glowMix * 0.55 * nearBoost);
  base += rimColor * rim * rimStrength;

  // Clouds catch golden rim light when facing the sun
  if (cloudWarm > 0.01) {
    vec3 toSun = normalize(sunWorld - vWorldPos);
    // billboard faces camera; approximate sun-facing edges via UV radial + sun height bias
    vec2 pc = vUv * 2.0 - 1.0;
    float edgeMask = smoothstep(0.15, 0.85, length(pc));
    float sunBias = clamp(toSun.y * 0.5 + 0.55, 0.0, 1.0);
    float gold = edgeMask * sunBias * cloudWarm;
    base = mix(base, sunWarmColor, gold * 0.55);
    base += sunWarmColor * gold * 0.2;
  }

  // Atmospheric perspective: desaturate + lift toward fog color in the distance
  float haze = smoothstep(hazeStart, hazeEnd, vViewDist) * hazeAmount;
  float luma = dot(base, vec3(0.299, 0.587, 0.114));
  base = mix(base, vec3(luma), haze * 0.72);
  #ifdef USE_FOG
    base = mix(base, fogColor, haze * 0.45);
  #endif

  gl_FragColor = vec4(base, tex.a);
  #include <fog_fragment>
}
`;

function PlantBillboard({
  plant,
  def,
  texture,
  shadowTex,
}: {
  plant: PlacedPlant;
  def: PlantDef;
  texture: THREE.Texture;
  shadowTex: THREE.Texture;
}) {
  const group = useRef<THREE.Group>(null);
  const mat = useRef<THREE.ShaderMaterial>(null);
  const wind = useGardenStore((s) => s.wind);
  const dayPhase = useGardenStore((s) => s.dayPhase);
  const glowIntensity = useGardenStore((s) => s.glowIntensity);

  const w = plant.scale * def.aspect;
  const h = plant.scale;

  const uniforms = useMemo(
    () =>
      THREE.UniformsUtils.merge([
        THREE.UniformsLib.fog,
        {
          map: { value: texture },
          plantTint: { value: new THREE.Color(1, 1, 1) },
          rimColor: { value: new THREE.Color(1, 0.95, 0.8) },
          rimStrength: { value: 0.45 },
          glowMix: { value: 0 },
          glowColor: {
            value: new THREE.Color(
              def.glow ? def.glow[0] : 1,
              def.glow ? def.glow[1] : 1,
              def.glow ? def.glow[2] : 1,
            ),
          },
          alphaCut: { value: 0.08 },
          hazeStart: { value: 8 },
          hazeEnd: { value: 28 },
          hazeAmount: { value: 0.85 },
          sunWorld: { value: new THREE.Vector3(10, 28, -12) },
          cloudWarm: { value: def.category === "cloud" ? 1 : 0 },
          sunWarmColor: { value: new THREE.Color("#ffd0a0") },
        },
      ]),
    [texture, def.glow, def.category],
  );

  useEffect(() => {
    uniforms.map.value = texture;
  }, [texture, uniforms]);

  useFrame(({ clock }) => {
    if (!group.current) return;
    if (def.sways && wind > 0) {
      const t = clock.elapsedTime;
      const sway = Math.sin(t * 1.6 + plant.phase) * wind * 0.12;
      group.current.rotation.z = sway + plant.rotation * 0.15;
    }
    if (mat.current) {
      const look = DAY_LOOK[dayPhase];
      const season = useGardenStore.getState().season;
      const sm = SEASON_GRADE[season].plantMul;
      const [tr, tg, tb] = look.plantTint;
      mat.current.uniforms.plantTint.value.setRGB(
        tr * sm[0],
        tg * sm[1],
        tb * sm[2],
      );
      mat.current.uniforms.rimColor.value.set(look.rim.color);
      mat.current.uniforms.rimStrength.value = look.rim.strength;
      mat.current.uniforms.hazeStart.value = look.fogNear * 0.75;
      mat.current.uniforms.hazeEnd.value = look.fogFar * 0.92;
      // Atmospheric haze only at dawn / night — clear by day
      mat.current.uniforms.hazeAmount.value =
        dayPhase === "dawn"
          ? 0.92
          : dayPhase === "night"
            ? 1.0
            : 0.0;
      const sun = look.sun;
      mat.current.uniforms.sunWorld.value.set(
        sun.position[0],
        sun.position[1],
        sun.position[2],
      );
      mat.current.uniforms.sunWarmColor.value.set(sun.skyWash || sun.glow);
      if (def.category === "cloud") {
        mat.current.uniforms.cloudWarm.value = sun.visible
          ? dayPhase === "dawn" || dayPhase === "dusk"
            ? 1.15
            : 0.75
          : 0;
      }
      if (dayPhase === "night" && def.glow) {
        const pulse =
          0.85 + Math.sin(clock.elapsedTime * 1.2 + plant.phase) * 0.15;
        mat.current.uniforms.glowMix.value = glowIntensity * pulse;
        mat.current.uniforms.glowColor.value.setRGB(
          def.glow[0] * 1.35,
          def.glow[1] * 1.35,
          def.glow[2] * 1.35,
        );
      } else {
        mat.current.uniforms.glowMix.value = 0;
      }
    }
  });

  // Soft ground blob — not for floating clouds
  const showShadow =
    def.category !== "cloud" && plant.y < 0.35;
  const shadowW = Math.max(0.45, w * 0.55);
  const shadowH = Math.max(0.28, w * 0.32);

  return (
    <group>
      {showShadow && (
        <mesh
          rotation={[-Math.PI / 2, 0, plant.rotation * 0.3]}
          position={[plant.x + 0.05, 0.012, plant.z + 0.04]}
          renderOrder={-1}
        >
          <planeGeometry args={[shadowW, shadowH]} />
          <meshBasicMaterial
            map={shadowTex}
            transparent
            opacity={
              dayPhase === "night"
                ? 0.14
                : dayPhase === "dawn"
                  ? 0.22
                  : dayPhase === "dusk"
                    ? 0.28
                    : 0.26
            }
            depthWrite={false}
            toneMapped={false}
            color={
              dayPhase === "dusk"
                ? "#3a2818"
                : dayPhase === "night"
                  ? "#0a0c12"
                  : "#2a3020"
            }
            fog
          />
        </mesh>
      )}
      <Billboard follow position={[plant.x, plant.y + h / 2, plant.z]}>
        <group ref={group}>
          <mesh>
            <planeGeometry args={[w, h]} />
            <shaderMaterial
              ref={mat}
              vertexShader={plantVert}
              fragmentShader={plantFrag}
              uniforms={uniforms}
              transparent
              depthWrite
              side={THREE.DoubleSide}
              toneMapped={false}
              fog
            />
          </mesh>
        </group>
      </Billboard>
    </group>
  );
}

function PlantLayer({
  plantId,
  items,
}: {
  plantId: string;
  items: PlacedPlant[];
}) {
  const def = getPlant(plantId);
  const season = useGardenStore((s) => s.season);
  const baseSrc = def?.src ?? PLANT_CATALOG[0]!.src;
  const src = def
    ? resolvePlantSrc(plantId, baseSrc, season, def.category)
    : baseSrc;
  // Preload all seasonal variants for trees so swaps are instant
  const texture = useTexture(src);
  const shadowTex = useTexture("/features/ground_shadow.png");

  useEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    shadowTex.colorSpace = THREE.SRGBColorSpace;
  }, [texture, shadowTex]);

  if (!def || items.length === 0) return null;

  // Winter: most flowers sleep — only hardy ones remain
  if (!isFlowerAwake(plantId, def.category, season)) {
    return null;
  }

  return (
    <>
      {items.map((p) => (
        <PlantBillboard
          key={`${p.uid}-${season}`}
          plant={p}
          def={def}
          texture={texture}
          shadowTex={shadowTex}
        />
      ))}
    </>
  );
}

function Plants() {
  const plants = useGardenStore((s) => s.plants);
  const byType = useMemo(() => {
    const map = new Map<string, PlacedPlant[]>();
    for (const p of plants) {
      const list = map.get(p.plantId) ?? [];
      list.push(p);
      map.set(p.plantId, list);
    }
    return map;
  }, [plants]);

  return (
    <>
      {[...byType.entries()].map(([id, items]) => (
        <Suspense key={id} fallback={null}>
          <PlantLayer plantId={id} items={items} />
        </Suspense>
      ))}
    </>
  );
}


/** Soft radial sun disc — "bright enough to bloom" not a hard white sticker */
const sunVert = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

// Soft watercolor sun: tiny hot core + multi-stop glow that fades to transparent
const sunFrag = /* glsl */ `
uniform vec3 uCore;
uniform vec3 uMid;
uniform vec3 uOuter;
uniform float uCoreR;
uniform float uPulse;
uniform float uNoiseAmp;
varying vec2 vUv;

// cheap value noise for watercolor edge
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
}

void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  // slight irregular edge for watercolor feel
  float n = noise(p * 3.2 + 1.7) * 2.0 - 1.0;
  float rr = r + n * uNoiseAmp * 0.045;

  // core ~28–35% of radius — hot, soft edge (no hard disc)
  float core = 1.0 - smoothstep(uCoreR * 0.35, uCoreR * 1.05, rr);
  // mid warm band
  float mid = 1.0 - smoothstep(uCoreR * 0.7, uCoreR * 2.6, rr);
  mid = pow(max(mid, 0.0), 0.9);
  // outer corona soft falloff (extends ~3–4× core to plane edge)
  float outer = 1.0 - smoothstep(uCoreR * 1.2, 0.98, rr);
  outer = pow(max(outer, 0.0), 1.15);

  vec3 col = uOuter * outer;
  col = mix(col, uMid, mid * 0.9);
  col = mix(col, uCore, core);

  // Additive-friendly alpha: core almost opaque, glow soft
  float alpha = outer * 0.72 + mid * 0.55 + core * 0.98;
  alpha = min(alpha, 1.0) * uPulse;
  // kill hard edge fully at disc rim
  alpha *= 1.0 - smoothstep(0.78, 1.0, rr);
  if (alpha < 0.003) discard;
  // pre-boost color so bloom reads even on pale sky
  col *= 1.0 + core * 0.35;
  gl_FragColor = vec4(col, alpha);
}
`;

// Huge soft sky wash centered on the sun
const skyWashFrag = /* glsl */ `
uniform vec3 uColor;
uniform float uIntensity;
varying vec2 vUv;
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  float a = (1.0 - smoothstep(0.0, 1.0, r));
  a = pow(max(a, 0.0), 1.55) * uIntensity;
  if (a < 0.002) discard;
  // warm the sky wash so it reads on cool paper skies
  gl_FragColor = vec4(uColor * 1.05, a);
}
`;

/** Soft watercolor sun / moon driven by day phase */
function CelestialBodies() {
  const dayPhase = useGardenStore((s) => s.dayPhase);
  const look = DAY_LOOK[dayPhase];
  const sunGroup = useRef<THREE.Group>(null);
  const moonGroup = useRef<THREE.Group>(null);
  const sunLight = useRef<THREE.PointLight>(null);
  const moonCore = useRef<THREE.Mesh>(null);
  const moonGlow = useRef<THREE.Mesh>(null);
  const moonLight = useRef<THREE.PointLight>(null);
  const starsRef = useRef<THREE.Points>(null);
  const sunMat = useRef<THREE.ShaderMaterial>(null);
  const washMat = useRef<THREE.ShaderMaterial>(null);

  const sunUniforms = useMemo(
    () => ({
      uCore: { value: new THREE.Color("#fffdf5") },
      uMid: { value: new THREE.Color("#fff3c4") },
      uOuter: { value: new THREE.Color("#ffe9a0") },
      uCoreR: { value: 0.28 },
      uPulse: { value: 1 },
      uNoiseAmp: { value: 1 },
    }),
    [],
  );

  const washUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color("#fff0d0") },
      uIntensity: { value: 0.35 },
    }),
    [],
  );

  const starGeo = useMemo(() => {
    const count = 180;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = u * Math.PI * 2;
      const phi = Math.acos(0.15 + v * 0.85);
      const r = 38 + Math.random() * 8;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = Math.abs(r * Math.cos(phi)) + 6;
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return g;
  }, []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const s = look.sun;
    const m = look.moon;

    if (sunGroup.current) {
      sunGroup.current.visible = s.visible;
      sunGroup.current.position.set(...s.position);
      // subtle breathing of the bloom, not the hard disc
      const pulse = 1.0 + Math.sin(t * 0.55) * 0.03;
      if (sunMat.current) {
        sunMat.current.uniforms.uCore.value.set(s.core);
        sunMat.current.uniforms.uMid.value.set(s.glow);
        sunMat.current.uniforms.uOuter.value.set(s.corona);
        sunMat.current.uniforms.uCoreR.value = s.coreSize;
        sunMat.current.uniforms.uPulse.value = pulse;
        sunMat.current.uniforms.uNoiseAmp.value =
          dayPhase === "dawn" || dayPhase === "dusk" ? 1.25 : 0.9;
      }
      if (washMat.current) {
        washMat.current.uniforms.uColor.value.set(s.skyWash);
        washMat.current.uniforms.uIntensity.value =
          (dayPhase === "dusk" ? 0.62 : dayPhase === "dawn" ? 0.52 : 0.4) *
          pulse;
      }
      if (sunLight.current) {
        sunLight.current.color.set(s.color);
        sunLight.current.intensity = s.intensity * 1.65;
      }
    }

    if (moonGroup.current) {
      moonGroup.current.visible = m.visible;
      moonGroup.current.position.set(...m.position);
      const sc = 1 + Math.sin(t * 0.5) * 0.02;
      if (moonCore.current) moonCore.current.scale.setScalar(sc);
      if (moonGlow.current) {
        const mat = moonGlow.current.material as THREE.MeshBasicMaterial;
        mat.opacity = 0.18 + m.intensity * 0.12 + Math.sin(t * 0.7) * 0.04;
      }
      if (moonLight.current) {
        moonLight.current.intensity = m.intensity * 1.0;
      }
    }

    if (starsRef.current) {
      const mat = starsRef.current.material as THREE.PointsMaterial;
      const base = look.stars;
      mat.opacity =
        base > 0.01 ? base + Math.sin(t * 1.2) * base * 0.25 : 0;
      starsRef.current.rotation.y = t * 0.008;
    }
  });

  // Disc sizes in world units — glow is large, core is painted small inside shader
  const glowSize = 8.2 * look.sun.scale;
  const washSize = 22 * look.sun.scale;

  return (
    <group>
      <points ref={starsRef} geometry={starGeo}>
        <pointsMaterial
          color="#e8eef8"
          size={0.18}
          sizeAttenuation
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      <group ref={sunGroup} position={look.sun.position}>
        {/* sky warmth around the sun — very large, very soft */}
        <Billboard follow>
          <mesh scale={[washSize, washSize, 1]} renderOrder={-2}>
            <planeGeometry args={[1, 1]} />
            <shaderMaterial
              ref={washMat}
              vertexShader={sunVert}
              fragmentShader={skyWashFrag}
              uniforms={washUniforms}
              transparent
              depthWrite={false}
              depthTest={false}
              blending={THREE.AdditiveBlending}
              toneMapped={false}
              fog={false}
            />
          </mesh>
        </Billboard>

        {/* sun bloom disc — small core, soft multi-stop glow */}
        <Billboard follow>
          <mesh scale={[glowSize, glowSize, 1]} renderOrder={-1}>
            <planeGeometry args={[1, 1]} />
            <shaderMaterial
              ref={sunMat}
              vertexShader={sunVert}
              fragmentShader={sunFrag}
              uniforms={sunUniforms}
              transparent
              depthWrite={false}
              depthTest={false}
              blending={THREE.AdditiveBlending}
              toneMapped={false}
              fog={false}
            />
          </mesh>
        </Billboard>
        {/* hot inner bloom — reinforces soft core without hard edge */}
        <Billboard follow>
          <mesh scale={[glowSize * 0.42, glowSize * 0.42, 1]} renderOrder={0}>
            <planeGeometry args={[1, 1]} />
            <shaderMaterial
              vertexShader={sunVert}
              fragmentShader={sunFrag}
              uniforms={sunUniforms}
              transparent
              depthWrite={false}
              depthTest={false}
              blending={THREE.AdditiveBlending}
              toneMapped={false}
              fog={false}
            />
          </mesh>
        </Billboard>

        <pointLight
          ref={sunLight}
          color={look.sun.color}
          intensity={look.sun.intensity * 1.65}
          distance={90}
          decay={2}
        />
      </group>

      <group ref={moonGroup} position={look.moon.position}>
        <mesh ref={moonGlow}>
          <sphereGeometry args={[4.2, 32, 32]} />
          <meshBasicMaterial
            color="#9eb6e8"
            transparent
            opacity={0.28}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        <mesh>
          <sphereGeometry args={[2.7, 32, 32]} />
          <meshBasicMaterial
            color="#d0dcf5"
            transparent
            opacity={0.42}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        <mesh ref={moonCore}>
          <sphereGeometry args={[1.65, 32, 32]} />
          <meshBasicMaterial color="#f2f5fc" toneMapped={false} />
        </mesh>
        <mesh position={[-0.45, 0.35, 1.35]}>
          <sphereGeometry args={[0.28, 12, 12]} />
          <meshBasicMaterial color="#c5cee0" transparent opacity={0.55} />
        </mesh>
        <mesh position={[0.4, -0.4, 1.4]}>
          <sphereGeometry args={[0.2, 12, 12]} />
          <meshBasicMaterial color="#c5cee0" transparent opacity={0.45} />
        </mesh>
        <mesh position={[0.55, -0.2, 1.05]}>
          <sphereGeometry args={[1.4, 24, 24]} />
          <meshBasicMaterial
            color="#0a0e18"
            transparent
            opacity={0.28}
            depthWrite={false}
          />
        </mesh>
        <pointLight
          ref={moonLight}
          color="#b0c4f0"
          intensity={look.moon.intensity}
          distance={80}
          decay={2}
        />
      </group>
    </group>
  );
}

function SceneLights() {
  const dayPhase = useGardenStore((s) => s.dayPhase);
  const season = useGardenStore((s) => s.season);
  const exposure = useGardenStore((s) => s.exposure);
  const look = DAY_LOOK[dayPhase];
  const grade = SEASON_GRADE[season];
  const { gl, scene } = useThree();

  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    // blend user exposure with phase base + season lift
    const base = look.exposure;
    const user =
      dayPhase === "night" ? 0.35 + exposure * 0.55 : 0.85 + exposure * 0.35;
    gl.toneMappingExposure = (base + user) * 0.55 + grade.exposureAdd * 0.5;
  }, [gl, dayPhase, exposure, look.exposure, grade.exposureAdd]);

  useEffect(() => {
    scene.background = new THREE.Color(look.bg);
    // Only dawn & night carry atmospheric fog; noon/dusk stay clear
    if (dayPhase === "dawn" || dayPhase === "night") {
      scene.fog = new THREE.Fog(look.bg, look.fogNear, look.fogFar);
    } else {
      scene.fog = null;
    }
  }, [scene, look, dayPhase]);

  return (
    <>
      <CelestialBodies />
      <ambientLight
        intensity={look.ambient.intensity * grade.ambientScale}
        color={look.ambient.color}
      />
      {/* season wash light */}
      <ambientLight
        intensity={0.12 * grade.ambientScale}
        color={grade.ambient}
      />
      <directionalLight
        position={
          look.sun.visible ? look.sun.position : look.moon.position
        }
        intensity={
          look.sun.visible
            ? look.sun.intensity
            : look.moon.intensity * 0.35
        }
        color={look.sun.visible ? look.sun.color : "#b0c4e8"}
      />
      <hemisphereLight
        args={[look.hemi.sky, look.hemi.ground, look.hemi.intensity]}
      />
    </>
  );
}


function cropToAspect(
  source: HTMLCanvasElement,
  ratio: number | null,
  cssFilter = "none",
): string {
  const sw = source.width;
  const sh = source.height;
  let cw = sw;
  let ch = sh;
  let sx = 0;
  let sy = 0;
  if (ratio && ratio > 0) {
    const srcRatio = sw / sh;
    if (srcRatio > ratio) {
      cw = Math.round(sh * ratio);
      ch = sh;
      sx = Math.round((sw - cw) / 2);
      sy = 0;
    } else {
      cw = sw;
      ch = Math.round(sw / ratio);
      sx = 0;
      sy = Math.round((sh - ch) / 2);
    }
  }
  const out = document.createElement("canvas");
  // Upscale slightly for crisp export if source is low
  const scale = Math.min(2, Math.max(1, 1600 / Math.max(cw, ch)));
  out.width = Math.round(cw * scale);
  out.height = Math.round(ch * scale);
  const ctx = out.getContext("2d")!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  // Bake season color grade into the photo
  ctx.filter = cssFilter && cssFilter !== "none" ? cssFilter : "none";
  ctx.drawImage(source, sx, sy, cw, ch, 0, 0, out.width, out.height);
  ctx.filter = "none";
  return out.toDataURL("image/png");
}

function CaptureBridge() {
  const captureRequestId = useGardenStore((s) => s.captureRequestId);
  const photoAspect = useGardenStore((s) => s.photoAspect);
  const season = useGardenStore((s) => s.season);
  const setPhotoPreview = useGardenStore((s) => s.setPhotoPreview);
  const setCapturing = useGardenStore((s) => s.setCapturing);
  const { gl, scene, camera } = useThree();
  const lastId = useRef(0);

  useEffect(() => {
    if (!captureRequestId || captureRequestId === lastId.current) return;
    lastId.current = captureRequestId;

    let cancelled = false;
    const run = async () => {
      try {
        const prevDpr = gl.getPixelRatio();
        // Bump resolution for capture
        const targetDpr = Math.min(2.5, (window.devicePixelRatio || 1) * 1.5);
        gl.setPixelRatio(targetDpr);
        gl.render(scene, camera);
        // one more frame after layout
        await new Promise((r) => requestAnimationFrame(() => r(null)));
        if (cancelled) return;
        gl.render(scene, camera);
        const canvas = gl.domElement;
        const ratio = aspectRatioValue(photoAspect);
        const grade = SEASON_GRADE[season].cssFilter;
        const dataUrl = cropToAspect(canvas, ratio, grade);
        gl.setPixelRatio(prevDpr);
        gl.render(scene, camera);
        if (!cancelled) setPhotoPreview(dataUrl);
      } catch (err) {
        console.error(err);
        setCapturing(false);
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [
    captureRequestId,
    photoAspect,
    season,
    gl,
    scene,
    camera,
    setPhotoPreview,
    setCapturing,
  ]);

  return null;
}

function SceneContent() {
  const placeAt = useGardenStore((s) => s.placeAt);
  const photoMode = useGardenStore((s) => s.photoMode);

  return (
    <>
      <SceneLights />
      <Suspense fallback={null}>
        <GroundPlane onPlace={placeAt} />
        <GardenFeatures />
        <GroundVegetation />
      </Suspense>
      <Plants />
      <Suspense fallback={null}>
        <Critters />
        <FallingPetals />
      </Suspense>
      {!photoMode && <GhostPreview />}
      <CaptureBridge />
      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.08}
        minPolarAngle={0.15}
        maxPolarAngle={Math.PI / 2 - 0.02}
        minDistance={3}
        maxDistance={42}
        enablePan
        mouseButtons={{
          LEFT: THREE.MOUSE.ROTATE,
          MIDDLE: THREE.MOUSE.DOLLY,
          RIGHT: THREE.MOUSE.PAN,
        }}
        touches={{
          ONE: THREE.TOUCH.ROTATE,
          TWO: THREE.TOUCH.DOLLY_PAN,
        }}
      />
    </>
  );
}

export function GardenCanvas() {
  const season = useGardenStore((s) => s.season);
  const grade = SEASON_GRADE[season];

  return (
    <div
      className="h-full w-full"
      style={{
        filter: grade.cssFilter,
        // 2.5s seasonal color-grade crossfade
        transition: "filter 2.5s ease",
        willChange: "filter",
      }}
    >
      <Canvas
        className="h-full w-full touch-none"
        dpr={[1, 1.75]}
        camera={{ position: [8, 10, 14], fov: 42, near: 0.1, far: 200 }}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: "high-performance",
          preserveDrawingBuffer: true,
        }}
        onCreated={({ gl }) => {
          gl.setClearColor("#f4efe6");
        }}
      >
        <SceneContent />
      </Canvas>
    </div>
  );
}
