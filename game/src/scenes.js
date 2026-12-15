// scenes.js — the twelve archipelago scenes of Dua Cermin Nusantara.
// Each scene names its landmark painter, its sky-to-ground palette, the
// prop kinds that populate it, and how many differences hide in it.
// Difference counts rise 7 to 11 across the campaign and sum to 108.
"use strict";
var DC = window.DC || (window.DC = {});

DC.SCENES = [
  { id: "borobudur", name: "Borobudur at Dawn", place: "Magelang, Java",
    landmark: "borobudur", diffs: 7, time: 150,
    sky: ["#2b1b4d", "#7a3b69", "#e88a4e"], far: "#4a2c5a", mid: "#5d7a4a",
    ground: "#3f6038", water: null, sun: "#ffd98a", sunX: 0.78, sunY: 0.30,
    props: ["tree", "lantern", "bird", "flower", "stone", "kite", "flag"],
    blurb: "Nine terraces of stone, seventy-two latticed stupas, one quiet dawn." },
  { id: "bali", name: "Bali Rice Terraces", place: "Tegallalang, Bali",
    landmark: "terraces", diffs: 7, time: 150,
    sky: ["#1d3a5f", "#3f7f8c", "#f2c879"], far: "#2e5d50", mid: "#57a04b",
    ground: "#79b84f", water: "#bfe3d8", sun: "#ffe9a8", sunX: 0.18, sunY: 0.24,
    props: ["palm", "bird", "flower", "umbrella", "kite", "lantern", "flag"],
    blurb: "Mirror paddies step down the hill below the split gate." },
  { id: "batik", name: "Batik Market Morning", place: "Solo, Java",
    landmark: "market", diffs: 8, time: 165,
    sky: ["#3a2358", "#96506b", "#f4a259"], far: "#5a3550", mid: "#7a4a3a",
    ground: "#6b4a35", water: null, sun: "#ffdf9e", sunX: 0.85, sunY: 0.22,
    props: ["stall", "umbrella", "lantern", "flag", "flower", "drum", "bird"],
    blurb: "Mega mendung cloth, brass lamps and coffee steam over the stalls." },
  { id: "prau", name: "Prau Harbour", place: "Sunda Kelapa, Jakarta",
    landmark: "harbour", diffs: 8, time: 165,
    sky: ["#14264a", "#2e5f7a", "#e9b872"], far: "#274b63", mid: "#2f6f6a",
    ground: "#7a5c3e", water: "#2a7f8f", sun: "#ffd98a", sunX: 0.50, sunY: 0.26,
    props: ["boat", "lantern", "bird", "flag", "kite", "stone", "flower"],
    blurb: "Tall-masted pinisi schooners lean over the old harbour water." },
  { id: "toba", name: "Lake Toba Mirror", place: "Samosir, Sumatra",
    landmark: "toba", diffs: 9, time: 180,
    sky: ["#1b2a52", "#4a6fa5", "#f0c987"], far: "#33506e", mid: "#3d6b52",
    ground: "#4a7a4f", water: "#3d84a8", sun: "#ffe4a3", sunX: 0.24, sunY: 0.28,
    props: ["boat", "tree", "bird", "flower", "lantern", "house", "kite"],
    blurb: "A lake inside a volcano, an island inside the lake." },
  { id: "wayang", name: "Wayang Night Stage", place: "Yogyakarta, Java",
    landmark: "wayang", diffs: 9, time: 180,
    sky: ["#120e2e", "#33255e", "#8c4a6b"], far: "#241a45", mid: "#3a2a55",
    ground: "#2e2145", water: null, sun: "#f7ecd2", sunX: 0.82, sunY: 0.18,
    props: ["lantern", "drum", "flag", "flower", "tree", "bird", "stone"],
    blurb: "The dalang lifts the gunungan; the gamelan begins to breathe." },
  { id: "komodo", name: "Komodo Shore", place: "Rinca, Flores",
    landmark: "komodo", diffs: 9, time: 180,
    sky: ["#274b73", "#5f9ea6", "#f6d492"], far: "#7a8a5a", mid: "#a8a05e",
    ground: "#c9b078", water: "#35a3a5", sun: "#fff0b0", sunX: 0.70, sunY: 0.20,
    props: ["dragon", "palm", "boat", "bird", "stone", "flower", "flag"],
    blurb: "Dragons doze on the warm sand between the lontar palms." },
  { id: "bromo", name: "Bromo Ash Sea", place: "East Java",
    landmark: "bromo", diffs: 10, time: 195,
    sky: ["#2a183f", "#8c4460", "#f2994a"], far: "#5a3a52", mid: "#6e5560",
    ground: "#8a7a72", water: null, sun: "#ffb35c", sunX: 0.30, sunY: 0.34,
    props: ["stone", "tree", "bird", "lantern", "flag", "flower", "kite"],
    blurb: "A smoking crater in a sea of ash, watched by Mount Batok." },
  { id: "prambanan", name: "Prambanan Spires", place: "Sleman, Java",
    landmark: "prambanan", diffs: 10, time: 195,
    sky: ["#1e2c55", "#6b4a7a", "#eda35e"], far: "#43355e", mid: "#4f6b45",
    ground: "#3d5c3a", water: null, sun: "#ffd98a", sunX: 0.14, sunY: 0.30,
    props: ["tree", "lantern", "bird", "flower", "stone", "flag", "kite"],
    blurb: "Trimurti towers rise like stone flames over the plain." },
  { id: "rajaampat", name: "Raja Ampat Karsts", place: "West Papua",
    landmark: "karst", diffs: 10, time: 195,
    sky: ["#173a5e", "#3d8fa8", "#f2d492"], far: "#2e6b5e", mid: "#3d8a5f",
    ground: "#e3d3a0", water: "#2fa8b8", sun: "#fff0b0", sunX: 0.62, sunY: 0.22,
    props: ["boat", "palm", "bird", "flower", "stone", "kite", "flag"],
    blurb: "Mushroom islands stand in water the colour of bottled light." },
  { id: "toraja", name: "Tongkonan Roofs", place: "Tana Toraja, Sulawesi",
    landmark: "toraja", diffs: 10, time: 195,
    sky: ["#2c2a55", "#7a5570", "#f0b27a"], far: "#3d4a5e", mid: "#4f7a4a",
    ground: "#5d8a4f", water: null, sun: "#ffe0a0", sunX: 0.88, sunY: 0.26,
    props: ["house", "tree", "flag", "flower", "lantern", "bird", "drum"],
    blurb: "Boat-shaped roofs ride the mist above the rice fields." },
  { id: "malioboro", name: "Malioboro Lamps", place: "Yogyakarta, Java",
    landmark: "street", diffs: 11, time: 210,
    sky: ["#191338", "#4a2f63", "#c96f4a"], far: "#2e2148", mid: "#453058",
    ground: "#3a2c4a", water: null, sun: "#f7ecd2", sunX: 0.10, sunY: 0.16,
    props: ["lantern", "stall", "umbrella", "flag", "flower", "drum", "bird"],
    blurb: "A thousand lamps, angkringan steam, and the evening crowd." }
];

DC.DIFFICULTIES = [
  { id: "relaxed", name: "Relaxed", timeMul: 0, hints: 5, hitR: 44,
    note: "No clock. Five hints. A gentle hunt." },
  { id: "classic", name: "Classic", timeMul: 1, hints: 3, hitR: 38,
    note: "The scene clock, three hints, wrong clicks cost 5s." },
  { id: "expert", name: "Expert", timeMul: 0.62, hints: 2, hitR: 30,
    note: "A short clock, two hints, a tighter mark." }
];

DC.totalDifferences = function () {
  var sum = 0;
  for (var i = 0; i < DC.SCENES.length; i++) sum += DC.SCENES[i].diffs;
  return sum;
};

// Deterministic seeded random so both panels — and every screenshot —
// agree prop for prop. Same seed, same scene, every run.
DC.seededRandom = function (seed) {
  var s = seed >>> 0;
  return function () {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
};

DC.sceneSeed = function (sceneIndex) {
  return 20261215 + sceneIndex * 7919;
};
