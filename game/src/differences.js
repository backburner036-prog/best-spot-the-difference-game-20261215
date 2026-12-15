// differences.js — chooses which props differ between the two panels
// and how. Six difference types, spread across the picture so the hunt
// covers sky, landmark and ground: vanish, recolor, shift, resize,
// lamp (lit <-> dark) and flip. Fair but not obvious: a changed prop
// keeps its place in the scene's own palette and clutter.
"use strict";
var DC = window.DC || (window.DC = {});

DC.DIFF_TYPES = [
  { id: "vanish",  name: "Vanished",     hint: "something that was there is gone" },
  { id: "recolor", name: "Recoloured",   hint: "the same thing, a different colour" },
  { id: "shift",   name: "Shifted",      hint: "it moved a step sideways" },
  { id: "resize",  name: "Resized",      hint: "it grew, or it shrank" },
  { id: "lamp",    name: "Lamp toggled", hint: "a light went out, or came on" },
  { id: "flip",    name: "Turned round", hint: "it now faces the other way" }
];

var KIND_NOUN = {
  tree: "tree", palm: "palm", lantern: "lantern", bird: "bird",
  kite: "kite", flag: "flag", flower: "flower", stone: "stone",
  boat: "boat sail", stall: "market stall", umbrella: "umbrella",
  drum: "gamelan drum", house: "house roof", dragon: "dragon"
};

// Picks `scene.diffs` props spread over the panel: the prop list is
// sorted by height, so stepping through it in strides samples sky,
// middle and ground alike. Returns difference records with the panel
// coordinates a click must land near.
DC.chooseDifferences = function (scene, sceneIndex, props) {
  var rand = DC.seededRandom(DC.sceneSeed(sceneIndex) + 101);
  var chosen = [];
  var used = {};
  var guard = 0;
  while (chosen.length < scene.diffs && guard < 400) {
    guard++;
    var idx = Math.floor(rand() * props.length);
    if (used[idx]) continue;
    var p = props[idx];
    var tooClose = false;
    for (var i = 0; i < chosen.length; i++) {
      var q = props[chosen[i].propIndex];
      var dx = p.x - q.x, dy = p.y - q.y;
      if (dx * dx + dy * dy < 95 * 95) { tooClose = true; break; }
    }
    if (tooClose) continue;
    used[idx] = true;
    var type = DC.DIFF_TYPES[chosen.length % DC.DIFF_TYPES.length];
    if (type.id === "lamp" && p.kind !== "lantern" && p.kind !== "house") {
      type = DC.DIFF_TYPES[1]; // recolor stands in where no lamp burns
    }
    if (type.id === "flip" && (p.kind === "flower" || p.kind === "stone" ||
        p.kind === "drum" || p.kind === "lantern")) {
      type = DC.DIFF_TYPES[3]; // resize stands in for symmetric props
    }
    chosen.push({
      propIndex: idx,
      type: type.id,
      typeName: type.name,
      x: p.x, y: p.y,
      label: "the " + (KIND_NOUN[p.kind] || p.kind) + " " +
        { vanish: "vanished", recolor: "changed colour",
          shift: "shifted sideways", resize: "changed size",
          lamp: p.lit ? "went dark" : "lit up",
          flip: "turned round" }[type.id],
      found: false
    });
  }
  return chosen;
};

// The right panel's version of a prop: mutated when it carries a
// difference, itself otherwise, null when it vanished.
DC.mutatedProp = function (differences, prop, index) {
  for (var i = 0; i < differences.length; i++) {
    var d = differences[i];
    if (d.propIndex !== index) continue;
    var p = { kind: prop.kind, x: prop.x, y: prop.y, size: prop.size,
      color: prop.color, flip: prop.flip, lit: prop.lit };
    if (d.type === "vanish") return null;
    if (d.type === "recolor") {
      var at = DC.PROP_COLORS.indexOf(prop.color);
      p.color = DC.PROP_COLORS[(at + 4) % DC.PROP_COLORS.length];
    } else if (d.type === "shift") {
      p.x = prop.x + (prop.x < 300 ? 34 : -34);
      d.x = prop.x; // the ring sits between the two positions
    } else if (d.type === "resize") {
      p.size = Math.round(prop.size * 1.75);
    } else if (d.type === "lamp") {
      p.lit = !prop.lit;
    } else if (d.type === "flip") {
      p.flip = -prop.flip;
    }
    return p;
  }
  return prop;
};

DC.remainingCount = function (differences) {
  var left = 0;
  for (var i = 0; i < differences.length; i++) {
    if (!differences[i].found) left++;
  }
  return left;
};

// Nearest unfound difference within `radius` of a panel point, or null.
DC.differenceAt = function (differences, x, y, radius) {
  var best = null, bestDist = radius * radius;
  for (var i = 0; i < differences.length; i++) {
    var d = differences[i];
    if (d.found) continue;
    var dx = x - d.x, dy = y - d.y;
    var dist = dx * dx + dy * dy;
    if (dist <= bestDist) { best = d; bestDist = dist; }
  }
  return best;
};
