import { i as __toESM } from "../_runtime.mjs";
import { v as require_jsx_runtime, y as require_react } from "../_libs/@react-three/drei+[...].mjs";
import { t as create } from "../_libs/zustand.mjs";
import { a as Trash2, c as Settings2, d as Leaf, f as Flower2, i as Trees, l as PanelLeft, m as ChevronDown, n as Undo2, o as Sun, p as Cloud, s as Sprout, t as X, u as Moon } from "../_libs/lucide-react.mjs";
import { t as clsx } from "../_libs/clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-C-5witnb.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var __defProp = Object.defineProperty;
var __exportAll = (all, no_symbols) => {
	let target = {};
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
	if (!no_symbols) __defProp(target, Symbol.toStringTag, { value: "Module" });
	return target;
};
var PLANT_CATALOG = [
	{
		id: "flower_marigold",
		name: "Marigold",
		nameZh: "金盏花",
		category: "flower",
		src: "/plants/flower_marigold.png",
		defaultScale: 1.4,
		aspect: 343 / 512,
		sways: true,
		glow: [
			1,
			.55,
			.1
		]
	},
	{
		id: "flower_peony",
		name: "Peony",
		nameZh: "牡丹",
		category: "flower",
		src: "/plants/flower_peony.png",
		defaultScale: 1.5,
		aspect: 338 / 512,
		sways: true,
		glow: [
			1,
			.65,
			.75
		]
	},
	{
		id: "flower_delphinium",
		name: "Delphinium",
		nameZh: "飞燕草",
		category: "flower",
		src: "/plants/flower_delphinium.png",
		defaultScale: 1.8,
		aspect: 343 / 512,
		sways: true,
		glow: [
			.45,
			.55,
			1
		]
	},
	{
		id: "flower_lavender",
		name: "Lavender",
		nameZh: "薰衣草",
		category: "flower",
		src: "/plants/flower_lavender.png",
		defaultScale: 1.3,
		aspect: 343 / 512,
		sways: true,
		glow: [
			.7,
			.45,
			1
		]
	},
	{
		id: "flower_dandelion",
		name: "Dandelion",
		nameZh: "蒲公英",
		category: "flower",
		src: "/plants/flower_dandelion.png",
		defaultScale: 1.4,
		aspect: 334 / 511,
		sways: true,
		glow: [
			.95,
			.95,
			.85
		]
	},
	{
		id: "flower_buttercup",
		name: "Buttercup",
		nameZh: "毛茛",
		category: "flower",
		src: "/plants/flower_buttercup.png",
		defaultScale: 1.35,
		aspect: 303 / 512,
		sways: true,
		glow: [
			1,
			.85,
			.2
		]
	},
	{
		id: "flower_cosmos",
		name: "Cosmos",
		nameZh: "波斯菊",
		category: "flower",
		src: "/plants/flower_cosmos.png",
		defaultScale: 1.55,
		aspect: 343 / 512,
		sways: true,
		glow: [
			1,
			.45,
			.5
		]
	},
	{
		id: "flower_hydrangea",
		name: "Hydrangea",
		nameZh: "绣球",
		category: "flower",
		src: "/plants/flower_hydrangea.png",
		defaultScale: 1.45,
		aspect: 359 / 512,
		sways: true,
		glow: [
			.55,
			.7,
			1
		]
	},
	{
		id: "flower_daisy",
		name: "Daisy",
		nameZh: "雏菊",
		category: "flower",
		src: "/plants/flower_daisy.png",
		defaultScale: 1.4,
		aspect: 351 / 512,
		sways: true,
		glow: [
			.95,
			.95,
			.8
		]
	},
	{
		id: "grass_tuft",
		name: "Grass",
		nameZh: "青草",
		category: "grass",
		src: "/plants/grass_tuft.png",
		defaultScale: .7,
		aspect: 395 / 512,
		sways: true,
		glow: [
			.3,
			.6,
			.35
		]
	},
	{
		id: "fern",
		name: "Fern",
		nameZh: "蕨类",
		category: "grass",
		src: "/plants/fern.png",
		defaultScale: .9,
		aspect: 337 / 511,
		sways: true,
		glow: [
			.35,
			.65,
			.4
		]
	},
	{
		id: "tree_maple",
		name: "Maple",
		nameZh: "红枫",
		category: "tree",
		src: "/plants/tree_maple.png",
		defaultScale: 4.2,
		aspect: 384 / 512,
		sways: false,
		glow: [
			.9,
			.35,
			.15
		]
	},
	{
		id: "tree_green",
		name: "Oak",
		nameZh: "绿树",
		category: "tree",
		src: "/plants/tree_green.png",
		defaultScale: 4,
		aspect: 381 / 512,
		sways: false,
		glow: [
			.4,
			.7,
			.35
		]
	},
	{
		id: "cloud_pink",
		name: "Pink Cloud",
		nameZh: "粉云",
		category: "cloud",
		src: "/plants/cloud_pink.png",
		defaultScale: 5.5,
		aspect: 512 / 320,
		sways: false,
		glow: [
			1,
			.7,
			.8
		]
	},
	{
		id: "cloud_white",
		name: "Soft Cloud",
		nameZh: "白云",
		category: "cloud",
		src: "/plants/cloud_white.png",
		defaultScale: 5,
		aspect: 512 / 262,
		sways: false,
		glow: [
			.85,
			.9,
			1
		]
	}
];
var CATEGORIES = [
	{
		id: "flower",
		label: "Flowers",
		labelZh: "花卉"
	},
	{
		id: "grass",
		label: "Foliage",
		labelZh: "草木"
	},
	{
		id: "tree",
		label: "Trees",
		labelZh: "树木"
	},
	{
		id: "cloud",
		label: "Clouds",
		labelZh: "云朵"
	}
];
function getPlant(id) {
	return PLANT_CATALOG.find((p) => p.id === id);
}
function plantsByCategory(category) {
	return PLANT_CATALOG.filter((p) => p.category === category);
}
var uidCounter = 0;
function nextUid() {
	uidCounter += 1;
	return `p-${uidCounter}-${Math.random().toString(36).slice(2, 7)}`;
}
function defaultsForCategory(category) {
	switch (category) {
		case "flower": return {
			size: 1.4,
			count: 12,
			scatter: 2.5,
			height: 0
		};
		case "grass": return {
			size: .65,
			count: 28,
			scatter: 3.5,
			height: 0
		};
		case "tree": return {
			size: 4,
			count: 3,
			scatter: 4,
			height: 0
		};
		case "cloud": return {
			size: 5,
			count: 1,
			scatter: 0,
			height: 6
		};
		default: return {
			size: 1.2,
			count: 10,
			scatter: 2,
			height: 0
		};
	}
}
function makePlant(plantId, x, z, scale, y = 0) {
	return {
		uid: nextUid(),
		plantId,
		x,
		y,
		z,
		scale,
		rotation: (Math.random() - .5) * .25,
		phase: Math.random() * Math.PI * 2
	};
}
function buildDemoGarden() {
	const plants = [];
	const addCluster = (plantId, cx, cz, n, radius, scale, y = 0) => {
		for (let i = 0; i < n; i++) {
			const a = Math.random() * Math.PI * 2;
			const r = Math.sqrt(Math.random()) * radius;
			plants.push(makePlant(plantId, cx + Math.cos(a) * r, cz + Math.sin(a) * r, scale * (.85 + Math.random() * .3), y));
		}
	};
	addCluster("grass_tuft", 0, 0, 40, 9, .55);
	addCluster("grass_tuft", 4, -3, 20, 5, .5);
	addCluster("fern", -3, 2, 12, 4, .75);
	addCluster("flower_marigold", .5, .5, 18, 2.2, 1.35);
	addCluster("flower_dandelion", 2.5, -1.5, 10, 1.8, 1.3);
	addCluster("flower_lavender", -2.5, 1.2, 14, 2, 1.2);
	addCluster("flower_delphinium", -1.5, -2.5, 10, 1.6, 1.6);
	addCluster("flower_cosmos", 3.5, 2, 12, 1.8, 1.4);
	addCluster("flower_peony", -3.5, -.5, 8, 1.4, 1.45);
	addCluster("flower_buttercup", 1.2, 3, 12, 1.5, 1.25);
	addCluster("flower_daisy", -.5, 3.5, 10, 1.6, 1.3);
	addCluster("flower_hydrangea", 4.5, -.5, 6, 1.2, 1.4);
	plants.push(makePlant("tree_maple", -7, -5, 4.2));
	plants.push(makePlant("tree_maple", -5.5, 6, 3.8));
	plants.push(makePlant("tree_green", 7, 4, 4));
	plants.push(makePlant("tree_green", 6.5, -6, 3.6));
	plants.push(makePlant("tree_maple", 2, 8, 3.5));
	plants.push(makePlant("cloud_pink", -2, -4, 5.5, 7.5));
	plants.push(makePlant("cloud_white", 5, 3, 4.8, 6.5));
	return plants;
}
var useGardenStore = create((set, get) => ({
	plants: [],
	history: [],
	selectedPlantId: PLANT_CATALOG[0].id,
	category: "flower",
	placeMode: true,
	selectMode: false,
	size: 1.4,
	count: 12,
	scatter: 2.5,
	height: 0,
	wind: .14,
	nightMode: false,
	glowIntensity: .35,
	exposure: .45,
	showGrid: true,
	showGround: true,
	bgColor: "#f4efe6",
	maxPlants: 4e3,
	lastToast: null,
	panelOpen: true,
	activeTab: "plants",
	seeded: false,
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
			height: d.height
		});
	},
	setCategory: (c) => {
		const first = PLANT_CATALOG.find((p) => p.category === c);
		if (!first) return;
		const d = defaultsForCategory(c);
		set({
			category: c,
			selectedPlantId: first.id,
			size: first.defaultScale,
			count: d.count,
			scatter: d.scatter,
			height: d.height
		});
	},
	setPlaceMode: (v) => set({
		placeMode: v,
		selectMode: v ? false : get().selectMode
	}),
	setSelectMode: (v) => set({
		selectMode: v,
		placeMode: v ? false : get().placeMode
	}),
	setSize: (v) => set({ size: v }),
	setCount: (v) => set({ count: Math.round(v) }),
	setScatter: (v) => set({ scatter: v }),
	setHeight: (v) => set({ height: v }),
	setWind: (v) => set({ wind: v }),
	setNightMode: (v) => set({ nightMode: v }),
	setGlowIntensity: (v) => set({ glowIntensity: v }),
	setExposure: (v) => set({ exposure: v }),
	setShowGrid: (v) => set({ showGrid: v }),
	setShowGround: (v) => set({ showGround: v }),
	setBgColor: (v) => set({ bgColor: v }),
	setPanelOpen: (v) => set({ panelOpen: v }),
	setActiveTab: (t) => set({ activeTab: t }),
	placeAt: (x, z) => {
		const { selectedPlantId, size, count, scatter, height, plants, maxPlants, history } = get();
		const room = maxPlants - plants.length;
		if (room <= 0) {
			set({ lastToast: `已达上限 ${maxPlants}` });
			return;
		}
		const n = Math.min(count, room);
		const batch = [];
		const ids = [];
		for (let i = 0; i < n; i++) {
			const angle = Math.random() * Math.PI * 2;
			const r = scatter > 0 ? Math.sqrt(Math.random()) * scatter : 0;
			const px = x + Math.cos(angle) * r;
			const pz = z + Math.sin(angle) * r;
			const scaleJitter = size * (.85 + Math.random() * .3);
			const uid = nextUid();
			ids.push(uid);
			batch.push({
				uid,
				plantId: selectedPlantId,
				x: px,
				y: height,
				z: pz,
				scale: scaleJitter,
				rotation: (Math.random() - .5) * .25,
				phase: Math.random() * Math.PI * 2
			});
		}
		const label = PLANT_CATALOG.find((p) => p.id === selectedPlantId)?.nameZh ?? "素材";
		set({
			plants: [...plants, ...batch],
			history: [...history, { ids }].slice(-80),
			lastToast: `已添加 ${label} × ${n}（共 ${plants.length + n}）`
		});
	},
	undo: () => {
		const { history, plants } = get();
		if (history.length === 0) return;
		const last = history[history.length - 1];
		const remove = new Set(last.ids);
		set({
			plants: plants.filter((p) => !remove.has(p.uid)),
			history: history.slice(0, -1),
			lastToast: `已撤销 ${last.ids.length} 个`
		});
	},
	clear: () => {
		set({
			plants: [],
			history: [],
			lastToast: "场景已清空"
		});
	},
	clearToast: () => set({ lastToast: null }),
	seedDemo: () => {
		if (get().seeded || get().plants.length > 0) return;
		const plants = buildDemoGarden();
		set({
			plants,
			seeded: true,
			lastToast: `示例花园已就绪（${plants.length} 株）`
		});
	}
}));
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
var categoryIcon = {
	flower: Flower2,
	grass: Leaf,
	tree: Trees,
	cloud: Cloud
};
function SliderRow({ label, value, min, max, step, onChange, display }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "flex flex-col gap-1.5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-baseline justify-between gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-xs font-medium text-ink-muted",
				children: label
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "font-mono text-xs tabular-nums text-ink-subtle",
				children: display ?? value.toFixed(step < 1 ? 2 : 0)
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			type: "range",
			min,
			max,
			step,
			value,
			onChange: (e) => onChange(Number(e.target.value)),
			className: "garden-slider"
		})]
	});
}
function PlantGrid() {
	const category = useGardenStore((s) => s.category);
	const selectedPlantId = useGardenStore((s) => s.selectedPlantId);
	const setSelectedPlantId = useGardenStore((s) => s.setSelectedPlantId);
	const items = plantsByCategory(category);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid grid-cols-3 gap-2 sm:grid-cols-4",
		children: items.map((p) => {
			const active = p.id === selectedPlantId;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => setSelectedPlantId(p.id),
				className: cn("group relative flex aspect-square flex-col items-center justify-end overflow-hidden rounded-xl border bg-paper-soft p-1.5 transition-all duration-200", active ? "border-sage shadow-soft ring-2 ring-sage/30" : "border-line hover:border-sage/50 hover:bg-paper"),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: p.src,
					alt: p.name,
					className: "h-[72%] w-full object-contain drop-shadow-sm transition-transform duration-200 group-hover:scale-105",
					draggable: false
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "mt-0.5 truncate text-[10px] font-medium text-ink-muted",
					children: p.nameZh
				})]
			}, p.id);
		})
	});
}
function ControlPanel() {
	const panelOpen = useGardenStore((s) => s.panelOpen);
	const setPanelOpen = useGardenStore((s) => s.setPanelOpen);
	const activeTab = useGardenStore((s) => s.activeTab);
	const setActiveTab = useGardenStore((s) => s.setActiveTab);
	const category = useGardenStore((s) => s.category);
	const setCategory = useGardenStore((s) => s.setCategory);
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
	const nightMode = useGardenStore((s) => s.nightMode);
	const setNightMode = useGardenStore((s) => s.setNightMode);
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
	(0, import_react.useEffect)(() => {
		if (!lastToast) return;
		const t = setTimeout(clearToast, 2200);
		return () => clearTimeout(t);
	}, [lastToast, clearToast]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "pointer-events-none absolute left-0 right-0 top-[var(--grok-banner-h,0px)] z-20 flex items-start justify-between gap-2 p-3 sm:p-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pointer-events-auto flex items-center gap-2 rounded-2xl border border-line bg-paper/90 px-3 py-2 shadow-soft backdrop-blur-md",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "flex h-8 w-8 items-center justify-center rounded-xl bg-sage/15 text-sage-deep",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sprout, {
						className: "h-4 w-4",
						strokeWidth: 1.75
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "leading-tight",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-semibold tracking-tight text-ink",
						children: "水彩花园"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[10px] text-ink-subtle",
						children: "Watercolor Garden"
					})]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pointer-events-auto flex items-center gap-1.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setNightMode(!nightMode),
					className: "flex h-10 w-10 items-center justify-center rounded-2xl border border-line bg-paper/90 text-ink shadow-soft backdrop-blur-md transition hover:bg-paper-soft",
					"aria-label": nightMode ? "日间模式" : "夜间模式",
					children: nightMode ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sun, {
						className: "h-4 w-4",
						strokeWidth: 1.75
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Moon, {
						className: "h-4 w-4",
						strokeWidth: 1.75
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setPanelOpen(!panelOpen),
					className: "flex h-10 w-10 items-center justify-center rounded-2xl border border-line bg-paper/90 text-ink shadow-soft backdrop-blur-md transition hover:bg-paper-soft md:hidden",
					"aria-label": "面板",
					children: panelOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
						className: "h-4 w-4",
						strokeWidth: 1.75
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PanelLeft, {
						className: "h-4 w-4",
						strokeWidth: 1.75
					})
				})]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
			className: cn("absolute z-30 flex flex-col border border-line bg-paper/95 shadow-panel backdrop-blur-xl transition-all duration-300 ease-out", "left-3 right-3 bottom-3 max-h-[58vh] rounded-3xl sm:left-4 sm:right-auto sm:bottom-4 sm:top-[calc(var(--grok-banner-h,0px)+4.5rem)] sm:max-h-none sm:w-[min(22rem,calc(100vw-2rem))] sm:rounded-[1.75rem]", panelOpen ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0 sm:pointer-events-none sm:-translate-x-3 sm:translate-y-0 sm:opacity-0"),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1 border-b border-line p-2",
					children: [[
						{
							id: "plants",
							label: "素材",
							icon: Flower2
						},
						{
							id: "place",
							label: "摆放",
							icon: Sprout
						},
						{
							id: "settings",
							label: "设置",
							icon: Settings2
						}
					].map((tab) => {
						const Icon = tab.icon;
						const on = activeTab === tab.id;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setActiveTab(tab.id),
							className: cn("flex flex-1 items-center justify-center gap-1.5 rounded-2xl px-2 py-2.5 text-xs font-medium transition", on ? "bg-ink text-paper" : "text-ink-muted hover:bg-paper-soft hover:text-ink"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
								className: "h-3.5 w-3.5",
								strokeWidth: 1.75
							}), tab.label]
						}, tab.id);
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setPanelOpen(false),
						className: "ml-0.5 hidden h-9 w-9 items-center justify-center rounded-2xl text-ink-subtle hover:bg-paper-soft hover:text-ink sm:flex",
						"aria-label": "收起",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
							className: "h-4 w-4 rotate-90",
							strokeWidth: 1.75
						})
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-h-0 flex-1 overflow-y-auto overscroll-contain p-3 sm:p-4",
					children: [
						activeTab === "plants" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col gap-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex flex-wrap gap-1.5",
									children: CATEGORIES.map((c) => {
										const Icon = categoryIcon[c.id];
										const on = category === c.id;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => setCategory(c.id),
											className: cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition", on ? "bg-sage/20 text-sage-deep ring-1 ring-sage/40" : "bg-paper-soft text-ink-muted hover:text-ink"),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
												className: "h-3.5 w-3.5",
												strokeWidth: 1.75
											}), c.labelZh]
										}, c.id);
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlantGrid, {}),
								selected && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-center text-[11px] text-ink-subtle",
									children: [
										"当前：",
										selected.nameZh,
										" · ",
										selected.name
									]
								})
							]
						}),
						activeTab === "place" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col gap-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex items-center justify-between gap-3 rounded-2xl border border-line bg-paper-soft px-3 py-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-sm font-medium text-ink",
										children: "开启摆放模式"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										role: "switch",
										"aria-checked": placeMode,
										onClick: () => setPlaceMode(!placeMode),
										className: cn("relative h-7 w-12 rounded-full transition", placeMode ? "bg-sage" : "bg-line-strong"),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn("absolute top-0.5 h-6 w-6 rounded-full bg-paper shadow transition", placeMode ? "left-[1.35rem]" : "left-0.5") })
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: undo,
										disabled: history.length === 0,
										className: "flex flex-1 items-center justify-center gap-1.5 rounded-2xl border border-line bg-paper-soft py-2.5 text-xs font-medium text-ink transition hover:bg-paper disabled:opacity-40",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Undo2, {
												className: "h-3.5 w-3.5",
												strokeWidth: 1.75
											}),
											"回退 (",
											history.length,
											")"
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: clear,
										disabled: plants.length === 0,
										className: "flex flex-1 items-center justify-center gap-1.5 rounded-2xl border border-line bg-paper-soft py-2.5 text-xs font-medium text-ink transition hover:bg-rose-soft disabled:opacity-40",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
											className: "h-3.5 w-3.5",
											strokeWidth: 1.75
										}), "清空"]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-col gap-3 rounded-2xl border border-line bg-paper-soft/60 p-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SliderRow, {
											label: "放置高度",
											value: height,
											min: 0,
											max: 12,
											step: .25,
											onChange: setHeight
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SliderRow, {
											label: "素材大小",
											value: size,
											min: .2,
											max: 10,
											step: .1,
											onChange: setSize
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SliderRow, {
											label: "每次数量",
											value: count,
											min: 1,
											max: 80,
											step: 1,
											onChange: setCount,
											display: String(count)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SliderRow, {
											label: "散布半径",
											value: scatter,
											min: 0,
											max: 12,
											step: .1,
											onChange: setScatter
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] leading-relaxed text-ink-subtle",
									children: "开启摆放后，在地面点击即可种植。单指旋转视角，双指缩放平移。"
								})
							]
						}),
						activeTab === "settings" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col gap-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-col gap-3 rounded-2xl border border-line bg-paper-soft/60 p-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-semibold uppercase tracking-wider text-ink-subtle",
										children: "动画"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SliderRow, {
										label: "风吹摆动",
										value: wind,
										min: 0,
										max: .6,
										step: .01,
										onChange: setWind
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-col gap-3 rounded-2xl border border-line bg-paper-soft/60 p-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-semibold uppercase tracking-wider text-ink-subtle",
											children: "夜间"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "flex items-center justify-between gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-sm text-ink",
												children: "启用夜间模式"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												role: "switch",
												"aria-checked": nightMode,
												onClick: () => setNightMode(!nightMode),
												className: cn("relative h-7 w-12 rounded-full transition", nightMode ? "bg-ink" : "bg-line-strong"),
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn("absolute top-0.5 h-6 w-6 rounded-full bg-paper shadow transition", nightMode ? "left-[1.35rem]" : "left-0.5") })
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SliderRow, {
											label: "花朵发光",
											value: glowIntensity,
											min: 0,
											max: 1,
											step: .01,
											onChange: setGlowIntensity
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SliderRow, {
											label: "场景曝光",
											value: exposure,
											min: 0,
											max: 1,
											step: .01,
											onChange: setExposure
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-col gap-3 rounded-2xl border border-line bg-paper-soft/60 p-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-semibold uppercase tracking-wider text-ink-subtle",
											children: "地面"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "flex items-center justify-between gap-3 text-sm text-ink",
											children: ["显示地面", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "checkbox",
												checked: showGround,
												onChange: (e) => setShowGround(e.target.checked),
												className: "h-4 w-4 accent-[var(--color-sage)]"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "flex items-center justify-between gap-3 text-sm text-ink",
											children: ["显示网格", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "checkbox",
												checked: showGrid,
												onChange: (e) => setShowGrid(e.target.checked),
												className: "h-4 w-4 accent-[var(--color-sage)]"
											})]
										})
									]
								})
							]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "border-t border-line px-4 py-2.5 text-center text-[11px] tabular-nums text-ink-subtle",
					children: [
						"场景素材 ",
						plants.length,
						" / ",
						maxPlants
					]
				})
			]
		}),
		!panelOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: () => setPanelOpen(true),
			className: "absolute bottom-4 left-4 z-20 hidden items-center gap-2 rounded-2xl border border-line bg-paper/90 px-3 py-2.5 text-xs font-medium text-ink shadow-soft backdrop-blur-md sm:flex",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PanelLeft, {
				className: "h-4 w-4",
				strokeWidth: 1.75
			}), "打开面板"]
		}),
		lastToast && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "pointer-events-none absolute bottom-[calc(env(safe-area-inset-bottom)+1rem)] left-1/2 z-40 -translate-x-1/2 sm:bottom-6",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-full border border-line bg-ink/90 px-4 py-2 text-xs font-medium text-paper shadow-soft backdrop-blur-md",
				children: lastToast
			})
		}),
		plants.length === 0 && placeMode && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "pointer-events-none absolute inset-x-0 top-1/2 z-10 -translate-y-1/2 text-center sm:pl-[min(22rem,calc(100vw-2rem))]",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mx-auto inline-block rounded-full border border-line bg-paper/80 px-4 py-2 text-sm text-ink-muted shadow-soft backdrop-blur-sm",
				children: "选择花卉，点击地面开始布置你的水彩花园"
			})
		})
	] });
}
function GardenApp() {
	const [ready, setReady] = (0, import_react.useState)(false);
	const [GardenCanvas, setGardenCanvas] = (0, import_react.useState)(null);
	const seedDemo = useGardenStore((s) => s.seedDemo);
	(0, import_react.useEffect)(() => {
		seedDemo();
	}, [seedDemo]);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		import("./GardenScene-CsscYNmt.mjs").then((mod) => {
			if (!cancelled) {
				setGardenCanvas(() => mod.GardenCanvas);
				setReady(true);
			}
		});
		return () => {
			cancelled = true;
		};
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative h-[100dvh] w-full overflow-hidden bg-paper",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "absolute inset-0",
			children: ready && GardenCanvas ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GardenCanvas, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex h-full w-full flex-col items-center justify-center gap-3 bg-paper",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-10 w-10 animate-pulse rounded-full bg-sage/25" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-ink-muted",
					children: "正在铺开画纸…"
				})]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ControlPanel, {})]
	});
}
var routes_exports = /* @__PURE__ */ __exportAll({ component: () => HomePage });
function HomePage() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GardenApp, {});
}
//#endregion
export { getPlant as i, useGardenStore as n, PLANT_CATALOG as r, routes_exports as t };
