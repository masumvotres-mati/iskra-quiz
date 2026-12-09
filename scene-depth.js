"use strict";

const SceneDepth = (() => {
  function matrix(node, root = node.ownerSVGElement) {
    let result = new DOMMatrix();
    for (let part = node; part && part !== root; part = part.parentElement) {
      const local = part.transform?.baseVal.consolidate()?.matrix;
      if (local) result = new DOMMatrix([local.a, local.b, local.c, local.d, local.e, local.f]).multiply(result);
    }
    return result;
  }
  function ramp(point, from, to, width, heights, slope) {
    const along = [to[0] - from[0], to[1] - from[1]], across = [width / 2, width * slope / 2];
    const det = along[0] * across[1] - along[1] * across[0];
    if (Math.abs(det) < .001) throw new Error("Nieprawidłowa geometria podestu.");
    const offset = point.map((n, i) => n - from[i]);
    const t = (offset[0] * across[1] - offset[1] * across[0]) / det;
    const side = (along[0] * offset[1] - along[1] * offset[0]) / det;
    return t >= -.015 && t <= 1.015 && Math.abs(side) <= 1.05
      ? heights[0] + (heights[1] - heights[0]) * Math.max(0, Math.min(1, t)) : undefined;
  }
  function contains(point, polygon) {
    let inside = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
      const a = polygon[i], b = polygon[j];
      if ((a[1] > point[1]) !== (b[1] > point[1]) &&
          point[0] < (b[0] - a[0]) * (point[1] - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
    }
    return inside;
  }
  function volume(entry, slope) {
    const height = entry.height || 0, [x, y] = entry.anchor;
    const u = ((y + height) / slope + x) / 2, v = ((y + height) / slope - x) / 2;
    const [width, depth] = entry.footprint || [8, 8];
    const across = Math.max(12, entry.visualWidth / 2 || (width + depth) / 2);
    const spread = (width + depth) * slope / 2;
    return { ...entry, depth: y + height, min: [u - width / 2, v - depth / 2, height],
      max: [u + width / 2, v + depth / 2, height + (entry.size || 1)],
      bounds: [x - across - 3, y - spread - (entry.size || 1) - 3, x + across + 3, y + spread + 3] };
  }
  function sort(layer, entries, slope) {
    const items = entries.filter((entry) => entry.node.parentNode === layer).map((entry) => volume(entry, slope));
    const byId = new Map(items.map((entry) => [entry.id, entry]));
    const edges = new Map(items.map((entry) => [entry.id, new Set()]));
    const incoming = new Map(items.map((entry) => [entry.id, 0]));
    const conflicts = [];
    function reaches(from, to, seen = new Set()) {
      if (from === to) return true;
      if (seen.has(from)) return false;
      seen.add(from);
      return [...edges.get(from)].some((next) => reaches(next, to, seen));
    }
    function edge(from, to, explicit) {
      if (from === to || !byId.has(from) || !byId.has(to) || edges.get(from).has(to)) return;
      if (reaches(to, from)) {
        if (explicit) throw new Error(`Sprzeczne podpory sceny: ${from}, ${to}.`);
        conflicts.push([from, to]);
        return;
      }
      edges.get(from).add(to); incoming.set(to, incoming.get(to) + 1);
    }
    for (const entry of items) for (const support of entry.after || []) edge(support, entry.id, true);
    const behind = (a, b) => a.max.some((value, i) => value <= b.min[i] + .05);
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
      const a = items[i], b = items[j];
      if (a.node.style.display === "none" || b.node.style.display === "none" ||
          a.bounds[2] <= b.bounds[0] || b.bounds[2] <= a.bounds[0] ||
          a.bounds[3] <= b.bounds[1] || b.bounds[3] <= a.bounds[1]) continue;
      const ab = behind(a, b), ba = behind(b, a);
      if (ab !== ba) edge(ab ? a.id : b.id, ab ? b.id : a.id, false);
    }
    const remaining = new Set(items.map((entry) => entry.id)), ordered = [];
    while (remaining.size) {
      const next = [...remaining].map((id) => byId.get(id)).filter((entry) => incoming.get(entry.id) === 0)
        .sort((a, b) => a.depth - b.depth || a.id.localeCompare(b.id))[0];
      if (!next) throw new Error("Nie można uporządkować podpór sceny.");
      ordered.push(next.node); remaining.delete(next.id);
      for (const id of edges.get(next.id)) incoming.set(id, incoming.get(id) - 1);
    }
    layer.dataset.occlusionConflicts = String(conflicts.length);
    layer.sceneOcclusionConflicts = conflicts;
    ordered.forEach((node, index) => {
      if (layer.children[index] !== node) layer.insertBefore(node, layer.children[index] || null);
    });
  }
  return { matrix, ramp, contains, sort };
})();
