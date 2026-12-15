// Dua Cermin Nusantara — scene catalogue: twelve postcards of the archipelago.
// Each scene carries its own dusk palette, landmark silhouette and prop mix;
// the difference count climbs 7 -> 11 so the hunt tightens as you travel east.
(function () {
  'use strict';
  var DC = window.DC = window.DC || {};

  // Panel geometry shared by paint, input and the autotest.
  DC.PANEL = { w: 600, h: 500, y: 118, leftX: 24, rightX: 656 };
  DC.W = 1280; DC.H = 720;

  DC.DIFFICULTIES = {
    relaxed: { label: 'Relaxed', time: 0, hints: 5, radius: 48, note: 'No timer, 5 hints' },
    classic: { label: 'Classic', time: 150, hints: 3, radius: 40, note: '150s, 3 hints' },
    expert:  { label: 'Expert',  time: 95,  hints: 2, radius: 30, note: '95s, 2 hints, tight clicks' }
  };

  // sky: [top, horizon]; far/mid: silhouette layers; ground/water: foreground.
  DC.SCENES = [
    { id: 'borobudur', name: 'Borobudur at Dawn', sub: 'Central Java', diffs: 7, seed: 1101,
      sky: ['#2b3a67', '#f2a65a'], far: '#4a4e7a', mid: '#3d5a4c', ground: '#2e4a38', water: null,
      landmark: 'borobudur', mix: ['tree', 'lantern', 'bird', 'flower', 'rock', 'flag', 'palm'] },
    { id: 'bali', name: 'Bali Rice Terraces', sub: 'Tegalalang Gate', diffs: 7, seed: 2202,
      sky: ['#1d5c63', '#f7d08a'], far: '#2e7d6b', mid: '#57a773', ground: '#3f8f5f', water: '#9fd8c9',
      landmark: 'bali', mix: ['palm', 'kite', 'bird', 'flower', 'lantern', 'flag', 'umbrella'] },
    { id: 'batik', name: 'Batik Market', sub: 'Solo Cloth Stalls', diffs: 8, seed: 3303,
      sky: ['#5b2a5e', '#f4a259'], far: '#6d3b63', mid: '#8a4b3a', ground: '#5e3a2e', water: null,
      landmark: 'market', mix: ['stall', 'umbrella', 'lantern', 'flag', 'flower', 'kite', 'bird'] },
    { id: 'prau', name: 'Prau Harbour', sub: 'Sunda Kelapa', diffs: 8, seed: 4404,
      sky: ['#274060', '#e8b04b'], far: '#33526e', mid: '#2a6f77', ground: '#7a5c3e', water: '#1f6f8b',
      landmark: 'harbour', mix: ['boat', 'bird', 'lantern', 'flag', 'rock', 'palm', 'kite'] },
    { id: 'toba', name: 'Lake Toba', sub: 'Samosir Island', diffs: 9, seed: 5505,
      sky: ['#35507a', '#f6c177'], far: '#47617f', mid: '#3e6b5e', ground: '#31594a', water: '#2e7fa8',
      landmark: 'toba', mix: ['house', 'boat', 'palm', 'bird', 'flower', 'lantern', 'rock'] },
    { id: 'wayang', name: 'Wayang Stage', sub: 'Gamelan Night', diffs: 9, seed: 6606,
      sky: ['#241a3f', '#8a4b6e'], far: '#38295c', mid: '#4a2f4f', ground: '#33241f', water: null,
      landmark: 'wayang', mix: ['gong', 'lantern', 'flag', 'flower', 'bird', 'kite', 'umbrella'] },
    { id: 'komodo', name: 'Komodo Island', sub: 'Dry Savanna Hills', diffs: 9, seed: 7707,
      sky: ['#7a3b2e', '#f2c14e'], far: '#9c6642', mid: '#b0894a', ground: '#8a6d3b', water: '#3a9db5',
      landmark: 'komodo', mix: ['komodo', 'rock', 'tree', 'bird', 'flower', 'flag', 'palm'] },
    { id: 'bromo', name: 'Mount Bromo', sub: 'Sea of Sand', diffs: 10, seed: 8808,
      sky: ['#3a2b52', '#e76f51'], far: '#5c4468', mid: '#6e5648', ground: '#4c3a34', water: null,
      landmark: 'bromo', mix: ['rock', 'tree', 'lantern', 'bird', 'flag', 'flower', 'kite'] },
    { id: 'prambanan', name: 'Prambanan Spires', sub: 'Yogyakarta', diffs: 10, seed: 9909,
      sky: ['#2e4057', '#f0a868'], far: '#46586e', mid: '#3f6250', ground: '#2f4f3e', water: null,
      landmark: 'prambanan', mix: ['tree', 'lantern', 'bird', 'flower', 'flag', 'rock', 'palm'] },
    { id: 'rajaampat', name: 'Raja Ampat', sub: 'Karst Lagoon', diffs: 10, seed: 10110,
      sky: ['#14546e', '#a8e0d0'], far: '#1f7a6d', mid: '#2a9d7a', ground: '#e8d8a8', water: '#17a2b8',
      landmark: 'rajaampat', mix: ['boat', 'palm', 'bird', 'rock', 'flower', 'kite', 'lantern'] },
    { id: 'toraja', name: 'Tongkonan Roofs', sub: 'Tana Toraja', diffs: 10, seed: 11111,
      sky: ['#4a3a5e', '#f2b879'], far: '#5e527a', mid: '#4f7259', ground: '#3d5c44', water: null,
      landmark: 'toraja', mix: ['house', 'tree', 'flag', 'flower', 'lantern', 'bird', 'rock'] },
    { id: 'malioboro', name: 'Malioboro Night', sub: 'Yogyakarta Street', diffs: 11, seed: 12112,
      sky: ['#1f2a4d', '#c96f4a'], far: '#2f3a63', mid: '#54405a', ground: '#3a3348', water: null,
      landmark: 'malioboro', mix: ['lantern', 'stall', 'umbrella', 'flag', 'bird', 'flower', 'kite'] }
  ];

  DC.totalDifferences = function () {
    return DC.SCENES.reduce(function (sum, s) { return sum + s.diffs; }, 0);
  };
})();
