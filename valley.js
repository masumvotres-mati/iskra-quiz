"use strict";

const valleyItems = [
  { id: "shovel", name: "Kret", stages: ["Wykopane przejście", "Podziemna pracownia", "Groty i kanały"],
    growth: [{ age: 1, needs: { timber: 1 } }, { age: 2, needs: { water: 1, seeds: 1 } }],
    explanation: "Kret od razu otwiera zbocze i wycina schody. Korzenie drzewa wzmacniają podziemną pracownię, a przy nawodnionym ogrodzie powstaje niższa grota. To baśniowa terraformacja, nie model prawdziwej pracy zwierząt.", sources: ["history-6"] },
  { id: "water", name: "Źródło", stages: ["Niecka ze źródłem", "Strumień i wodospad", "Kaskady ogrodu"],
    growth: [{ age: 0, needs: { shovel: 1 } }, { age: 1, needs: { seeds: 1 } }],
    explanation: "Źródło od razu napełnia skalną nieckę. Otwarty przez kreta wykop prowadzi wodę do koła, a potem na kolejne tarasy ogrodu. Dopływ zmienia sam teren, nie tylko kolor jego powierzchni.", sources: ["history-6", "history-64"] },
  { id: "timber", name: "Drzewo", stages: ["Drzewo i korzenie", "Konary tworzą most", "Żywa osada"],
    growth: [{ age: 1, needs: {} }, { age: 2, needs: { water: 1 } }],
    explanation: "Drzewo od razu rośnie nad zboczem i zapuszcza korzenie. Mieszkańcy wykorzystują przyrost gałęzi na most oraz stacje poczty. Starsze korzenie obrastają wykute półki i podpierają pracownię.", sources: ["history-4"] },
  { id: "wheel", name: "Koło", stages: ["Ręczna wciągarka", "Wybrany napęd", "Działająca poczta"],
    growth: [{ age: 1, needs: { timber: 1 } }, { age: 2, needs: { rope: 1 } }],
    explanation: "Koło od początku jest częścią działającej wciągarki. Przy rozbudowie gotowy strumień oznacza koło wodne; bez nurtu powstaje ręczny wózek. Wybrany sposób transportu pozostaje częścią tej doliny.", sources: ["history-10", "history-64"] },
  { id: "rope", name: "Lina", stages: ["Połączone brzegi", "Kosz na przesyłki", "Podnośnik i przystań"],
    growth: [{ age: 0, needs: { timber: 1 } }, { age: 1, needs: { wheel: 1 } }],
    explanation: "Lina od razu łączy skalne zaczepy i otwiera zejście do dolnej przystani. Drewno daje podesty i kosz. Napęd koła pozwala później podnosić ładunki oraz wodę do wykutej galerii.", sources: ["history-64"] },
  { id: "seeds", name: "Ogród", stages: ["Wycięte tarasy", "Zielone zbocze", "Kwitnące tarasy"],
    growth: [{ age: 1, needs: { water: 1 } }, { age: 2, needs: { timber: 1, glass: 1 } }],
    explanation: "Pierwszy zasiew od razu zmienia ścianę wyspy w schodkowe grządki. Woda zasila korzenie, a drzewo i szklana kopuła pomagają rozwinąć ogród. W każdej turze przybywa widocznego terenu lub roślin.", sources: ["history-4", "history-6"] },
  { id: "glass", name: "Kopuła", stages: ["Mały inspekt", "Szklany ogród", "Ogród i cysterna"],
    growth: [{ age: 0, needs: { timber: 2 } }, { age: 0, needs: { seeds: 2, water: 1 } }],
    explanation: "Kopuła od razu osłania mały inspekt. Gdy most jest gotowy, mieszkańcy przenoszą osłonę na drugi taras. Pod ogrodem powstaje wykuta galeria; dopiero gotowy napęd i lina doprowadzą do niej wodę.", sources: ["history-22"] },
  { id: "cloth", name: "Żagiel", stages: ["Zacieniony podest", "Osłonięty transport", "Taras nad zatoką"],
    growth: [{ age: 0, needs: { rope: 1, timber: 1 } }, { age: 0, needs: { wheel: 2, seeds: 2 } }],
    explanation: "Rozpięte płótno od razu daje mieszkańcom cień. Później osłania kosz lub pakowanie przesyłek i tworzy dach nad wykutym tarasem. Nie jest kolejnym pakunkiem czekającym na ziemi.", sources: ["history-4"] },
];

function emptyValleyLevels() {
  return Object.fromEntries(valleyItems.map(({ id }) => [id, 0]));
}

function valleyStage(id, level, branch) {
  if (id === "wheel" && level >= 2 && branch) return branch === "water"
    ? ["Koło wodne", "Napęd poczty i pompy"][level - 2] : ["Ręczny wózek", "Wózek pocztowy"][level - 2];
  if (id === "rope" && branch === "cart" && level === 2) return "Liny mostu i przystani";
  return valleyItems.find((item) => item.id === id).stages[level - 1];
}

function valleyGrowthRule(item, level) {
  return item.growth[level - 1];
}

function advanceValley(levels, placed, turn, branch = "") {
  const next = { ...levels }, changes = [];
  let mode = branch;
  for (const item of valleyItems) {
    let level = levels[item.id];
    if (!level) continue;
    const newlyPlaced = turn === placed[item.id];
    do {
      const rule = valleyGrowthRule(item, level);
      if (!rule || turn - placed[item.id] < rule.age ||
          !Object.entries(rule.needs).every(([id, minimum]) => levels[id] >= minimum)) break;
      level++;
      if (item.id === "wheel" && !mode) {
        mode = levels.water >= 2 || levels.water > 0 && levels.shovel > 0 ? "water" : "cart";
      }
      changes.push({ id: item.id, level });
    } while (newlyPlaced);
    next[item.id] = level;
  }
  return { levels: next, branch: mode, changes };
}

const valley = (() => {
  const ns = "http://www.w3.org/2000/svg", scale = .68;
  const points = { source: [173, 281], garden: [144, 352], bench: [251, 362],
    wheel: [315, 351], station: [328, 343], far: [458, 258], greenhouse: [483, 279] };
  const roles = { shovel: "scout", water: "scout", timber: "maker", wheel: "maker",
    rope: "maker", seeds: "gardener", glass: "scout", cloth: "gardener" };
  const destinations = { shovel: [317, 351], water: points.source, timber: [143, 318],
    wheel: [306, 350], rope: points.station, seeds: points.garden, glass: [172, 375], cloth: points.station };
  const grips = { glass: [-16, 0], parcel: [0, -8], winch: [0, 0] };
  const actors = {}, activeMasks = [];
  const surfaces = {
    "v-tree": { anchor: [113, 313], footprint: [34, 34], size: 100 },
    "v-sluice": { anchor: [213, 280], height: 40, footprint: [22, 4], size: 25 },
    "v-wheel": { anchor: [291, 344], footprint: [32, 12], size: 53 },
    "v-winch": { anchor: [291, 344], footprint: [26, 14], size: 35 },
    "v-station": { anchor: [345, 328], footprint: [22, 18], size: 72 },
    "v-remote": { anchor: [445, 265], height: 44, footprint: [22, 18], size: 72 },
    "v-greenhouse": { anchor: [515, 267], height: 44, footprint: [38, 38], size: 52 },
    "v-sail": { anchor: [345, 340], footprint: [46, 22], size: 66 },
    "v-awning": { anchor: [166, 354], footprint: [40, 26], size: 60 },
    "v-nursery": { anchor: [184, 361], footprint: [19, 19], size: 28 },
    "v-mole": { anchor: [347, 413], height: -66.75, footprint: [23, 16], size: 30 },
    "v-workshop": { anchor: [355, 459], height: -116.35, footprint: [24, 14], size: 35 },
    "v-bridge": { anchor: [385, 296.5], height: 22, footprint: [72, 22], size: 3 },
    "v-bridge-front": { anchor: [403, 304.5], height: 22, footprint: [72, 3], size: 3 },
  };
  let state, visual, current, frame, ambient, built, lastChoice;
  let queue = [], generation = 0, paused = false, skipping = false, rotor = 0, lastFrame = 0;
  let stepSerial = 0, maskSerial = 0, parcelOwner = "", interactionOnly = false, inspectionText = "";
  const node = (id) => document.getElementById(`v-${id}`);
  const smooth = (t) => t * t * (3 - 2 * t);
  const mix = (a, b, t) => a.map((n, i) => n + (b[i] - n) * t);
  const animated = () => !paused && !skipping && !motionPreference.matches && !document.hidden &&
    !element("island").hidden;
  const sound = (name) => { if (animated()) playSound(name); };
  function make(tag, attributes = {}) {
    const result = document.createElementNS(ns, tag);
    Object.entries(attributes).forEach(([name, value]) => result.setAttribute(name, value));
    return result;
  }
  function show(id, visible) { node(id).style.display = visible ? "" : "none"; }
  function position(id, point, depth = point[1]) {
    node(id).setAttribute("transform", `translate(${point.join(" ")})`);
    node(id).dataset.depth = depth;
    node(id).dataset.sceneX = point[0]; node(id).dataset.sceneY = point[1];
    if (id === "gondola" && node("car-front").parentNode === node("world")) position("car-front", point, depth + 1);
  }
  function surfaceAt(point) {
    const bridge = built?.bridge ? SceneDepth.ramp(point, [350, 323], [420, 270], 36, [0, 44], .45) : undefined;
    if (bridge !== undefined) return { height: bridge, support: "v-bridge" };
    const stairs = SceneDepth.ramp(point, [269, 273], [231, 315], 18, [40, 0], .45);
    if (stairs !== undefined) return { height: stairs, support: "v-stairs" };
    const high = SceneDepth.contains(point, [[112, 265], [205, 223], [285, 259], [192, 301]]);
    return { height: point[0] > 398 ? 44 : high ? 40 : 0 };
  }
  function sort() {
    const world = node("world");
    const entries = [...world.children, ...node("underworld").children].map((part) => {
      const fixed = surfaces[part.id], role = part.id.startsWith("v-contact-") ? part.id.slice(10) : undefined;
      const owner = role ? actors[role] : Object.values(actors).find((actor) => actor.carry === part.id ||
        part.id === "v-parcel" && parcelOwner && actor === actors[parcelOwner]);
      const point = owner && role ? owner.point : part.dataset.sceneX !== undefined
        ? [+part.dataset.sceneX, +part.dataset.sceneY] : fixed?.anchor || [0, 0];
      const surface = surfaceAt(point);
      let height = fixed?.height ?? surface.height;
      const after = [];
      if (surface.support) after.push(surface.support);
      if (owner && !role) {
        height = surfaceAt(owner.point).height + owner.point[1] - point[1];
        after.push(owner.node.id);
      }
      if (part.id === "v-gondola" || part.id === "v-car-front") height = 6 + 44 * Math.max(0, Math.min(1, (point[0] - 345) / 100));
      const delivery = current && ["cable-delivery", "cart-delivery"].includes(current.label);
      if (part.id === "v-parcel" && delivery && !parcelOwner) {
        const water = state.branch === "water", t = current.progress || 0;
        const carrier = node(water ? "gondola" : "cart"), carrierPoint = [+carrier.dataset.sceneX, +carrier.dataset.sceneY];
        height = (water ? 6 + 44 * (carrierPoint[0] - 345) / 100 : surfaceAt(carrierPoint).height) + carrierPoint[1] - point[1];
        after.push(carrier.id, t < .15 ? "v-person-gardener" : t > .8 ? "v-person-scout" : carrier.id);
      }
      if (part.id === "v-car-front") after.push("v-gondola", ...(delivery ? ["v-parcel"] : []));
      if (role) {
        after.push(owner.node.id);
        if (owner.carry) after.push(owner.carry);
        if (parcelOwner === role || delivery) after.push("v-parcel", "v-car-front");
        if (owner.handling) after.push("v-cart");
      }
      if (part.id === "v-bridge-front") {
        after.push("v-bridge");
        Object.values(actors).filter((actor) => surfaceAt(actor.point).support === "v-bridge")
          .forEach((actor) => after.push(actor.node.id, `v-contact-${actor.node.id.slice(9)}`));
      }
      part.dataset.sceneHeight = height; part.dataset.sceneSupport = surface.support || "";
      return { id: part.id, node: part, anchor: point, height, after,
        footprint: fixed?.footprint || (part.id.startsWith("v-person") ? [8, 8] : [12, 12]), size: fixed?.size || 40 };
    });
    SceneDepth.sort(world, entries, .45); SceneDepth.sort(node("underworld"), entries, .45);
  }
  function hand(role, side) {
    return actors[role][side].map((n, i) => actors[role].point[i] + n * scale);
  }
  function carriedPoint(role, id) {
    return hand(role, "front").map((n, i) => n - grips[id.replace("prop-", "")][i]);
  }
  function arm(actor, side, contact) {
    const shoulder = [side === "front" ? 6 : -6, -31];
    const dx = contact[0] - shoulder[0], dy = contact[1] - shoulder[1], span = Math.hypot(dx, dy);
    if (!Number.isFinite(span) || span > 28.05) throw new Error(`Chwyt poza zasięgiem: ${actor.node.id}, ${side}, ${span.toFixed(1)}.`);
    const bend = Math.sqrt(Math.max(0, 196 - span * span / 4)), sign = side === "front" ? 1 : -1;
    const ux = span > .001 ? dx / span : 1, uy = span > .001 ? dy / span : 0;
    const elbow = [shoulder[0] + dx / 2 - uy * bend * sign, shoulder[1] + dy / 2 + ux * bend * sign];
    actor.node.querySelector(`.v-arm-${side}`).setAttribute("d",
      `M${shoulder.join(" ")}L${elbow.join(" ")}L${contact.join(" ")}`);
    actor.node.querySelector(`.v-hand-${side}`).setAttribute("transform", `translate(${contact.join(" ")})`);
    actor[side] = contact;
  }
  function contactOverlay(role, force = false) {
    const actor = actors[role], overlay = node(`contact-${role}`);
    overlay.replaceChildren();
    overlay.dataset.depth = actor.handling ? +node("cart").dataset.depth + 1 : actor.point[1] + .9;
    if (force || actor.carry || actor.handling || parcelOwner === role) for (const side of actor.carry ? ["front", "back"] : ["front"]) {
      const [cx, cy] = hand(role, side); overlay.append(make("circle", { cx, cy, r: 2 }));
    }
  }
  function touch(role, id, point, both = false) {
    const actor = actors[role], grip = grips[id.replace("prop-", "")];
    const contact = point.map((n, i) => (n + grip[i] - actor.point[i]) / scale);
    arm(actor, "front", contact);
    if (both) arm(actor, "back", [contact[0] - actor.direction * 5, contact[1] + 1]);
    contactOverlay(role, true);
  }
  function pose(role, mode = "idle", phase = 0) {
    const actor = actors[role], swing = Math.sin(phase), d = actor.direction;
    for (const [side, sign] of [["front", 1], ["back", -1]]) {
      const step = mode === "walk" ? swing * sign * 7 : 0;
      actor.node.querySelector(`.v-leg-${side}`).setAttribute("d",
        `M${sign * 4}-13Q${sign * 6 + step / 2} -7 ${sign * 6 + step} ${-1 - Math.max(0, step) * .3}`);
      const held = actor.carry || (parcelOwner === role || actor.handling) && side === "front" || mode === "offer";
      const contact = held ? [d * (side === "front" ? 18 : 13), -21]
        : mode === "work" || mode === "dig" ? [d * (14 + swing * 2), -21 + swing * 3]
          : [sign * 12 - (mode === "walk" ? step * .7 : 0), -19];
      arm(actor, side, contact);
    }
    actor.pose = mode; actor.node.dataset.pose = mode;
    if (actor.carry) position(actor.carry, carriedPoint(role, actor.carry), actor.point[1] + .3);
    if (parcelOwner === role) position("parcel", carriedPoint(role, "parcel"), actor.point[1] + .5);
    contactOverlay(role);
  }
  function actorAt(role, point, mode = "idle", phase = 0) {
    const actor = actors[role];
    if (Math.abs(point[0] - actor.point[0]) > .05) actor.direction = point[0] < actor.point[0] ? -1 : 1;
    actor.point = [...point]; position(`person-${role}`, point); pose(role, mode, phase);
  }
  function route(from, to) {
    const a = from[0] > 398, b = to[0] > 398;
    if ((a || b) && !built.bridge) throw new Error("Brak mostu między tarasami.");
    if (a !== b) return a ? [from, [420, 270], [350, 323], ...route([350, 323], to).slice(1)]
      : [...route(from, [350, 323]), [420, 270], to];
    if (a) return [from, [462, 274], to];
    const highFrom = from[1] < 300, highTo = to[1] < 300;
    if (highFrom && highTo) return [from, to];
    const ground = { garden: [144, 352], west: [180, 365], front: [232, 382],
      bench: [267, 365], north: [178, 318], stair: [231, 315], bank: [263, 330],
      crossing: [291, 343], wheel: [315, 351], station: [328, 343] };
    const links = [["garden", "west"], ["west", "front"], ["front", "bench"], ["garden", "north"],
      ["north", "stair"], ["stair", "bank"], ["bench", "bank"], ["bank", "crossing"], ["crossing", "wheel"], ["wheel", "station"]];
    const nearest = (point) => Object.keys(ground).reduce((best, id) =>
      Math.hypot(...ground[id].map((n, i) => n - point[i])) <
      Math.hypot(...ground[best].map((n, i) => n - point[i])) ? id : best, "garden");
    const start = highFrom ? "stair" : nearest(from), end = highTo ? "stair" : nearest(to);
    const pending = [[start]], visited = new Set([start]);
    while (pending.length) {
      const candidate = pending.shift(), last = candidate.at(-1);
      if (last === end) return [from, ...(highFrom ? [[269, 273]] : []), ...candidate.map((id) => ground[id]),
        ...(highTo ? [[269, 273]] : []), to].filter((point, index, path) => !index ||
          Math.hypot(point[0] - path[index - 1][0], point[1] - path[index - 1][1]) > .1);
      for (const [x, y] of links) {
        const next = x === last ? y : y === last ? x : undefined;
        if (next && !visited.has(next)) { visited.add(next); pending.push([...candidate, next]); }
      }
    }
    throw new Error("Nie ma suchego dojścia do wybranego miejsca.");
  }
  function add(label, text, duration, update = () => {}, finish = () => {}, cancel) {
    queue.push(() => ({ label, text, duration, update, finish, cancel }));
  }
  function walk(role, to, text) {
    queue.push(() => {
      const path = route(actors[role].point, to);
      const lengths = path.slice(1).map((point, i) => Math.hypot(point[0] - path[i][0], point[1] - path[i][1]));
      const total = lengths.reduce((a, b) => a + b, 0);
      return { label: "walk", text, duration: Math.max(120, Math.min(1400, total * 5)), update(t) {
        let distance = smooth(t) * total, index = 0;
        while (index < lengths.length - 1 && distance > lengths[index]) distance -= lengths[index++];
        actorAt(role, lengths.length ? mix(path[index], path[index + 1], distance / Math.max(.001, lengths[index])) : to,
          "walk", t * total / 5); sort();
      }, finish() { actorAt(role, to); } };
    });
  }
  function derive(levels) {
    return { channel: levels.water >= 2, bridge: levels.timber >= 2, bed: levels.seeds > 0,
      workshop: levels.timber >= 2, stairs: levels.shovel > 0, tunnel: levels.shovel > 0,
      wheel: levels.wheel >= 2, ropes: levels.rope > 0,
      stations: levels.rope >= 2 && levels.timber >= 2,
      greenhouse: levels.glass >= 2, cloth: levels.cloth > 0,
      transport: levels.rope >= 2 && levels.timber >= 2 && levels.wheel >= 2 };
  }
  function world(levels) {
    const terrain = derive(levels), waterDrive = state.branch === "water";
    show("source", levels.water > 0); show("channel", terrain.channel); show("fall", terrain.channel);
    show("meadow", levels.water > 0 || levels.seeds > 0);
    show("far-meadow", levels.glass >= 2 || levels.timber >= 3);
    show("sluice", levels.water >= 3); show("bed", terrain.bed); show("stairs", terrain.stairs);
    show("tree", levels.timber > 0); show("tree-fruit", levels.timber >= 3);
    show("mole", levels.shovel > 0); show("workshop", terrain.workshop);
    show("bridge", terrain.bridge); show("bridge-ropes", terrain.bridge && terrain.ropes);
    show("bridge-front", terrain.bridge && terrain.ropes);
    show("wheel", terrain.wheel && waterDrive);
    show("winch", levels.wheel === 1);
    show("cart", terrain.wheel && !waterDrive);
    show("station", levels.rope > 0 && levels.timber > 0); show("remote", terrain.stations);
    show("greenhouse", terrain.greenhouse || levels.glass > 0 && built.nurseryFar);
    node("greenhouse").firstElementChild.setAttribute("transform", `scale(${levels.glass === 1 ? .72 : 1})`);
    show("nursery", levels.glass === 1 && !built.nurseryFar);
    show("sail", levels.cloth > 0 && state.branch !== "cart");
    show("awning", levels.cloth > 0 && state.branch === "cart");
    show("cable", levels.rope > 0);
    show("gondola", terrain.transport && waterDrive);
    show("car-front", terrain.transport && waterDrive);
    show("car-roof", terrain.cloth); show("drive-belt", levels.wheel >= 3 && waterDrive && terrain.stations);
    const grass = levels.seeds > 0 ? 110 + levels.seeds * 95 : levels.water > 0 ? 90 : 0;
    node("grass-radius").setAttribute("rx", grass); node("grass-radius").setAttribute("ry", grass * .45);
    document.querySelectorAll("#island-scene [data-valley],#island-scene .v-stage").forEach((part) => {
      const id = part.dataset.valley || part.dataset.item;
      const requirements = (part.dataset.requires || "").split(",").filter(Boolean);
      part.style.display = levels[id] >= +part.dataset.level && requirements.every((need) => {
        const [other, minimum] = need.split(":"); return levels[other] >= +minimum;
      }) ? "" : "none";
    });
    if (levels.seeds >= 3) document.querySelectorAll(".v-sprout").forEach((part) => { part.style.display = "none"; });
    node("tree-body").setAttribute("transform", `scale(${.54 + levels.timber * .16})`);
    const high = terrain.stations, y = high ? 260 : 328;
    node("cable").firstElementChild.setAttribute("d",
      `M345 ${y}Q395 ${y - (high ? 24 : -8)} 445 ${y - 63}M345 ${y + 5}Q395 ${y - (high ? 19 : -13)} 445 ${y - 58}`);
  }
  function clearMasks() {
    for (const { part, clip, previous } of activeMasks) {
      if (previous === null) part.removeAttribute("clip-path"); else part.setAttribute("clip-path", previous);
      clip.remove();
    }
    activeMasks.length = 0;
  }
  function flash(changes, t) {
    const focus = { shovel: [335, 434], water: [191, 270], timber: [113, 285],
      wheel: state.branch === "cart" && built.cartAtFar ? [440, 260] : [291, 327],
      rope: [395, 239], seeds: [151, 406], glass: built.nurseryFar || visual.glass >= 2 ? [515, 249] : [184, 350],
      cloth: state.branch === "cart" ? [166, 323] : [345, 287] };
    node("effects").innerHTML = changes.map(({ id }) => {
      const [x, y] = focus[id], radius = 8 + t * 27;
      return `<ellipse cx="${x}" cy="${y - 13}" rx="${radius * 1.4}" ry="${radius}" fill="url(#v-gold)" opacity="${1 - t}"/>
        <ellipse cx="${x}" cy="${y}" rx="${radius}" ry="${radius * .45}" fill="none" stroke="#ffe199" stroke-width="2" opacity="${1 - t}"/>`;
    }).join("");
  }
  function transition(target, changes, role, text, label, duration) {
    queue.push(() => {
      const from = { ...visual }, parts = [...document.querySelectorAll(
        "#island-scene [data-valley],#island-scene .v-stage,#v-world>g,#v-underworld>g,#v-source,#v-channel,#v-stairs,#v-bridge,#v-cable,#v-bed,#v-fall")];
      const completed = [...new Map(changes.map((change) => [change.id, change])).values()];
      const before = new Map(parts.map((part) => [part, getComputedStyle(part).display !== "none"]));
      let sounded = false;
      completed.forEach(({ id }) => element(`valley-pick-${id}`).classList.add("upgrading"));
      world(target);
      const retired = parts.filter((part) => before.get(part) && getComputedStyle(part).display === "none");
      for (const part of parts) {
        if (before.get(part) || getComputedStyle(part).display === "none" || part.id.startsWith("v-person") ||
            part.id.startsWith("v-contact") || part.id.startsWith("v-prop") || part.id === "v-parcel") continue;
        const bounds = part.getBBox(), clip = make("clipPath", { id: `v-reveal-${++maskSerial}` });
        const rect = make("rect");
        clip.append(rect); document.querySelector("#island-scene svg defs").append(clip);
        const previous = part.getAttribute("clip-path");
        part.setAttribute("clip-path", `url(#${clip.id})`);
        activeMasks.push({ part, clip, rect, bounds, previous });
      }
      retired.forEach((part) => { part.style.display = ""; });
      return { label, text, duration, update(t) {
        const p = smooth(t);
        for (const { rect, bounds, part } of activeMasks) {
          const cut = part.dataset.reveal === "cut";
          rect.setAttribute("x", bounds.x - 3);
          rect.setAttribute("y", bounds.y - 3 + (cut ? 0 : (bounds.height + 6) * (1 - p)));
          rect.setAttribute("width", (bounds.width + 6) * (cut ? p : 1));
          rect.setAttribute("height", (bounds.height + 6) * (cut ? 1 : p));
        }
        retired.forEach((part) => { part.style.opacity = String(1 - p); });
        node("tree-body").setAttribute("transform", `scale(${.54 + (from.timber + (target.timber - from.timber) * p) * .16})`);
        if (target.shovel) node("mole-body").setAttribute("transform", `translate(${Math.sin(t * Math.PI * 8) * 2} ${-Math.sin(t * Math.PI) * 4})`);
        pose(role, "work", t * 20);
        if (t > .68) {
          if (!sounded) {
            sounded = true;
            sound(completed.some(({ level }) => level === 3) ? "island2-max" : "island2-level");
          }
          flash(completed, (t - .68) / .32);
        }
        sort();
      }, finish() {
        clearMasks(); retired.forEach((part) => { part.style.opacity = ""; });
        visual = { ...target }; Object.assign(built, derive(visual));
        completed.forEach(({ id }) => element(`valley-pick-${id}`).classList.remove("upgrading"));
        node("mole-body").removeAttribute("transform"); node("effects").replaceChildren();
        pose(role); render(); startAmbient();
      }, cancel() {
        retired.forEach((part) => { part.style.opacity = ""; });
        completed.forEach(({ id }) => element(`valley-pick-${id}`).classList.remove("upgrading"));
      } };
    });
  }
  function placement(id) {
    const role = roles[id], target = { ...visual, [id]: 1 };
    if (id === "glass") built.nurseryFar = built.bridge;
    const to = id === "glass" && built.nurseryFar ? points.greenhouse
      : id === "cloth" && state.branch === "cart" ? points.garden : destinations[id];
    const text = {
      shovel: "Kret otwiera zbocze. Zamiast pełnej ściany powstają schody i podziemne przejście.",
      water: "Ze skały wybija źródło i napełnia wykutą nieckę.",
      timber: "Drzewo rośnie, a jego korzenie wchodzą w zbocze i wzmacniają skalne półki.",
      wheel: "Majster od razu montuje ręczną wciągarkę. Koło ma już swoją oś i zadanie.",
      rope: "Zaczep z liną łączy brzegi. Mieszkańcy wycinają też zejście do dolnej przystani.",
      seeds: "Ogrodnik wycina trzy szerokie tarasy w ścianie wyspy. Tutaj powstaną grządki.",
      glass: built.nurseryFar ? "Na drugim brzegu powstaje od razu mały szklany ogród."
        : "Szklana kopuła od razu osłania inspekt, zamiast czekać na ziemi.",
      cloth: "Mieszkańcy rozpinają barwny żagiel nad podestem. Jest już gdzie odpocząć w cieniu.",
    };
    walk(role, to, `${valleyItems.find((item) => item.id === id).name}: mieszkańcy przygotowują miejsce.`);
    transition(target, [{ id, level: 1 }], role, text[id], `place-${id}`, 1450);
    if (id === "wheel") add("commission-winch", "Pierwszy obrót korby — wciągarka od razu pracuje.", 550,
      (t) => operateWinch(t), () => pose("maker"));
  }
  function operateWinch(t) {
    const angle = Math.sin(t * Math.PI) * 22, radians = angle * Math.PI / 180;
    node("winch-rotor").setAttribute("transform", `rotate(${angle})`);
    const x = 13 * Math.cos(radians) - 6 * Math.sin(radians);
    const y = 13 * Math.sin(radians) + 6 * Math.cos(radians);
    actors.maker.direction = -1; pose("maker", "offer");
    touch("maker", "winch", [291 + .9 * x, 325 + .405 * x + y]);
  }
  function moveDome() {
    walk("scout", [172, 375], "Most jest gotowy. Osłonę z małego inspektu można teraz przenieść.");
    queue.push(() => {
      const from = [184, 361]; actors.scout.direction = 1; pose("scout", "offer");
      const to = carriedPoint("scout", "prop-glass");
      show("nursery-cover", false); show("prop-glass", true);
      return { label: "dome-take", text: "Mieszkaniec podnosi kopułę za dolny uchwyt.", duration: 350,
        update(t) {
          const point = mix(from, to, smooth(t));
          position("prop-glass", point, actors.scout.point[1] + .3); touch("scout", "prop-glass", point, true);
        },
        finish() { actors.scout.carry = "prop-glass"; pose("scout", "offer"); } };
    });
    walk("scout", points.greenhouse, "Ta sama osłona jedzie w dłoniach przez most.");
    queue.push(() => {
      const from = carriedPoint("scout", "prop-glass"), to = [504, 267];
      actors.scout.carry = "";
      return { label: "dome-put", text: "Kopuła trafia w ramę większego ogrodu.", duration: 350,
        update(t) {
          const point = mix(from, to, smooth(t));
          position("prop-glass", point, 280); touch("scout", "prop-glass", point, true);
        },
        finish() { show("prop-glass", false); built.nurseryFar = true; pose("scout"); } };
    });
  }
  function growth(changes, levels) {
    if (!changes.length) return;
    if (visual.glass === 1 && levels.glass >= 2 && !built.nurseryFar) moveDome();
    const structure = changes.some(({ id }) => ["timber", "rope", "wheel"].includes(id));
    const role = structure ? "maker" : changes.some(({ id }) => id === "seeds") ? "gardener" : "scout";
    const to = structure ? points.station : role === "gardener" ? points.garden : points.source;
    walk(role, to, "Istniejące elementy współpracują. Zmiany zajdą równocześnie, nie w długiej kolejce.");
    const descriptions = { shovel: "kret poszerza podziemia", water: "woda schodzi kaskadami na nowe półki",
      timber: "konary i korzenie tworzą most oraz osadę", wheel: state.branch === "water" ? "koło schodzi w nurt" : "koło staje się wózkiem",
      rope: "lina podnosi kosz i łączy nowe podesty", seeds: "tarasy porastają roślinami",
      glass: "kopuła i wykuta galeria stają się ogrodem", cloth: "żagiel osłania kolejne miejsca pracy" };
    const ids = [...new Set(changes.map(({ id }) => id))];
    transition(levels, changes, role, ids.map((id) => descriptions[id]).join("; ") + ".", "grow-world", 1850);
  }
  function deliver() {
    add("parcel-ready", "Ogrodnik przygotowuje pierwszą próbkę nasion — poczta nie musi czekać do finału.", 250,
      () => { parcelOwner = "gardener"; show("parcel", true); pose("gardener", "offer"); });
    walk("gardener", state.branch === "water" ? [330, 319] : [270, 347], "Nasiona jadą do działającego transportu.");
    walk("scout", state.branch === "water" ? points.far : [450, 258],
      "Drugi mieszkaniec przechodzi mostem odebrać przesyłkę.");
    if (state.branch !== "water") walk("maker", [317, 338], "Majster podchodzi do dyszla wózka.");
    queue.push(() => {
      const water = state.branch === "water", from = carriedPoint("gardener", "parcel");
      parcelOwner = "";
      return { label: water ? "cable-delivery" : "cart-delivery", text: water
        ? "Nurt wprawia linę w ruch. Pierwsze nasiona jadą na drugi brzeg."
        : "Mieszkańcy prowadzą wózek po moście. Pierwsze nasiona docierają do nowego ogrodu.",
      duration: 2600, update(t) {
        const p = Math.min(1, Math.max(0, (t - .15) / .65)), q = smooth(p);
        const carrier = water ? mix([345, 322], [445, 259], q) : p < .5
          ? mix([287, 354], [350, 323], p * 2) : mix([350, 323], [440, 271], (p - .5) * 2);
        if (water) carrier[1] += 15 * q * (1 - q);
        position(water ? "gondola" : "cart", carrier, water ? 345 : carrier[1] + 5);
        const load = [carrier[0], carrier[1] - (water ? 14 : 17)];
        const to = carriedPoint("scout", "parcel");
        const parcel = t < .15 ? mix(from, load, smooth(t / .15))
          : t > .8 ? mix(load, to, smooth((t - .8) / .2)) : load;
        position("parcel", parcel, water ? 346 : carrier[1] + 6);
        pose("gardener", "offer"); pose("scout", "offer");
        if (t < .15) touch("gardener", "parcel", parcel);
        if (t > .8) touch("scout", "parcel", parcel);
        if (!water && p > 0 && p < 1) {
          actors.maker.handling = "cart";
          actorAt("maker", [carrier[0] + 30, carrier[1] - 16], "walk", p * 30);
          actors.maker.direction = -1; pose("maker", "walk", p * 30);
        }
        if (!water) for (let i = 0; i < 2; i++) node(`cart-rotor-${i}`).setAttribute("transform", `rotate(${-p * 560})`);
        sort();
      }, finish() {
        built.delivered = true; built.carAtFar = water; built.cartAtFar = !water;
        if (!water) { actors.maker.handling = ""; actorAt("maker", [470, 255]); }
        parcelOwner = "scout"; pose("scout", "offer"); sound("island-signal");
      } };
    });
    add("parcel-stow", "Nasiona trafiają do schowka stacji. Osada może rosnąć dalej.", 250,
      (t) => { node("parcel").style.opacity = String(1 - t); },
      () => { parcelOwner = ""; show("parcel", false); node("parcel").style.opacity = ""; pose("scout"); });
  }
  function inspect(id) {
    const item = valleyItems.find((entry) => entry.id === id);
    inspectionText = `${item.name} · ${valleyStage(id, visual[id], state.branch)}. ${nextHint(item, visual[id])}`;
    if (!animated()) { element("island-status").textContent = inspectionText; return; }
    interactionOnly = true; state.busy = true;
    if (id === "wheel") { cancelAnimationFrame(ambient); ambient = undefined; lastFrame = 0; }
    const cartPoint = built.cartAtFar ? [440, 271] : [287, 354];
    if (id === "wheel" && visual.wheel === 1) walk("maker", [306, 350], "Majster podchodzi do korby wciągarki.");
    else if (id === "wheel" && state.branch !== "water") walk("maker",
      [cartPoint[0] + 30, cartPoint[1] - 16], "Majster chwyta uchwyt i sprawdza mechanizm.");
    const beforeAngle = rotor;
    const sail = node(state.branch === "cart" ? "awning-cloth" : "sail-cloth").firstElementChild;
    const sailShape = sail.getAttribute("d");
    const restore = () => {
      node("mole-body").removeAttribute("transform"); node("source").style.opacity = "";
      sail.setAttribute("d", sailShape); node("effects").replaceChildren(); node("bed").style.filter = "";
      document.querySelectorAll("#v-greenhouse [data-art-light],#v-nursery [data-art-light]")
        .forEach((part) => part.removeAttribute("opacity"));
      document.querySelectorAll(".v-flower").forEach((part) => part.removeAttribute("transform"));
    };
    add(`try-${id}`, inspectionText, 850, (t) => {
      const wave = Math.sin(t * Math.PI);
      if (id === "shovel") node("mole-body").setAttribute("transform", `translate(${wave * 3} ${-wave * 6})`);
      if (id === "timber") node("tree-body").setAttribute("transform", `rotate(${Math.sin(t * Math.PI * 2) * 2}) scale(${.54 + visual.timber * .16})`);
      if (id === "wheel") {
        if (visual.wheel === 1) operateWinch(t);
        else node("rotor").setAttribute("transform", `rotate(${beforeAngle - wave * 80})`);
        if (visual.wheel >= 2 && state.branch !== "water") {
          const point = [cartPoint[0] + wave * 4, cartPoint[1] - wave * 3];
          position("cart", point, point[1] + 5);
          actors.maker.handling = "cart";
          actorAt("maker", [point[0] + 30, point[1] - 16], "offer");
          actors.maker.direction = -1; pose("maker", "offer");
          for (let i = 0; i < 2; i++) node(`cart-rotor-${i}`).setAttribute("transform", `rotate(${-wave * 45})`);
        }
      }
      if (id === "water") node("source").style.opacity = String(1 - wave * .2);
      if (id === "rope") {
        const high = built.stations, y = high ? 260 : 328, sag = (high ? -24 : 8) + wave * 4;
        node("cable").firstElementChild.setAttribute("d",
          `M345 ${y}Q395 ${y + sag} 445 ${y - 63}M345 ${y + 5}Q395 ${y + sag + 5} 445 ${y - 58}`);
        if (built.transport && state.branch === "water") {
          const q = built.carAtFar ? 1 - wave * .12 : wave * .12;
          const point = mix([345, 322], [445, 259], q); point[1] += 15 * q * (1 - q);
          position("gondola", point, 345);
        }
      }
      if (id === "seeds") {
        document.querySelectorAll(".v-flower").forEach((part) => part.setAttribute("transform", `rotate(${wave * 4})`));
        node("bed").style.filter = `brightness(${1 + wave * .18})`;
      }
      if (id === "glass") document.querySelectorAll("#v-greenhouse [data-art-light],#v-nursery [data-art-light]")
        .forEach((part) => part.setAttribute("opacity", .5 + wave * .5));
      if (id === "cloth") sail.setAttribute("d", state.branch === "cart"
        ? `M-33-36Q0 ${-63 - wave * 5} 34-36L32-26Q0 ${-43 - wave * 3}-32-26Z`
        : `M-30-43Q-7 ${-68 - wave * 5} 30-42L29-24Q0 ${-40 - wave * 3}-29-25Z`);
    }, () => {
      restore();
      render(); Object.keys(actors).forEach((role) => pose(role));
    }, restore);
    render(); pump();
  }
  function render(preserveFrame = false) {
    if (!state) return;
    const scene = element("island-scene");
    scene.dataset.live = String(animated()); scene.dataset.branch = state.branch || "undecided";
    scene.dataset.busy = String(state.busy); element("island").classList.toggle("is-finished", state.finished);
    if (!preserveFrame) { world(visual); sort(); }
    element("island-count").textContent = `${state.order.length} / ${valleyItems.length}`;
    element("island-level-count").textContent = `${valleyItems.filter(({ id }) => visual[id] === 3).length} MAX`;
    element("island-controls").setAttribute("aria-busy", String(state.busy));
    element("island-skip").disabled = !state.busy;
    element("island-motion").setAttribute("aria-pressed", String(paused));
    element("island-motion").textContent = paused ? "Wznów animacje" : "Pauza animacji";
    for (const item of valleyItems) {
      const button = element(`valley-pick-${item.id}`), level = visual[item.id];
      button.setAttribute("aria-disabled", String(state.busy || paused));
      button.classList.toggle("placed", level > 0); button.classList.toggle("maxed", level === 3);
      button.querySelector("small").textContent = level === 3 ? "MAX · dotknij" : level ? `0${level} · dotknij` : "Rozwiń";
      button.setAttribute("aria-label", level ? `${item.name}: ${valleyStage(item.id, level, state.branch)}. Wypróbuj.`
        : `Dodaj: ${item.name}`);
    }
    node("description").textContent = `Przekształcona dolina. ${state.order.length} z 8 elementów. ` +
      valleyItems.filter(({ id }) => visual[id]).map((item) => `${item.name}: ${valleyStage(item.id, visual[item.id], state.branch)}`).join(". ");
    if (!element("island").hidden) setIslandMusicStage(visual.seeds >= 3 ? 2 : visual.water > 0 ? 1 : 0);
  }
  function nextHint(item, level) {
    const rule = valleyGrowthRule(item, level);
    if (!rule) return "Gotowe. Dotknięcie pozwala wypróbować ten element bez zużywania tury.";
    const missing = Object.entries(rule.needs).filter(([id, minimum]) => state.levels[id] < minimum);
    if (missing.length) return `Do kolejnego etapu przyda się: ${missing.map(([id, minimum]) =>
      `${valleyItems.find((entry) => entry.id === id).name} — «${valleyStage(id, minimum, state.branch)}»`).join("; ")}.`;
    return state.finished ? "W kolejnej próbie dodaj ten element wcześniej, by zdążył się rozwinąć."
      : "Ten element rozwinie się przy następnym nowym wyborze.";
  }
  function outcome() {
    if (built.delivered) return { full: Object.values(state.levels).every((level) => level === 3),
      title: state.branch === "water" ? "Żywa wyspa i poczta kwiatowa!" : "Ogrody małych podróżników!",
      text: "Zamiast pustych skał powstały tarasy, podziemia i połączone ogrody. Pierwsza przesyłka już dotarła." };
    if (state.levels.seeds < 2) return { title: "Wyspa czeka na ogród",
      text: "Ogród nie zdążył się zazielenić. W następnej próbie rozwiń go wcześniej i doprowadź wodę." };
    return { title: "Twoja przekształcona wyspa",
      text: "Każdy wybór zmienił teren. Do pierwszej dostawy zabrakło rozwiniętego drzewa, koła lub liny — obejrzyj ich etapy." };
  }
  function finish() {
    const returnToChoice = document.activeElement === element("island-skip"), inspecting = interactionOnly;
    state.busy = false; skipping = false; current = undefined; interactionOnly = false;
    element("island-scene").dataset.phase = "idle";
    Object.keys(actors).forEach((role) => { actors[role].handling = ""; pose(role); });
    if (state.order.length === valleyItems.length && !inspecting) {
      state.finished = true;
      const result = outcome();
      element("island-result-title").textContent = result.title; element("island-result-score").textContent = result.text;
      element("island-build-order").textContent = state.order.map((id) => valleyItems.find((item) => item.id === id).name).join(" → ");
      element("island-results").hidden = false; element("island-learning").replaceChildren();
      for (const item of valleyItems) {
        const details = document.createElement("details"), summary = document.createElement("summary"), text = document.createElement("p");
        summary.textContent = `${item.name} · ${visual[item.id]}/3 — ${valleyStage(item.id, visual[item.id], state.branch)}`;
        text.textContent = item.explanation; details.append(summary, text);
        if (valleyGrowthRule(item, visual[item.id])) {
          const hint = document.createElement("p"); hint.textContent = nextHint(item, visual[item.id]); details.append(hint);
        }
        for (const id of item.sources) {
          const panel = document.createElement("div"); panel.className = "feedback";
          appendStudySources(panel, questionBank.find((question) => question.id === id), () => state.finished); details.append(panel);
        }
        element("island-learning").append(details);
      }
      if (!document.hidden && !element("island").hidden) playSound(result.full ? "complete" : "finish");
    }
    render();
    element("island-status").textContent = inspecting ? inspectionText : state.finished ? outcome().text
      : "Świat już się zmienił. Dodaj nowy element lub dotknij istniejącego, żeby go wypróbować.";
    if (!element("island").hidden && !document.hidden) {
      if (state.finished && !inspecting) {
        element("island-result-title").focus({ preventScroll: true });
        element("island-result-title").scrollIntoView({ block: "start", behavior: "instant" });
      } else if (returnToChoice) {
        const next = valleyItems.find(({ id }) => !state.levels[id]);
        (inspecting ? lastChoice : next ? element(`valley-pick-${next.id}`) : lastChoice)?.focus({ preventScroll: true });
      }
    }
    startAmbient();
  }
  function runCurrent() {
    const token = generation, start = performance.now(), step = current, elapsed = step.elapsed || 0;
    const tick = (now) => {
      if (token !== generation || paused) return;
      const t = Math.min(1, (elapsed + now - start) / step.duration);
      step.progress = t; step.update(t);
      if (t < 1) frame = requestAnimationFrame(tick);
      else { frame = undefined; step.finish?.(); current = undefined; pump(); }
    };
    frame = requestAnimationFrame(tick);
  }
  function pump() {
    if (paused && !skipping) return;
    while (queue.length) {
      current = queue.shift()(); current.serial = ++stepSerial;
      element("island-scene").dataset.phase = current.label; element("island-status").textContent = current.text;
      if (animated()) { current.update(0); runCurrent(); return; }
      current.update(1); current.finish?.(); current = undefined;
    }
    finish();
  }
  function settle() {
    if (!state?.busy) return;
    paused = false; generation++; cancelAnimationFrame(frame); frame = undefined; skipping = true;
    if (current) { current.update(1); current.finish?.(); current = undefined; }
    pump();
  }
  function stop() {
    generation++; cancelAnimationFrame(frame); cancelAnimationFrame(ambient);
    current?.cancel?.();
    frame = undefined; ambient = undefined; lastFrame = 0; queue = []; current = undefined;
    clearMasks(); node("effects").replaceChildren();
  }
  function startAmbient() {
    cancelAnimationFrame(ambient); ambient = undefined; lastFrame = 0;
    if (!animated() || visual.wheel < 2 || state.branch !== "water") return;
    const token = generation;
    const tick = (now) => {
      if (token !== generation || !animated()) { ambient = undefined; return; }
      rotor -= lastFrame ? Math.min(50, now - lastFrame) / 16 : 0; lastFrame = now;
      node("rotor").setAttribute("transform", `rotate(${rotor})`); ambient = requestAnimationFrame(tick);
    };
    ambient = requestAnimationFrame(tick);
  }
  function start() {
    stop(); state = { levels: emptyValleyLevels(), placed: {}, branch: "", order: [], busy: false, finished: false };
    visual = emptyValleyLevels();
    built = { ...derive(visual), delivered: false, carAtFar: false, cartAtFar: false, nurseryFar: false };
    parcelOwner = ""; rotor = 0; skipping = false; paused = false; interactionOnly = false; lastChoice = undefined;
    node("world").append(node("parcel")); node("parcel").replaceChildren(make("use", { href: "#v-token-parcel" }));
    node("parcel").style.opacity = ""; show("parcel", false);
    node("source").style.opacity = ""; node("rotor").removeAttribute("transform");
    node("winch-rotor").removeAttribute("transform");
    for (let i = 0; i < 2; i++) node(`cart-rotor-${i}`).removeAttribute("transform");
    node("bed").style.filter = "";
    document.querySelectorAll("#v-greenhouse [data-art-light],#v-nursery [data-art-light]")
      .forEach((part) => part.removeAttribute("opacity"));
    element("island-controls").querySelectorAll(".upgrading").forEach((part) => part.classList.remove("upgrading"));
    node("mole-body").removeAttribute("transform"); node("sail-cloth").removeAttribute("transform");
    show("nursery-cover", true);
    document.querySelectorAll(".v-flower").forEach((part) => part.removeAttribute("transform"));
    for (const [role, point] of [["scout", [213, 353]], ["maker", [265, 376]], ["gardener", [125, 346]]]) {
      actors[role] = { node: node(`person-${role}`), point, direction: 1, carry: "" }; actorAt(role, point);
    }
    Object.keys(valleyArt.token).filter((id) => !["parcel", "bloom"].includes(id)).forEach((id) => show(`prop-${id}`, false));
    position("gondola", [345, 322], 335); position("cart", [287, 354], 360);
    element("island-results").hidden = true; element("island-learning").replaceChildren(); element("island-explanations").open = false;
    showScreen("island"); render(); element("island-scene").dataset.phase = "idle";
    element("island-status").textContent = "Wybierz pierwszy element. Od razu zmieni część wyspy.";
    element("island-title").focus({ preventScroll: true });
  }
  function pick(id) {
    if (element("island").hidden || state.busy || paused) return;
    const item = valleyItems.find((entry) => entry.id === id);
    if (!item) { notifyCourse("Nie rozpoznano elementu doliny."); return; }
    lastChoice = element(`valley-pick-${id}`);
    if (state.levels[id]) { inspect(id); return; }
    if (state.finished) return;
    state.order.push(id); state.placed[id] = state.order.length;
    const before = { ...visual }, result = advanceValley({ ...state.levels, [id]: 1 }, state.placed, state.order.length, state.branch);
    state.levels = result.levels; state.branch = result.branch; state.busy = true;
    placement(id);
    growth(result.changes, result.levels);
    const future = derive(result.levels);
    if (!built.delivered && future.transport && result.levels.seeds >= 2) {
      queue.push(() => {
        const remaining = queue; queue = []; deliver(); queue.push(...remaining);
        return { label: "delivery-ready", text: "Poczta może już wykonać pierwszą dostawę.", duration: 100, update() {} };
      });
    }
    if (!result.changes.length && before.seeds > 0 && before.seeds < 3 && before.water > 0) {
      add("garden-tending", "Ogrodnik podlewa młode rośliny. Tarasy są już częścią wyspy.", 450,
        (t) => pose("gardener", "work", t * 12), () => pose("gardener"));
    }
    render(); pump();
  }
  element("island-scene").innerHTML = valleyArt.svg; element("island-controls").replaceChildren();
  const sceneRoot = document.querySelector("#island-scene svg");
  const underworld = make("g", { id: "v-underworld", "clip-path": "url(#v-interior-mask)", "data-scene-layer": "interior" });
  const underFront = make("g", { id: "v-under-front", "clip-path": "url(#v-interior-mask)", "data-scene-layer": "interior-front" });
  sceneRoot.insertBefore(underworld, node("floor")); sceneRoot.insertBefore(underFront, node("floor"));
  underworld.append(node("mole"), node("workshop"));
  sceneRoot.insertBefore(node("tunnel"), underworld);
  for (const front of node("earthworks").querySelectorAll("[data-scene-front]")) {
    const source = front.closest("[data-valley]");
    front.dataset.valley = source.dataset.valley; front.dataset.level = source.dataset.level;
    underFront.append(front);
  }
  node("world").append(node("bridge"), node("bridge-front"), node("car-front"));
  position("car-front", [345, 322], 336);
  for (const part of sceneRoot.children) {
    if (part === node("rock")) break;
    if (["rect", "g", "path"].includes(part.tagName)) part.dataset.sceneBackground = "";
  }
  SceneStyle.apply(sceneRoot, { objects: [...node("world").children, ...underworld.children],
    terrain: [node("rock"), node("earthworks"), node("floor"), node("tunnel"), node("fall"), underFront] });
  for (const item of valleyItems) {
    const button = document.createElement("button");
    button.id = `valley-pick-${item.id}`; button.className = "valley-choice"; button.type = "button"; button.dataset.feedbackSound = "";
    button.innerHTML = `<svg viewBox="-25 -50 50 61" aria-hidden="true"><use href="#v-token-${item.id}"/></svg><span>${item.name}</span><small>Rozwiń</small>`;
    button.addEventListener("click", () => pick(item.id)); element("island-controls").append(button);
  }
  for (const id of ["open", "reset", "replay"]) element(`island-${id}`).addEventListener("click", start);
  element("island-skip").addEventListener("click", settle);
  element("island-motion").addEventListener("click", () => {
    paused = !paused;
    if (paused) {
      generation++; cancelAnimationFrame(frame); frame = undefined; cancelAnimationFrame(ambient); ambient = undefined; lastFrame = 0;
      if (current) current.elapsed = (current.progress || 0) * current.duration;
      element("island-status").textContent = "Pauza. Wznów animacje, aby kontynuować.";
    } else {
      element("island-status").textContent = current?.text || "Dodaj nowy element lub wypróbuj istniejący.";
      if (current) runCurrent(); else if (queue.length) pump();
    }
    render(true); startAmbient();
  });
  element("island-exit").addEventListener("click", () => {
    settle(); stop(); openSecretGames("island-open"); element("island-scene").dataset.live = "false";
  });
  motionPreference.addEventListener("change", () => {
    if (!state) return; if (motionPreference.matches) settle(); render(paused); startAmbient();
  });
  document.addEventListener("visibilitychange", () => {
    if (!state) return; if (document.hidden && !paused) settle(); render(paused); startAmbient();
  });
  document.addEventListener("iskra-screen-change", () => {
    if (state && element("island").hidden) { settle(); stop(); }
  });
  return { start, pick, settle, get state() { return state; }, get visual() { return visual; },
    get built() { return built; }, get current() { return current; }, get queueLength() { return queue.length; },
    get animating() { return frame !== undefined; }, actors, hand };
})();
