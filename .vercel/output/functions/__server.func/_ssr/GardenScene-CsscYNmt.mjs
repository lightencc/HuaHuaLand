import { i as __toESM } from "../_runtime.mjs";
import { a as Canvas, d as MathUtils, f as Plane, g as Vector3, h as TOUCH, i as Billboard, l as Color, m as SRGBColorSpace, n as OrbitControls, o as useFrame, p as RepeatWrapping, r as useTexture, s as useThree, t as Grid, u as MOUSE, v as require_jsx_runtime, y as require_react } from "../_libs/@react-three/drei+[...].mjs";
import { i as getPlant, n as useGardenStore, r as PLANT_CATALOG } from "./routes-C-5witnb.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/GardenScene-CsscYNmt.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var GROUND_SIZE = 48;
var CLICK_THRESHOLD_PX = 10;
[...PLANT_CATALOG.map((p) => p.src)];
function GroundPlane({ onPlace }) {
	const showGround = useGardenStore((s) => s.showGround);
	const showGrid = useGardenStore((s) => s.showGrid);
	const placeMode = useGardenStore((s) => s.placeMode);
	const nightMode = useGardenStore((s) => s.nightMode);
	const texture = useTexture("/textures/ground-watercolor.jpg");
	const pointer = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		texture.wrapS = texture.wrapT = RepeatWrapping;
		texture.repeat.set(4, 4);
		texture.colorSpace = SRGBColorSpace;
	}, [texture]);
	const onPointerDown = (0, import_react.useCallback)((e) => {
		if (!placeMode) return;
		if ("button" in e && e.button !== 0) return;
		pointer.current = {
			x: e.clientX,
			y: e.clientY,
			point: e.point.clone(),
			active: true
		};
	}, [placeMode]);
	const onPointerUp = (0, import_react.useCallback)((e) => {
		if (!placeMode || !pointer.current?.active) return;
		const dx = e.clientX - pointer.current.x;
		const dy = e.clientY - pointer.current.y;
		const dist = Math.hypot(dx, dy);
		pointer.current.active = false;
		if (dist <= CLICK_THRESHOLD_PX) {
			e.stopPropagation();
			onPlace(pointer.current.point.x, pointer.current.point.z);
		}
	}, [onPlace, placeMode]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("group", { children: [showGround ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("mesh", {
		rotation: [
			-Math.PI / 2,
			0,
			0
		],
		position: [
			0,
			-.01,
			0
		],
		receiveShadow: true,
		onPointerDown,
		onPointerUp,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("planeGeometry", { args: [GROUND_SIZE, GROUND_SIZE] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meshStandardMaterial", {
			map: texture,
			color: nightMode ? "#3a4550" : "#ffffff",
			roughness: .95,
			metalness: 0
		})]
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("mesh", {
		rotation: [
			-Math.PI / 2,
			0,
			0
		],
		position: [
			0,
			-.01,
			0
		],
		onPointerDown,
		onPointerUp,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("planeGeometry", { args: [GROUND_SIZE, GROUND_SIZE] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meshBasicMaterial", {
			transparent: true,
			opacity: 0
		})]
	}), showGrid && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Grid, {
		args: [GROUND_SIZE, GROUND_SIZE],
		cellSize: 1,
		cellThickness: .6,
		cellColor: nightMode ? "#2a3340" : "#d4cfc4",
		sectionSize: 5,
		sectionThickness: 1,
		sectionColor: nightMode ? "#3a4555" : "#c2bbb0",
		fadeDistance: 40,
		fadeStrength: 1.2,
		infiniteGrid: false,
		position: [
			0,
			.005,
			0
		]
	})] });
}
function GhostPreview() {
	const placeMode = useGardenStore((s) => s.placeMode);
	const selectedPlantId = useGardenStore((s) => s.selectedPlantId);
	const size = useGardenStore((s) => s.size);
	const height = useGardenStore((s) => s.height);
	const scatter = useGardenStore((s) => s.scatter);
	const count = useGardenStore((s) => s.count);
	const def = getPlant(selectedPlantId) ?? PLANT_CATALOG[0];
	const textures = useTexture(PLANT_CATALOG.map((p) => p.src));
	const texture = (0, import_react.useMemo)(() => {
		const m = /* @__PURE__ */ new Map();
		PLANT_CATALOG.forEach((p, i) => {
			const t = textures[i];
			t.colorSpace = "srgb";
			m.set(p.id, t);
		});
		return m;
	}, [textures]).get(def.id) ?? textures[0];
	const { raycaster, camera, pointer } = useThree();
	const [pos, setPos] = (0, import_react.useState)(null);
	const plane = (0, import_react.useMemo)(() => new Plane(new Vector3(0, 1, 0), 0), []);
	const hit = (0, import_react.useMemo)(() => new Vector3(), []);
	useFrame(() => {
		if (!placeMode) {
			setPos(null);
			return;
		}
		raycaster.setFromCamera(pointer, camera);
		if (raycaster.ray.intersectPlane(plane, hit)) setPos([
			hit.x,
			height,
			hit.z
		]);
	});
	const ghosts = (0, import_react.useMemo)(() => {
		const items = [[0, 0]];
		const n = Math.min(count, 8);
		for (let i = 1; i < n; i++) {
			const a = i / n * Math.PI * 2;
			const r = scatter * .7;
			items.push([Math.cos(a) * r, Math.sin(a) * r]);
		}
		return items;
	}, [count, scatter]);
	if (!placeMode || !pos) return null;
	const w = size * def.aspect;
	const h = size;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("group", {
		position: pos,
		children: [ghosts.map(([dx, dz], i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Billboard, {
			follow: true,
			position: [
				dx,
				h / 2,
				dz
			],
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("mesh", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("planeGeometry", { args: [w, h] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meshBasicMaterial", {
				map: texture,
				transparent: true,
				opacity: .42,
				depthWrite: false,
				side: 2,
				alphaTest: .05
			})] })
		}, i)), scatter > .1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("mesh", {
			rotation: [
				-Math.PI / 2,
				0,
				0
			],
			position: [
				0,
				.02,
				0
			],
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ringGeometry", { args: [
				Math.max(.05, scatter - .05),
				scatter,
				48
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meshBasicMaterial", {
				color: "#6b8f71",
				transparent: true,
				opacity: .25,
				side: 2,
				depthWrite: false
			})]
		})]
	});
}
function PlantBillboard({ plant, def, texture }) {
	const group = (0, import_react.useRef)(null);
	const mat = (0, import_react.useRef)(null);
	const wind = useGardenStore((s) => s.wind);
	const nightMode = useGardenStore((s) => s.nightMode);
	const glowIntensity = useGardenStore((s) => s.glowIntensity);
	const w = plant.scale * def.aspect;
	const h = plant.scale;
	useFrame(({ clock }) => {
		if (!group.current) return;
		if (def.sways && wind > 0) {
			const t = clock.elapsedTime;
			const sway = Math.sin(t * 1.6 + plant.phase) * wind * .12;
			group.current.rotation.z = sway + plant.rotation * .15;
		}
		if (mat.current) {
			if (nightMode && def.glow) {
				const pulse = .85 + Math.sin(clock.elapsedTime * 1.2 + plant.phase) * .15;
				const g = glowIntensity * pulse;
				mat.current.color.setRGB(MathUtils.lerp(.35, def.glow[0] * 1.4, g), MathUtils.lerp(.35, def.glow[1] * 1.4, g), MathUtils.lerp(.4, def.glow[2] * 1.4, g));
			} else mat.current.color.setRGB(1, 1, 1);
		}
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Billboard, {
		follow: true,
		position: [
			plant.x,
			plant.y + h / 2,
			plant.z
		],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("group", {
			ref: group,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("mesh", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("planeGeometry", { args: [w, h] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meshBasicMaterial", {
				ref: mat,
				map: texture,
				transparent: true,
				alphaTest: .12,
				depthWrite: true,
				side: 2,
				toneMapped: false
			})] })
		})
	});
}
function PlantLayer({ plantId, items }) {
	const def = getPlant(plantId);
	const src = def?.src ?? PLANT_CATALOG[0].src;
	const texture = useTexture(src);
	(0, import_react.useEffect)(() => {
		texture.colorSpace = SRGBColorSpace;
		texture.anisotropy = 4;
	}, [texture]);
	if (!def || items.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: items.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlantBillboard, {
		plant: p,
		def,
		texture
	}, p.uid)) });
}
function Plants() {
	const plants = useGardenStore((s) => s.plants);
	const byType = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const p of plants) {
			const list = map.get(p.plantId) ?? [];
			list.push(p);
			map.set(p.plantId, list);
		}
		return map;
	}, [plants]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: [...byType.entries()].map(([id, items]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlantLayer, {
		plantId: id,
		items
	}, id)) });
}
function SceneLights() {
	const nightMode = useGardenStore((s) => s.nightMode);
	const exposure = useGardenStore((s) => s.exposure);
	const bgColor = useGardenStore((s) => s.bgColor);
	const { gl, scene } = useThree();
	(0, import_react.useEffect)(() => {
		gl.toneMapping = 4;
		gl.toneMappingExposure = nightMode ? .35 + exposure * .5 : 1.05;
	}, [
		gl,
		nightMode,
		exposure
	]);
	(0, import_react.useEffect)(() => {
		scene.background = new Color(nightMode ? "#0c1018" : bgColor);
	}, [
		scene,
		nightMode,
		bgColor
	]);
	if (nightMode) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ambientLight", {
			intensity: .15,
			color: "#6a7a9a"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("directionalLight", {
			position: [
				8,
				18,
				6
			],
			intensity: .12,
			color: "#a8b8e0"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("hemisphereLight", { args: [
			"#1a2030",
			"#050608",
			.4
		] })
	] });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ambientLight", {
			intensity: .85,
			color: "#fff8f0"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("directionalLight", {
			position: [
				12,
				20,
				8
			],
			intensity: .65,
			color: "#fff5e8"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("hemisphereLight", { args: [
			"#e8f0ff",
			"#d4c4a8",
			.55
		] })
	] });
}
function SceneContent() {
	const placeAt = useGardenStore((s) => s.placeAt);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SceneLights, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GroundPlane, { onPlace: placeAt }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plants, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GhostPreview, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OrbitControls, {
			makeDefault: true,
			enableDamping: true,
			dampingFactor: .08,
			minPolarAngle: .15,
			maxPolarAngle: Math.PI / 2 - .05,
			minDistance: 3,
			maxDistance: 42,
			enablePan: true,
			mouseButtons: {
				LEFT: MOUSE.ROTATE,
				MIDDLE: MOUSE.DOLLY,
				RIGHT: MOUSE.PAN
			},
			touches: {
				ONE: TOUCH.ROTATE,
				TWO: TOUCH.DOLLY_PAN
			}
		})
	] });
}
function GardenCanvas() {
	(0, import_react.useEffect)(() => {}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Canvas, {
		className: "h-full w-full touch-none",
		dpr: [1, 1.75],
		camera: {
			position: [
				8,
				10,
				14
			],
			fov: 42,
			near: .1,
			far: 200
		},
		gl: {
			antialias: true,
			alpha: false,
			powerPreference: "high-performance"
		},
		onCreated: ({ gl }) => {
			gl.setClearColor("#f4efe6");
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
			fallback: null,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SceneContent, {})
		})
	});
}
//#endregion
export { GardenCanvas };
