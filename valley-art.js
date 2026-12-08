"use strict";

const valleyArt = (() => {
  const slope = .45;
  const path = (points) => `M${points.map((point) => point.join(" ")).join("L")}Z`;
  const box = (x, y, width, depth, height, colors = ["#f3ce8c", "#dfb47a", "#ba8e57"]) => {
    const p = (u, v, z) => [x + u - v, y + (u + v) * slope - z];
    return `<path d="${path([p(-width / 2, -depth / 2, height), p(width / 2, -depth / 2, height),
      p(width / 2, depth / 2, height), p(-width / 2, depth / 2, height)])}" fill="${colors[0]}"/>
      <path d="${path([p(-width / 2, depth / 2, height), p(width / 2, depth / 2, height),
        p(width / 2, depth / 2, 0), p(-width / 2, depth / 2, 0)])}" fill="${colors[1]}"/>
      <path d="${path([p(width / 2, -depth / 2, height), p(width / 2, depth / 2, height),
        p(width / 2, depth / 2, 0), p(width / 2, -depth / 2, 0)])}" fill="${colors[2]}"/>`;
  };
  const diamond = (x, y, u, v) => path([[x - u + v, y - (u + v) * slope],
    [x + u + v, y + (u - v) * slope], [x + u - v, y + (u + v) * slope],
    [x - u - v, y + (v - u) * slope]]);
  const land = (points, depth, colors) => {
    const [left, back, right, front] = points;
    return `<path d="${path([left, front, [front[0], front[1] + depth], [left[0], left[1] + depth]])}" fill="${colors[1]}"/>
      <path d="${path([front, right, [right[0], right[1] + depth], [front[0], front[1] + depth]])}" fill="${colors[2]}"/>
      <path d="${path([left, back, right, front])}" fill="${colors[0]}"/>`;
  };
  const board = (a, b, width, thickness = 3, stone = false) => {
    const offset = [width / 2, width * slope / 2];
    const top = [a.map((n, i) => n - offset[i]), b.map((n, i) => n - offset[i]),
      b.map((n, i) => n + offset[i]), a.map((n, i) => n + offset[i])];
    return `<path d="${path([top[2], top[3], top[3].map((n, i) => n + (i ? thickness : 0)),
      top[2].map((n, i) => n + (i ? thickness : 0))])}" fill="${stone ? "#b49a70" : "#b68e59"}"/>
      <path d="${path(top)}" fill="${stone ? "#dfcba4" : "#e7c68f"}"/>`;
  };
  const bridgePoints = [[350, 323], [420, 270]];
  const bridge = Array.from({ length: 19 }, (_, i) => {
    const a = bridgePoints[0].map((n, j) => n + (bridgePoints[1][j] - n) * i / 19);
    const b = bridgePoints[0].map((n, j) => n + (bridgePoints[1][j] - n) * (i + .85) / 19);
    return board(a, b, 36);
  }).join("");
  const stairs = Array.from({ length: 12 }, (_, i) => {
    const a = [269 - i * 3.2, 273 + i * 3.5];
    return board(a, [a[0] - 3.2, a[1] + 1.5], 18, 3.5, true);
  }).join("");
  const flower = (color) => `<ellipse cy="1" rx="8" ry="3" fill="#5b7d44" opacity=".15"/>
    <path d="M-1 0V-22H1V0Z" fill="#679b50"/>
    <path d="M0-6Q-12-5-11-15-3-15 0-6Z" fill="#8cba65"/>
    <path d="M1-10Q5-20 12-18 12-11 1-10Z" fill="#72a756"/>
    <g fill="${color}"><ellipse cy="-26" rx="5" ry="8"/><ellipse cx="-7" cy="-21" rx="8" ry="5" transform="rotate(25 -7 -21)"/>
      <ellipse cx="7" cy="-21" rx="8" ry="5" transform="rotate(-25 7 -21)"/><ellipse cy="-17" rx="7" ry="5"/></g>
    <circle cy="-22" r="4" fill="#ffdf87"/>`;
  const arch = (x, y, width, height, depth = 8, side = -1) =>
    `<g transform="matrix(1 ${side * slope} 0 1 ${x} ${y})">
    <path d="M${-width / 2} 0V${-height + width / 2}a${width / 2} ${width / 2} 0 0 1 ${width} 0V0Z" fill="#5e4d39"/>
    <path d="M${-width / 2 + depth} ${-depth * slope}V${-height + width / 2}
    a${width / 2 - depth} ${width / 2 - depth} 0 0 1 ${width - depth * 2} 0V${-depth * slope}Z" fill="#89704e"/>
    <path d="M${-width / 2} 0H${width / 2}l${depth}-${depth * slope}H${-width / 2 + depth}Z" fill="#d2bb91"/></g>`;
  const dome = (width = 38) => `<ellipse cy="0" rx="${width}" ry="${width * .45}" fill="#9cbaa4"/>
    <path d="M${-width} 0C${-width - 1} ${-width * 1.65} ${width + 1} ${-width * 1.65} ${width} 0
      Q0 ${width * .86} ${-width} 0Z" fill="url(#v-glass)" opacity=".84"/>
    <path d="M${-width} 0Q0 ${width * .9} ${width} 0" fill="none" stroke="#77b8b6" stroke-width="2.2"/>
    <path d="M${-width * .7} ${-width * .28}Q${-width * .72} ${-width * .9} ${-width * .18} ${-width * 1.02}"
      fill="none" stroke="#e9fff0" stroke-width="3" stroke-linecap="round"/>
    <ellipse cy="1.5" rx="${width + 2}" ry="${width * .45}" fill="none" stroke="#d7c698" stroke-width="3"/>`;
  const mole = `<ellipse cy="1" rx="14" ry="5" fill="#66563e" opacity=".2"/>
    <path d="M-17 0Q-25-15-10-25 8-34 18-13L22-5Q11 7-17 0Z" fill="url(#v-mole-skin)"/>
    <ellipse cx="9" cy="-19" rx="9" ry="10" fill="#c1bba4"/>
    <ellipse cx="19" cy="-15" rx="5" ry="3" fill="#e2b9a2"/><circle cx="11" cy="-22" r="1.6" fill="#575348"/>
    <path d="m-16-2 9-5 5 7m9-2 8-6 6 6" fill="#ded6bd"/>`;
  const tree = `<ellipse cy="3" rx="32" ry="12" fill="#557747" opacity=".18"/>
    <path d="M-9 4Q-4-26-10-48L-19-65-9-67 1-47 10-66 16-61 8-34Q4-11 13 3Z" fill="url(#v-bark)"/>
    <path d="M-5-41Q1-22-2-2" fill="none" stroke="#e6c58e" stroke-width="2.2"/>
    <g fill="url(#v-leaf-ball)"><ellipse cx="-19" cy="-64" rx="24" ry="22"/>
      <ellipse cx="19" cy="-68" rx="25" ry="24"/><ellipse cy="-84" rx="27" ry="25"/></g>
    <path d="M-30-73Q-28-86-15-83M-9-95q8-10 18-3" fill="none" stroke="#c5e691" stroke-width="3" stroke-linecap="round"/>`;
  const earth = (() => {
    const left = (x, depth) => [x, 318 + (x - 54) * slope + depth];
    const right = (x, depth) => [x, 398 - (x - 232) * slope + depth];
    const patch = (points, color) => `<path d="${path(points)}" fill="${color}"/>`;
    const rooms = `<g data-valley="shovel" data-level="1" data-reveal="cut">
      ${patch([right(248, 25), right(396, 25), right(396, 122), right(248, 122)], "#70583e")}
      ${patch([right(259, 22), right(402, 22), right(402, 115), right(259, 115)], "#997b54")}
      ${arch(270, 502, 32, 63)}${arch(355, 464, 58, 70)}
      ${patch([right(248, 122), right(396, 122), right(409, 116), right(261, 116)], "#e0c49a")}
      ${Array.from({ length: 14 }, (_, i) => {
        const x = 373 - i * 7.7, p = right(x, 30 + i * 5.2);
        return board(p, [p[0] - 4.5, p[1] + 1], 17, 4, true);
      }).join("")}
    </g><g data-valley="shovel" data-level="2" data-reveal="cut">
      ${arch(267, 428, 28, 36)}${arch(385, 388, 24, 35)}
      ${[267, 325, 386].map((x) => { const p = right(x, 119); return box(...p, 4, 4, 65); }).join("")}
      ${board(right(254, 67), right(396, 67), 12, 4)}
    </g><g data-valley="shovel" data-level="3" data-reveal="cut">
      ${arch(295, 489, 40, 30)}
      <path d="M282 483Q302 493 321 478" fill="none" stroke="#76bce6" stroke-width="7"/>
      ${box(341, 451, 15, 11, 12, ["#e6c88f", "#c5a06a", "#a57f4e"])}
    </g>`;
    const gardens = [0, 1, 2].map((row) => {
      const depth = 26 + row * 37, a = left(65, depth), b = left(221, depth);
      const inner = (p) => [p[0] + 14, p[1] - 6.3];
      return `<g data-valley="seeds" data-level="1" data-reveal="cut">
        ${patch([[a[0], a[1] - 27], [b[0], b[1] - 27], b, a], row % 2 ? "#99784d" : "#a58658")}
        ${patch([a, b, inner(b), inner(a)], "#b9a16f")}
        ${patch([a, b, [b[0], b[1] + 4], [a[0], a[1] + 4]], "#8e754e")}
      </g><g data-valley="seeds" data-level="2">
        ${patch([a, b, inner(b), inner(a)], "#8ebd65")}
        ${[87, 124, 160, 197].map((x, i) => {
          const p = left(x, depth - 3);
          return `<g transform="translate(${p.join(" ")}) scale(.46)">${flower(i % 2 ? "#e5cb7c" : "#94bf72")}</g>`;
        }).join("")}
      </g><g data-valley="seeds" data-level="3">
        ${[101, 146, 188].map((x, i) => {
          const p = left(x, depth - 4);
          return `<g transform="translate(${p.join(" ")}) scale(.55)">${flower(i % 2 ? "#eaa27f" : "#f5d485")}</g>`;
        }).join("")}
      </g>`;
    }).join("");
    const roots = `<g data-valley="timber" data-level="1">
      <path d="M111 320Q99 352 115 380T101 449M111 333Q138 364 160 382T193 451"
        fill="none" stroke="#a57f50" stroke-width="10" stroke-linecap="round"/>
      <path d="M109 320Q97 352 113 380T99 449M109 333Q136 364 158 382T191 451"
        fill="none" stroke="#d4b481" stroke-width="5" stroke-linecap="round"/>
    </g><g data-valley="timber" data-level="3">
      ${[[101, 449], [193, 451]].map(([x, y]) =>
        `<ellipse cx="${x}" cy="${y}" rx="16" ry="9" fill="#88b765"/><ellipse cx="${x - 3}" cy="${y - 3}" rx="12" ry="7" fill="#b0d780"/>`).join("")}
    </g>`;
    const port = `<g data-valley="rope" data-level="1" data-reveal="cut">
      <path d="M495 307 571 273V433L501 470Z" fill="#806646"/>
      ${Array.from({ length: 26 }, (_, i) => {
        const phase = i / 25, x = phase < .5 ? 562 - phase * 110 : 507 + (phase - .5) * 112;
        const y = 282 + phase * 168;
        return board([x, y], [x - 2, y + 3], 18, 5, true);
      }).join("")}
      ${box(535, 464, 21, 17, 7, ["#dbc49b", "#ba9b6d", "#9d8057"])}
    </g><g data-valley="glass" data-level="2" data-reveal="cut">
      ${arch(429, 430, 97, 128, 10, 1)}
      <g transform="matrix(1 ${slope} 0 1 429 404)">
        <path d="M-39 4H39V8H-39Z" fill="#ad8e61"/><path d="M-39 4H39L48-1H-30Z" fill="#dfc798"/>
        <path d="M-34 8H-30V26H-34Zm64 0H34V26H30Z" fill="#ba9968"/>
        <path d="M-36 4V-39H-33V4Zm69 0V-39H36V4Z" fill="#dfc492"/>
      </g>
    </g><g data-valley="glass" data-level="3" data-requires="water:2,wheel:3,rope:2"
      transform="matrix(1 ${slope} 0 1 429 404)">
      <ellipse cy="-2" rx="29" ry="7" fill="#8cbdb8"/>
      <ellipse cy="-3" rx="26" ry="5.5" fill="url(#v-water-texture)"/>
      <path d="M-17-2q8 3 16 0m8-1 10 1" fill="none" stroke="#d4f4fa" stroke-width="1"/>
    </g><g data-valley="cloth" data-level="3" transform="matrix(1 ${slope} 0 1 429 404)">
      <path d="M-41-39Q0-65 41-39L40-29Q0-47-40-29Z" fill="url(#v-sail-material)"/>
      <path d="M-41-39Q0-52 41-39Q0-33-41-39Z" fill="#f7c7a6"/>
    </g>`;
    return rooms + gardens + roots + port;
  })();
  const token = {
    shovel: `<g transform="translate(0 -3) scale(.8)">${mole}</g>`,
    water: `<path d="M0-36C-5-25-16-16-15-7-13 9 14 9 16-7 17-17 5-27 0-36Z" fill="url(#v-drop)"/><path d="M-8-8q-2-10 4-15" fill="none" stroke="#d7f6ff" stroke-width="3" stroke-linecap="round"/>`,
    timber: `<g transform="translate(0 1) scale(.45)">${tree}</g>`,
    wheel: `<g transform="matrix(.9 .405 0 1 0 -12)"><path d="M14 0A14 14 0 1 0-14 0 14 14 0 1 0 14 0ZM10 0A10 10 0 1 0-10 0 10 10 0 1 0 10 0Z" fill="#d9b47a" fill-rule="evenodd"/><path d="M-11 0H11M0-11V11m-8-8 16 16M-8 8 8-8" stroke="#e9c78e" stroke-width="2.5"/><circle r="3" fill="#ac8350"/></g>`,
    rope: `<path d="M-12 0V-26Q-12-43 3-37 14-34 11-22L8-10" fill="none" stroke="#ae8952" stroke-width="4" stroke-linecap="round"/>
      <path d="M-13 0V-26Q-13-41 2-36 12-33 10-22L7-10" fill="none" stroke="#edcd93" stroke-width="2" stroke-linecap="round"/>
      <circle cx="7" cy="-13" r="7" fill="#c79b61"/><circle cx="6" cy="-14" r="5" fill="#f3d9a3"/><circle cx="6" cy="-14" r="1.7" fill="#a88150"/>
      ${box(5, 5, 10, 7, 5)}`,
    seeds: `${box(0, 3, 14, 11, 6, ["#91bd6d", "#a38a59", "#8d744c"])}<g transform="translate(-2 -2) scale(.8)">${flower("#efb27b")}</g>`,
    glass: dome(18),
    cloth: `<path d="M-1 3V-35H2V3Z" fill="#c3a36b"/><path d="M2-35Q29-25 17-8L2-13Z" fill="url(#v-sail-material)"/><path d="M2-35Q17-32 19-18" fill="none" stroke="#ffdbc0" stroke-width="1.5"/>`,
    parcel: box(0, 0, 10, 8, 11) + `<path d="M-4-10 4-6V2" fill="none" stroke="#a9814d" stroke-width="2"/><path d="M0-3Q-7-12-8-6-5-1 0-3M0-3q3-10 7-7 1 5-7 7" fill="#91b968"/>`,
    bloom: flower("#f3ba83"),
  };
  const people = ["scout", "maker", "gardener"].map((role) => `<g id="v-person-${role}" data-depth="0">
    <ellipse class="v-shadow" cy="0" rx="8" ry="3" fill="#556e43" opacity=".2"/>
    <g class="v-person-body" transform="scale(.68)">
      <g fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path class="v-leg-back" d="M-4-13-6-1" stroke="#c6ce88" stroke-width="6"/>
        <path class="v-arm-back" d="M-6-31-12-18" stroke="#d7dd92" stroke-width="6"/>
        <path class="v-leg-front" d="M4-13 6-1" stroke="#f8fba7" stroke-width="6"/>
        <path class="v-arm-front" d="M6-31 12-18" stroke="#f8fba7" stroke-width="6"/>
      </g>
      <path d="M-8-32Q0-37 8-32Q13-18 5-12H-5Q-13-18-8-32Z" fill="url(#v-skin-body)"/>
      <circle cy="-46" r="13" fill="url(#v-skin-head)"/>
      <g class="v-hand-back"><circle r="3" fill="#f7f9a5"/></g>
      <g class="v-hand-front"><circle r="3" fill="#ffffb6"/></g>
    </g></g>`).join("");
  const assets = `<g id="v-workshop" data-depth="465" transform="translate(355 459)">
      ${box(0, 0, 20, 10, 16)}
      ${box(-11, 0, 3, 3, 25)}${box(11, 10, 3, 3, 25)}
      <ellipse cy="-18" rx="8" ry="4" fill="#e9b680"/><path d="M-6-18Q-9-32 0-33 10-31 6-18Z" fill="url(#v-pot)"/>
      <ellipse cy="-32" rx="3" ry="1.5" fill="#ac7850"/>
    </g>
    <g id="v-tree" transform="translate(113 313)" data-depth="315">
      <g id="v-tree-body">${tree}</g>
      <g id="v-tree-fruit" data-valley="timber" data-level="3" fill="url(#v-fruit)"><circle cx="-24" cy="-64" r="5"/><circle cx="24" cy="-73" r="5"/><circle cx="3" cy="-92" r="5"/></g>
    </g>
    <g id="v-mole" transform="translate(347 413)" data-depth="416"><g id="v-mole-body">${mole}</g></g>
    <g id="v-nursery" transform="translate(184 361)" data-depth="365">
      ${box(0, 1, 15, 11, 3, ["#d3bd8f", "#b79968", "#9d8055"])}
      <path d="M-1 0V-12H1V0Z" fill="#7fa758"/><path d="M0-8Q-10-14-10-8-4-4 0-8M0-8Q9-17 10-10 5-6 0-8" fill="#abd282"/>
      <g id="v-nursery-cover">${dome(18)}</g>
    </g>
    <g id="v-sail" transform="translate(345 328)" data-depth="334">
      ${box(-24, 4, 3, 3, 46)}${box(24, 24, 3, 3, 46)}
      <g id="v-sail-cloth"><path d="M-30-43Q-7-68 30-42L29-24Q0-40-29-25Z" fill="url(#v-sail-material)"/>
        <path d="M-30-43Q2-55 30-42Q0-36-30-43Z" fill="#f7c7a6"/>
        <path d="M-24-40Q-4-49 14-43" fill="none" stroke="#ffe0bf" stroke-width="2"/></g>
    </g>
    <g id="v-sluice" transform="translate(213 280)" data-depth="282">
      ${box(-11, 0, 3, 3, 17)}${box(11, 10, 3, 3, 17)}
      <path d="M-11-8 11 2V-6L-11-16Z" fill="#d0aa72"/>
      <path d="M0-11V-25" stroke="#9e8457" stroke-width="1.5"/>
      <path d="m-4-25 8 3" stroke="#e1c28a" stroke-width="2"/>
    </g>
    <g id="v-wheel" transform="translate(291 344)" data-depth="346">
      <g class="v-wheel-support">${box(-18, 1, 3, 3, 23)}${box(18, 14, 3, 3, 23)}</g>
      <g id="v-waterwheel" transform="matrix(.9 .405 0 1 0 -19)"><g id="v-rotor">
        <path d="M23 0A23 23 0 1 0-23 0 23 23 0 1 0 23 0ZM18 0A18 18 0 1 0-18 0 18 18 0 1 0 18 0Z" fill="#a87b4c" fill-rule="evenodd" transform="translate(5 -2.25)"/>
        <path d="M23 0A23 23 0 1 0-23 0 23 23 0 1 0 23 0ZM18 0A18 18 0 1 0-18 0 18 18 0 1 0 18 0Z" fill="url(#v-wood)" fill-rule="evenodd"/>
        <path d="M-20 0H20M0-20V20M-14-14 14 14M-14 14 14-14" stroke="#ebca92" stroke-width="3"/>
        ${Array.from({ length: 8 }, (_, i) => `<g transform="rotate(${i * 45})"><path d="M-7-27H7V-20H-7Z" fill="#be955e"/><path d="M-7-27H7L10-29H-4Z" fill="#ebc68c"/></g>`).join("")}
        <circle r="4" fill="#a7804d"/></g></g>
    </g>
    <g id="v-winch" transform="translate(291 344)" data-depth="346">
      ${box(0, 3, 24, 13, 5)}
      ${box(-11, 0, 3, 3, 21)}${box(11, 10, 3, 3, 21)}
      <g transform="matrix(.9 .405 0 1 0 -19)"><g id="v-winch-rotor">
        <circle cx="4" cy="-2" r="15" fill="#ab814d"/><circle r="15" fill="url(#v-wood)"/>
        <circle r="9" fill="#cfa56b"/><path d="M-9 0H9M0-9V9" stroke="#efd39a" stroke-width="2.5"/>
        <path d="M0 0 13 6" stroke="#a9814d" stroke-width="3"/><circle cx="13" cy="6" r="3" fill="#f3d9a1"/>
      </g></g>
    </g>
    <g id="v-cart" transform="translate(287 354)" data-depth="360">
      <g id="v-cart-body">${box(0, -6, 25, 13, 9)}
        ${[-19, 17].map((x, i) => `<g transform="translate(${x} -7) matrix(.45 .2025 0 .5 0 0)">
          <g id="v-cart-rotor-${i}"><circle r="14" fill="#b68e59"/><circle r="10" fill="#e9c88d"/>
          <path d="M-11 0H11M0-11V11m-8-8 16 16M-8 8 8-8" stroke="#ad8553" stroke-width="2.5"/><circle r="3" fill="#f3d9a1"/></g></g>`).join("")}
        <path d="m18-9 0-21" fill="none" stroke="#d7af74" stroke-width="3"/>
        <g class="v-stage" data-item="wheel" data-level="3">
          <path d="M-10-19 9-10V-2M-8-16 11-7" fill="none" stroke="#967749" stroke-width="2.8"/>
          <path d="M-10-19 9-10V-2" fill="none" stroke="#e4c892" stroke-width="1.2"/>
        </g>
      </g>
    </g>
    <g id="v-station" data-depth="333" transform="translate(345 328)">
      ${box(0, 2, 18, 14, 5)}
      ${[-15, 15].map((x) => box(x, 0, 3, 3, 62)).join("")}
      ${box(0, -60, 33, 5, 5)}
      <circle cy="-68" r="8" fill="#c6985f"/><circle cx="-2" cy="-70" r="5" fill="#ebca91"/>
    </g>
    <g id="v-remote" data-depth="270" transform="translate(445 265)">
      ${box(0, 2, 18, 14, 5)}
      ${[-15, 15].map((x) => box(x, 0, 3, 3, 62)).join("")}
      ${box(0, -60, 33, 5, 5)}
      <circle cy="-68" r="8" fill="#c6985f"/><circle cx="-2" cy="-70" r="5" fill="#ebca91"/>
    </g>
    <g id="v-greenhouse" transform="translate(515 267)" data-depth="276">
      <g>
        ${box(0, 0, 28, 23, 5, ["#e6d5aa", "#c5ac7f", "#a58b60"])}
        <g transform="translate(0 -5)">${dome(37)}</g>
        <ellipse cx="9" cy="-14" rx="5" ry="7" fill="#71aaa8"/><path d="M5-15h8v14H5Z" fill="#d9c99b"/>
      </g>
      <g class="v-stage" data-item="glass" data-level="3"><g transform="translate(-10 -2) scale(.65)">${flower("#efb27b")}</g><g transform="translate(13 -4) scale(.7)">${flower("#f2d394")}</g></g>
    </g>
    <g id="v-awning" data-depth="364" transform="translate(166 346)">
      ${box(-29, 0, 2, 2, 37)}${box(29, 17, 2, 2, 37)}
      <g id="v-awning-cloth">
        <path d="M-33-36Q0-63 34-36L32-26Q0-43-32-26Z" fill="url(#v-sail-material)"/>
        <path d="M-33-36Q0-49 34-36Q0-30-33-36Z" fill="#f8ceb0"/></g>
    </g>
    ${[[132, 330], [150, 321], [164, 339], [183, 331]].map(([x, y], i) => `<g id="v-plant-${i}" transform="translate(${x} ${y})" data-depth="${y}">
      <g class="v-stage v-sprout" data-item="seeds" data-level="2"><path d="M-1 0V-13H1V0Z" fill="#719951"/><path d="M0-8Q-12-6-12-16-3-18 0-8Z" fill="#a3c77a"/><path d="M1-8Q5-21 13-17 13-8 1-8Z" fill="#7fac61"/></g>
      <g class="v-stage v-flower" data-item="seeds" data-level="3">${flower(i % 2 ? "#f2cd88" : "#efb07b")}</g>
    </g>`).join("")}`;
  const svg = `<svg viewBox="0 100 640 490" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="v-title v-description">
    <title id="v-title">Poczta nad wąwozem</title><desc id="v-description">Dwa skalne tarasy nad zatoką. Mieszkańcy budują ogród, most i pocztę linową.</desc>
    <defs>
      <radialGradient id="v-skin-head" cx=".28" cy=".2" r=".85"><stop stop-color="#ffffdc"/><stop offset=".62" stop-color="#ffffad"/><stop offset="1" stop-color="#d9dd86"/></radialGradient>
      <linearGradient id="v-skin-body"><stop stop-color="#ffffc2"/><stop offset="1" stop-color="#d8dd85"/></linearGradient>
      <linearGradient id="v-stone"><stop stop-color="#ead9b2"/><stop offset=".6" stop-color="#dcc79f"/><stop offset="1" stop-color="#bea57c"/></linearGradient>
      <radialGradient id="v-mole-skin" cx=".28" cy=".2" r=".95"><stop stop-color="#d8d0b8"/><stop offset=".65" stop-color="#969987"/><stop offset="1" stop-color="#747b70"/></radialGradient>
      <radialGradient id="v-leaf-ball" cx=".3" cy=".2" r=".9"><stop stop-color="#c5e890"/><stop offset=".6" stop-color="#9bca70"/><stop offset="1" stop-color="#6da557"/></radialGradient>
      <linearGradient id="v-bark"><stop stop-color="#e6c58e"/><stop offset=".55" stop-color="#c39b61"/><stop offset="1" stop-color="#9a7649"/></linearGradient>
      <radialGradient id="v-fruit" cx=".3" cy=".25"><stop stop-color="#ffd79c"/><stop offset="1" stop-color="#e7a16b"/></radialGradient>
      <radialGradient id="v-drop" cx=".28" cy=".23" r=".9"><stop stop-color="#b9ecfc"/><stop offset=".6" stop-color="#78baf6"/><stop offset="1" stop-color="#4093d6"/></radialGradient>
      <radialGradient id="v-glass" cx=".28" cy=".2" r=".95"><stop stop-color="#defbed"/><stop offset=".55" stop-color="#9edfd7"/><stop offset="1" stop-color="#55a6b0"/></radialGradient>
      <linearGradient id="v-sail-material" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#f8c5a5"/><stop offset=".6" stop-color="#eda487"/><stop offset="1" stop-color="#cf826f"/></linearGradient>
      <radialGradient id="v-pot" cx=".25" cy=".2"><stop stop-color="#f4c48f"/><stop offset="1" stop-color="#bc8255"/></radialGradient>
      <linearGradient id="v-wood"><stop stop-color="#f2d295"/><stop offset="1" stop-color="#c4955e"/></linearGradient>
      <radialGradient id="v-gold"><stop stop-color="#fff5a8" stop-opacity=".85"/><stop offset="1" stop-color="#ffc13d" stop-opacity="0"/></radialGradient>
      <clipPath id="v-left-top"><path d="M54 318 232 238 410 318 232 398Z"/></clipPath>
      <clipPath id="v-grass-mask"><ellipse id="v-grass-radius" cx="176" cy="324" rx="0" ry="0"/></clipPath>
      <clipPath id="v-channel-mask"><path d="M191 264 237 285V303L280 323V356L302 366" fill="none" stroke="white" stroke-width="1"/></clipPath>
      <clipPath id="v-build-mask"><rect x="0" y="130" width="640" height="450"/></clipPath>
      <pattern id="v-water-texture" width="24" height="18" patternUnits="userSpaceOnUse"><rect width="24" height="18" fill="#78baf6"/><path d="m3 5 4 1m9 6 3-1" fill="none" stroke="#a9d8fa" stroke-width="1"/><path d="m12 3 3 1M3 15l3-1" stroke="#509fdd" stroke-width=".8"/></pattern>
      ${Object.entries(token).map(([id, art]) => `<g id="v-token-${id}">${art}</g>`).join("")}
    </defs>
    <rect x="0" y="100" width="640" height="490" fill="#64c8f4"/>
    <g fill="#d8f1ed" opacity=".7"><path d="M71 175Q64 162 80 157 91 135 109 151 130 140 140 157 158 156 155 173Z"/><path d="M402 143Q398 133 410 129 418 112 435 125 452 119 458 133 470 132 470 142Z"/></g>
    <path d="M53 474 230 555 430 469 602 464 481 552 257 580Z" fill="#246d79" opacity=".25"/>
    <g id="v-rock">
      ${land([[365, 250], [470, 202], [586, 254], [481, 302]], 188, ["#bea072", "#ae8f63", "#8e734e"])}
      <path id="v-far-meadow" d="M365 250 470 202 586 254 481 302Z" fill="#a5c982"/>
      ${land([[54, 318], [232, 238], [410, 318], [232, 398]], 144, ["#c2a376", "#ad8d61", "#94744e"])}
      <g fill="none" stroke="#dbbd91" stroke-width="1" opacity=".18"><path d="m54 361 178 80 178-80M54 414l178 80 178-80M365 296l116 52 105-48m-221 65 116 52 105-48"/></g>
      <g id="v-meadow" clip-path="url(#v-left-top)"><path d="M54 318 232 238 410 318 232 398Z" fill="#88c879" clip-path="url(#v-grass-mask)"/></g>
      ${land([[112, 265], [205, 223], [285, 259], [192, 301]], 40, ["#cbb088", "#b3976c", "#a0845c"])}
      ${Array.from({ length: 5 }, (_, i) => board([269 - i * 7.6, 273 + i * 8.4],
        [264 - i * 7.6, 276 + i * 8.4], 10, 5, true)).join("")}
    </g>
    <g id="v-earthworks">${earth}</g>
    <g id="v-floor">
      <g id="v-bed"><path d="${diamond(153, 331, 30, 22)}" fill="#a48960"/><path d="${diamond(153, 332, 27, 20)}" fill="#bda37b"/>
        <path d="m124 326 38 17m-27-22 38 17m-26-22 38 17" stroke="#a18b60" stroke-width="1.5"/></g>
      <g id="v-source"><path d="${diamond(191, 264, 21, 18)}" fill="#8d7854"/>
        <path d="${diamond(191, 267, 18, 15)}" fill="#725e41"/>
        <path d="${diamond(191, 271, 18, 15)}" fill="url(#v-water-texture)"/>
        <path d="m181 272 7 2m10-4 5 2" fill="none" stroke="#c2e6fa" stroke-width="1"/></g>
      <g id="v-channel"><path id="v-channel-bank" d="M213 273 237 285V303L280 323V356L302 366M249 309 182 339" fill="none" stroke="#8d7854" stroke-width="15" stroke-linejoin="miter"/>
        <path d="M213 277 232 286V306L275 325V359L300 370M246 313 182 342" fill="none" stroke="#78baf6" stroke-width="10" stroke-linejoin="miter"/>
        <path class="v-current" d="m244 312-9 4m34 7 7 3m-75 9-9 4" fill="none" stroke="#bce1fb" stroke-width="1.5"/>
      </g>
      <g id="v-crossing">${box(275, 343, 32, 12, 4, ["#dfcba4", "#baa078", "#a58b63"])}
        ${box(231, 319, 12, 9, 4, ["#dfcba4", "#baa078", "#a58b63"])}</g>
      <g id="v-stairs">${stairs}</g>
      <g data-valley="rope" data-level="1">
        ${box(345, 332, 6, 6, 7, ["#d9c89f", "#b8a379", "#95805b"])}
        ${box(445, 269, 6, 6, 7, ["#d9c89f", "#b8a379", "#95805b"])}
        <ellipse cx="345" cy="328" rx="2.5" ry="1.5" fill="#907c59"/>
        <ellipse cx="445" cy="265" rx="2.5" ry="1.5" fill="#907c59"/>
      </g>
      <g data-valley="water" data-level="3" id="v-terrace-water">
        <path d="M182 342 145 359V385L80 356V393L150 424V461L90 434V478" fill="none" stroke="#5d97b0" stroke-width="8" stroke-linejoin="round"/>
        <path d="M182 342 145 359V385L80 356V393L150 424V461L90 434V478" fill="none" stroke="#78baf6" stroke-width="5.5" stroke-linejoin="round"/>
        <path d="M144 361V382m-65-24v32m70 36v32m-60-22v39" fill="none" stroke="#bce6f8" stroke-width="1.2"/>
        <ellipse cx="90" cy="478" rx="15" ry="5.5" fill="#8bcdf0"/>
      </g>
    </g>
    <g id="v-fall"><path d="M294 364 307 369V510L294 505Z" fill="#5ba8ef"/><path d="M296 366V506" stroke="#a6d7f6" stroke-width="2"/>
      <ellipse cx="300" cy="510" rx="20" ry="7" fill="#8fcdf4"/><path d="M288 510q12 7 25 0" fill="none" stroke="#d2edfb" stroke-width="1.2"/></g>
    <g id="v-tunnel" data-valley="timber" data-level="2">${arch(355, 464, 58, 70)}</g>
    <g id="v-bridge">${bridge}
      <path id="v-bridge-ropes" d="M332 315 402 262M368 331 438 278" fill="none" stroke="#a88a5b" stroke-width="2"/>
    </g>
    <g id="v-cable"><path d="M345 260Q395 236 445 197M345 265Q395 241 445 202" fill="none" stroke="#a78d64" stroke-width="2"/>
      <path id="v-drive-belt" d="M308 330 335 308 342 270Q345 263 348 271L341 312 312 334Q306 336 308 330Z" fill="none" stroke="#967b51" stroke-width="2"/>
    </g>
    <g id="v-world">${assets}${people}
      ${["scout", "maker", "gardener"].map((role) => `<g id="v-contact-${role}" fill="#ffffb6" pointer-events="none"></g>`).join("")}
      <g id="v-gondola" transform="translate(345 322)" data-depth="335">
        <path d="M-16-20V-52L0-62 16-52V-20" fill="none" stroke="#bd9b67" stroke-width="2"/>
        ${box(0, 0, 17, 11, 14)}
        <g id="v-car-load" transform="translate(0 -14)"></g>
        <path d="M-28-20 0-7 28-20V-9L0 4-28-9Z" fill="#d7ae75"/>
        <path d="M0-7 28-20V-9L0 4Z" fill="#b88d55"/>
        <g id="v-car-roof"><path d="M-22-48 0-60 22-48 0-37Z" fill="#f5c48d"/><path d="M-22-48 0-37V-31L-22-42Z" fill="#dd9c67"/></g>
      </g>
      ${Object.keys(token).filter((id) => !["parcel", "bloom"].includes(id)).map((id) =>
        `<g id="v-prop-${id}"><use href="#v-token-${id}"/></g>`).join("")}
      <g id="v-parcel"><use href="#v-token-seeds"/></g>
    </g>
    <g id="v-effects" pointer-events="none"></g>
    <g fill="none" stroke="#b9e8ef" stroke-width="1.5" opacity=".6"><path d="M29 475h23m480 57h35M79 548h19m490-102h18"/></g>
  </svg>`;
  return { svg, token, box, board, bridgePoints, slope, dome };
})();
