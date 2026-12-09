"use strict";

const SceneStyle = (() => {
  const installed = new WeakMap();
  const palettes = {
    wood: ["#ae7a44", "#dbac6f", "#f3cf8f"], stone: ["#ad996c", "#d8c698", "#eee0b4"],
    earth: ["#89633e", "#b38b5b", "#d4b481"], interior: ["#493b2b", "#68513b", "#927049"],
    green: ["#598f43", "#7fbb5a", "#a8d875"], water: ["#3f8dc6", "#73b8f0", "#b7e0fa"],
    glass: ["#5caaa9", "#9bdcd7", "#d1eee4"], yellow: ["#d9d97b", "#ffff99", "#ffffc0"],
    coral: ["#bd775b", "#e9a079", "#f5c29b"], gray: ["#646e65", "#92998d", "#bfc4b0"],
    red: ["#a95b3b", "#d57f5b", "#edb27f"],
  };
  function face(material, light) {
    return palettes[material][light < .48 ? 0 : light > .83 ? 2 : 1];
  }
  function color(value, material) {
    if (!value || ["none", "transparent", "currentColor"].includes(value)) return value;
    if (Object.values(palettes).some((palette) => palette.includes(value.toLowerCase()))) return value;
    value = value.replace(/^#([\da-f])([\da-f])([\da-f])$/i, "#$1$1$2$2$3$3");
    const hex = /^#([\da-f]{6})(?:[\da-f]{2})?$/i.exec(value);
    const rgb = hex ? [0, 2, 4].map((offset) => parseInt(hex[1].slice(offset, offset + 2), 16) / 255)
      : /^rgb/.test(value) ? (value.match(/[\d.]+/g) || []).slice(0, 3).map((n) => +n / 255) : undefined;
    if (!rgb || rgb.length !== 3) return value;
    const high = Math.max(...rgb), low = Math.min(...rgb), light = (high + low) / 2;
    if (high < .12) return "#000000";
    const saturation = high === low ? 0 : (high - low) / (1 - Math.abs(2 * light - 1));
    let hue = high === low ? 0 : high === rgb[0] ? (rgb[1] - rgb[2]) / (high - low) % 6
      : high === rgb[1] ? (rgb[2] - rgb[0]) / (high - low) + 2 : (rgb[0] - rgb[1]) / (high - low) + 4;
    hue = (hue * 60 + 360) % 360;
    const warmStone = ["stone", "earth", "interior"].includes(material) && hue >= 25 && hue < 65 && (light > .78 || saturation < .45);
    const family = material === "interior" && light < .5 ? "interior" : material === "water" ? "water"
      : material === "gray" ? "gray" : material === "red" && hue < 30 && saturation > .3 ? "red"
      : warmStone ? material : hue >= 170 && hue < 195 ? "glass" : hue >= 195 && hue < 260 ? "water"
      : hue >= 65 && hue < 170 && saturation > .18 ? "green"
        : hue >= 48 && hue < 70 && saturation > .45 && light > .55 ? "yellow"
          : saturation < .19 ? "gray" : hue < 25 || hue >= 330 ? "coral"
            : ["stone", "earth", "interior"].includes(material) ? material : "wood";
    const shade = light < (family === "interior" ? .3 : family === "stone" ? .62 : family === "wood" ? .59 : .48) ? 0
      : light > (family === "interior" ? .48 : .74) ? 2 : 1;
    return palettes[family][shade];
  }
  function apply(root, { objects, terrain, scaleY = 1, scope = root }) {
    const ns = "http://www.w3.org/2000/svg", defs = root.querySelector("defs");
    const make = (tag, attributes = {}) => {
      const node = document.createElementNS(ns, tag);
      Object.entries(attributes).forEach(([name, value]) => node.setAttribute(name, value));
      return node;
    };
    for (const node of terrain) node.dataset.sceneTerrain = "";
    for (const node of objects) if (!node.hasAttribute("data-scene-assembly") && !node.hasAttribute("data-scene-terrain")) node.dataset.sceneObject = "";
    for (const solid of scope.querySelectorAll("[data-solid]")) {
      if (!solid.closest("defs") && !solid.parentElement.closest("[data-scene-object]")) solid.dataset.sceneObject = "";
    }
    for (const node of [scope, ...scope.querySelectorAll("[fill],[stroke]")]) {
      if (node.closest("clipPath,mask,filter") || node.closest("[data-scene-background]")) continue;
      const context = node.closest("[data-scene-object],[data-scene-terrain]");
      const material = node.closest("[data-material]")?.dataset.material || (context?.hasAttribute("data-scene-terrain") ? "earth" : undefined);
      const fill = node.getAttribute("fill"), stroke = node.getAttribute("stroke");
      if (node.tagName === "ellipse" && +node.getAttribute("opacity") > 0 && +node.getAttribute("opacity") < .4 && fill && fill !== "none") {
        node.setAttribute("fill", "#000000");
        continue;
      }
      if (fill?.startsWith("url(#") && !fill.includes("glow") && !fill.includes("gold") && !fill.includes("aura")) {
        if (fill.includes("tiles-")) node.setAttribute("fill", "none");
      } else if (fill) node.setAttribute("fill", color(fill, material));
      if (!stroke || stroke === "none") continue;
      const width = parseFloat(node.getAttribute("stroke-width") || getComputedStyle(node).strokeWidth);
      const limb = /(?:arm|leg)-(?:front|back)/.test(node.getAttribute("class") || "");
      if (limb) node.setAttribute("stroke", palettes.yellow[(node.getAttribute("class") || "").includes("-back") ? 0 : 1]);
      else if (context?.hasAttribute("data-scene-terrain")) {
        const owner = node.closest("[id]");
        node.setAttribute("stroke", width >= 3.5 ? color(stroke, material)
          : /(?:water|source|fall|current|wave|stream|channel)/.test((owner?.id || "") + " " + (node.getAttribute("class") || ""))
            ? palettes.water[2] : "none");
      } else if (getComputedStyle(node).fill !== "none" && !node.hasAttribute("data-outline")) node.setAttribute("stroke", "none");
      else if (width > 2.4) node.setAttribute("stroke", color(stroke, material));
      else {
        node.setAttribute("stroke", node.hasAttribute("data-art-light") ? palettes[material || "glass"][2] : "#000000");
        node.setAttribute("stroke-width", "1.25");
        node.setAttribute("vector-effect", "non-scaling-stroke");
      }
    }
    if (!installed.has(root)) installed.set(root, new Map());
    const filters = installed.get(root);
    for (const node of [scope, ...scope.querySelectorAll("[data-scene-object]")].filter((part) => part.hasAttribute("data-scene-object"))) {
      if (node.parentElement.closest("[data-scene-object]") || node.closest("defs")) continue;
      const matrix = SceneDepth.matrix(node, root);
      const x = +(1 / Math.max(.1, Math.hypot(matrix.a, matrix.b * scaleY))).toFixed(2);
      const y = +(1 / Math.max(.1, Math.hypot(matrix.c, matrix.d * scaleY))).toFixed(2);
      const padding = node.id.includes("-contact-") || node.hasAttribute("data-solid") ? 50 : 12;
      const key = `${x}-${y}-${padding}`;
      if (!filters.has(key)) {
        const id = `${root.id || root.parentElement.id}-outline-${filters.size}`;
        const filter = make("filter", { id, x: `-${padding}%`, y: `-${padding}%`, width: `${100 + padding * 2}%`, height: `${100 + padding * 2}%`,
          "color-interpolation-filters": "sRGB" });
        const threshold = make("feComponentTransfer", { in: "SourceAlpha", result: "solid" });
        threshold.append(make("feFuncA", { type: "discrete", tableValues: "0 0 1 1" }));
        filter.append(threshold, make("feMorphology", { in: "solid", operator: "dilate", radius: `${x} ${y}`, result: "edge" }),
          make("feComposite", { in: "edge", in2: "solid", operator: "out", result: "ring" }),
          make("feFlood", { "flood-color": "#000000", result: "ink" }),
          make("feComposite", { in: "ink", in2: "ring", operator: "in", result: "outline" }));
        const merge = make("feMerge");
        merge.append(make("feMergeNode", { in: "outline" }), make("feMergeNode", { in: "SourceGraphic" }));
        filter.append(merge); defs.append(filter); filters.set(key, id);
      }
      node.setAttribute("filter", `url(#${filters.get(key)})`);
    }
    for (const detail of scope.querySelectorAll("[data-art-detail]")) detail.style.display = "none";
  }
  return { palettes, face, color, apply };
})();
