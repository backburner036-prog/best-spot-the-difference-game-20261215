// Differences: six ways the right-hand mirror quietly lies. Each scene picks
// well-spaced props and mutates one aspect — gone, recoloured, shifted,
// resized, lamp toggled, or flipped — never a floating sticker.
(function () {
  'use strict';
  var DC = window.DC = window.DC || {};

  DC.DIFF_TYPES = [
    { id: 'vanish',  label: 'Vanished',     blurb: 'A prop is simply gone' },
    { id: 'recolor', label: 'Recoloured',   blurb: 'Same prop, new colour' },
    { id: 'shift',   label: 'Shifted',      blurb: 'It slid sideways' },
    { id: 'resize',  label: 'Resized',      blurb: 'Bigger or smaller' },
    { id: 'lamp',    label: 'Lamp toggled', blurb: 'Lit becomes dark' },
    { id: 'flip',    label: 'Flipped',      blurb: 'It faces the other way' }
  ];

  // Which props can carry which lie convincingly.
  var SUITS = {
    vanish:  null, // anything can disappear
    recolor: ['kite', 'flag', 'flower', 'umbrella', 'stall', 'lantern', 'boat', 'house'],
    shift:   ['bird', 'kite', 'boat', 'komodo', 'lantern', 'flower', 'rock'],
    resize:  ['tree', 'palm', 'rock', 'flower', 'umbrella', 'gong', 'house', 'komodo'],
    lamp:    ['lantern', 'gong', 'house'],
    flip:    ['bird', 'kite', 'boat', 'flag', 'komodo', 'palm']
  };

  function clone(p) {
    return { type: p.type, x: p.x, y: p.y, s: p.s, color: p.color,
             flip: p.flip, lit: p.lit, phase: p.phase };
  }

  // Apply one mutation to a cloned prop; returns the click target centre
  // (midpoint for a shift, so either picture can be clicked fairly).
  function mutate(prop, type, rand) {
    var target = { x: prop.x, y: prop.y };
    if (type === 'vanish') prop.gone = true;
    else if (type === 'recolor') {
      var others = DC.PALETTE.filter(function (col) { return col !== prop.color; });
      prop.color = others[Math.floor(rand() * others.length)];
    } else if (type === 'shift') {
      var dx = (prop.x < 300 ? 1 : -1) * (40 + rand() * 14);
      target.x = prop.x + dx / 2; prop.x += dx;
    } else if (type === 'resize') prop.s *= (rand() < 0.5 ? 1.6 : 0.58);
    else if (type === 'lamp') prop.lit = !prop.lit;
    else if (type === 'flip') prop.flip = -prop.flip;
    return target;
  }

  // Build one scene: left props, right props (mutated clones), diff list.
  DC.buildScene = function (scene) {
    var rand = DC.rng(scene.seed * 7 + 13);
    var left = DC.makeProps(scene);
    var right = left.map(clone);
    var diffs = [], used = [];

    // Rotate through the six lie types so every scene shows variety.
    var order = DC.DIFF_TYPES.map(function (d) { return d.id; });
    var start = Math.floor(rand() * order.length);
    order = order.slice(start).concat(order.slice(0, start));

    for (var i = 0; i < scene.diffs; i++) {
      var type = order[i % order.length];
      var suits = SUITS[type];
      var candidates = left.map(function (p, idx) { return idx; }).filter(function (idx) {
        if (used.indexOf(idx) >= 0) return false;
        if (suits && suits.indexOf(left[idx].type) < 0) return false;
        return diffs.every(function (d) {
          var dx = d.x - left[idx].x, dy = d.y - left[idx].y;
          return dx * dx + dy * dy > 96 * 96;
        });
      });
      if (!candidates.length) { // relax: any unused prop, any type fallback
        candidates = left.map(function (p, idx) { return idx; })
          .filter(function (idx) { return used.indexOf(idx) < 0; });
        type = 'vanish';
      }
      var pick = candidates[Math.floor(rand() * candidates.length)];
      used.push(pick);
      var target = mutate(right[pick], type, rand);
      diffs.push({ index: i, propIndex: pick, type: type, propType: left[pick].type,
                   x: target.x, y: target.y });
    }
    return { scene: scene, left: left, right: right, diffs: diffs };
  };
})();
