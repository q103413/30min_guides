import React, { useRef, useEffect } from "react";

// Deterministic dusk panorama, repainted only on resize.
function paint(canvas) {
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  if (!w || !h) return;
  const ctx = canvas.getContext("2d"),
    d = Math.min(devicePixelRatio + 0.4, 2);
  canvas.width = w * d;
  canvas.height = h * d;
  ctx.scale(d, d);
  let seed = 78921;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const { sin, cos, abs, exp } = Math;
  const sx = w * (w < 610 ? 0.746 : 0.63),
    sy = h * 0.54,
    r = h * 0.245,
    sea = h * 0.735;
  const grad = (y, b, colors) => {
    const g = ctx.createLinearGradient(0, y, 0, b);
    colors.forEach((s, i) => g.addColorStop(i / (colors.length - 1), s));
    return g;
  };
  function glow(x, y, r, c, ratio = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(ratio, 1);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, c);
    g.addColorStop(1, c.slice(0, 7) + "00");
    ctx.fillStyle = g;
    ctx.fillRect(-r, -r, r * 2, r * 2);
    ctx.restore();
  }
  function poly(points, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fill();
  }
  const rect = (x, y, width, height, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
  };
  rect(
    0,
    0,
    w,
    h,
    grad(0, sea, ["#18154b", "#41348d", "#9258d3", "#ed7cbd", "#ff929b"]),
  );
  glow(sx, sy, h * 0.76, "#ff729c", 1.85);
  glow(sx - w * 0.26, h * 0.05, h * 0.66, "#654afb7a", 1.6);
  // Star dust and distant constellations
  for (let i = 0; i < w * 1.05; i++) {
    const x = rnd() * w,
      y = rnd() ** 1.5 * sea,
      s = rnd() ** 6 * 1.4 + 0.36;
    ctx.globalAlpha = rnd() * 0.75 + 0.12;
    rect(x, y, s, s, "#fff4fa");
    if (i % 48 === 0) {
      glow(x, y, 9, "#ffcbee");
      rect(x - 0.4, y - 3, 0.8, 6, "white");
      rect(x - 2, y - 0.4, 4, 0.8, "white");
    }
  }
  ctx.globalAlpha = 1;
  for (let i = 0; i < 5; i++) {
    const x = w * (0.27 + 0.15 * i),
      y = h * (0.13 + rnd() * 0.26),
      len = 18 + rnd() * 55;
    const g = ctx.createLinearGradient(x, y, x + len, y - len * 0.45);
    g.addColorStop(0, "#fff8f4");
    g.addColorStop(1, "#fff0");
    poly(
      [
        [x, y],
        [x + len, y - len * 0.45],
        [x + 2, y - 1.8],
      ],
      g,
    );
    glow(x, y, 5, "#ffffffb0");
  }
  // Long wisps catching the last light
  for (let i = 0; i < 40; i++) {
    let x = rnd() * w,
      y = h * (0.13 + rnd() * 0.48),
      size = rnd() * 0.12 * w;
    if (abs(x - sx) < r * 1.3) continue;
    for (let j = 0; j < 45; j++) {
      const dx = rnd() * size,
        dy = sin(dx * 0.07) * 2 + rnd() ** 3 * 13;
      rect(
        x + dx,
        y - dy + dx * 0.06,
        rnd() * size * 0.7,
        1 + rnd() * 3,
        j % 4 ? "#ffa8d112" : "#59389012",
      );
    }
  }
  glow(sx, sy, r * 2.65, "#ff9074");
  glow(sx, sy, r * 1.42, "#ffd79b");
  ctx.beginPath();
  ctx.arc(sx, sy, r, 0, Math.PI * 2);
  ctx.fillStyle = grad(sy - r, sy + r, ["#fff6cb", "#ffce95", "#ff8c91"]);
  ctx.fill();
  for (let i = 0; i < 5; i++)
    rect(sx - r, sy + r * (0.04 + 0.15 * i), r * 2, 1 + i * 0.55, "#fe928a8c");
  const ridges = [
    "#b760b8",
    "#8349a8",
    "#583795",
    "#392679",
    "#231957",
    "#171339",
  ];
  const profile = (x, i) => {
    const dx = (x - sx) / h,
      k = abs(dx);
    return (
      sea +
      (i - 5) * h * 0.031 +
      9 -
      h *
        Math.min(1, k * 0.94) *
        (0.18 +
          0.074 * sin(x * 0.027 + i * 31) +
          0.052 * cos(x * 0.049 + i * 12) +
          0.028 * sin(x * 0.106 + 12 * i) +
          0.022 * cos(x * 0.21 + 7 * i) +
          0.014 * sin(x * 0.53)) +
      i * 2
    );
  };
  for (let i = 0; i < ridges.length; i++) {
    const ridge = [];
    for (let x = -2; x < w + 2; x += 1.4)
      ridge.push([x, profile(x, i) - rnd() * 2.6]);
    poly(
      [...ridge, [w, sea + 1], [0, sea + 1]],
      grad(sea - h * 0.33, sea, [
        ridges[i],
        ["#ff9aa5", "#d577bb", "#975ac0", "#6b47b8", "#44298c", "#20194a"][i],
      ]),
    );
    for (const [x, y] of ridge) {
      if (y > sea - 8 || i > 3 || rnd() > 0.35) continue;
      const side = x > sx ? -1 : 1;
      poly(
        [
          [x, y],
          [x + 4 * side, y + 2],
          [x + side * (4 + rnd() * 16), Math.min(sea, y + rnd() * 21)],
        ],
        "#ffafc81a",
      );
    }
  }
  // Water and path of reflected sunlight
  rect(
    0,
    sea,
    w,
    h - sea,
    grad(sea, h, ["#ab68cc", "#563498", "#201a58", "#0f1137"]),
  );
  glow(sx, sea, 46, "#ff96ae", 3.15);
  for (let i = 0; i < w * 2.1; i++) {
    const y = rnd() ** 1.3 * (h - sea),
      x = rnd() * w;
    const hit = abs(x - sx) < (30 + y * 1.3) * rnd();
    rect(
      x,
      sea + y,
      rnd() * 26,
      0.35 + rnd(),
      hit ? "#ffdeb49e" : rnd() > 0.5 ? "#ffc6fa2b" : "#18196945",
    );
  }
  function pine(x, y, height, color) {
    rect(x - height * 0.019, y - height * 0.95, height * 0.038, height, color);
    for (let k = 1; k < 17; k++) {
      const q = k / 18,
        bot = y - height * (1 - q),
        a = (0.029 + q * 0.127) * height;
      for (const side of [-1, 1]) {
        const end = x + side * a * (0.5 + rnd() * 0.53);
        poly(
          [
            [x, bot - height * 0.141],
            [end, bot],
            [x + (end - x) * 0.62, bot - 0.038 * height],
            [end, bot + height * 0.018],
            [x, bot - height * 0.036],
          ],
          color,
        );
      }
    }
  }
  for (let j = 0; j < 3; j++) {
    for (let x = 0; x < w; x += 1) {
      const dist = abs(x - sx) / w,
        delta = dist - 0.054 - j * 0.049;
      const y =
        sea +
        6 +
        h * j * 0.055 -
        Math.max(0, dist - 0.082 - j * 0.019) * h * 1.1 +
        sin(x * 0.042 + j * 14) * 4;
      if (delta < 0) continue;
      const c = ["#22184c", "#141235", "#0f0d28"][j];
      const base =
        sea +
        h * (0.009 + j * 0.038) +
        Math.max(0, delta) * h * (0.36 + j * 0.5) +
        sin(x * 0.078) * 1.9 +
        rnd() * 1.6;
      rect(x, Math.min(base - 1, y), 2, Math.max(1, base - y), c);
      if (rnd() > 0.42) rect(x - 4, base + 2 + rnd() * 6, 9, 1, c + "77");
      if (rnd() < 0.16)
        pine(
          x,
          y + 3,
          Math.min(1, delta * 10) * (7 + rnd() ** 3 * (26 + j * 15)),
          c,
        );
      if (rnd() > 0.83 && j < 2) rect(x, y + 1, rnd() * 3, 1.5, "#ffba94");
    }
  }
  for (let i = 0; i < 21; i++)
    pine(
      w * (1 - rnd() * 0.095),
      h * 0.99,
      h * (0.25 + rnd() * 0.49),
      "#0d0a24",
    );
  for (let i = 0; i < 6; i++)
    pine(w * (0.28 + rnd() * 0.13), h, h * (0.22 + rnd() * 0.46), "#100d2a");
  for (let i = 0; i < 17; i++)
    pine(w * (0.935 + rnd() * 0.09), h, h * (0.27 + rnd() * 0.45), "#0d0a24");
  const start = w * (w < 610 ? 0.74 : 0.743);
  poly(
    [
      [start, h],
      [start + 14, h * 0.895],
      [start + 66, h * 0.862],
      [w, h * 0.838],
      [w, h],
    ],
    "#0d0b25",
  );
  poly(
    [
      [start + 13, h * 0.9],
      [start + 52, h * 0.856],
      [w, h * 0.84],
      [start + 48, h * 0.879],
    ],
    "#ae79d4",
  );
  for (let i = 0; i < 52; i++) {
    const x = w * (0.75 + rnd() * 0.24),
      y = h * (1 - rnd() * 0.15);
    glow(x, y, rnd() * 4, "#fe82c9");
  }
  const g = ctx.createLinearGradient(0, 0, w, 0);
  g.addColorStop(0, "#111028fc");
  g.addColorStop(0.16, "#191438ed");
  g.addColorStop(0.31, "#241b4e96");
  g.addColorStop(0.52, "#37206100");
  g.addColorStop(1, "#34216808");
  rect(0, 0, w, h, g);
}
export function Robot() {
  return (
    <svg className="robot" viewBox="0 0 172 184" fill="none">
      <defs>
        <linearGradient id="shell" x1=".1" y1=".1" x2=".66" y2=".97">
          <stop stopColor="#fff5ed" />
          <stop offset=".45" stopColor="#e2e4ff" />
          <stop offset=".79" stopColor="#a299ef" />
          <stop offset="1" stopColor="#5844c3" />
        </linearGradient>
        <radialGradient id="screen" cx=".22" cy=".23" r=".9">
          <stop stopColor="#403a7e" />
          <stop offset=".56" stopColor="#16133c" />
          <stop offset="1" stopColor="#080e28" />
        </radialGradient>
        <linearGradient id="ear" x2=".6" y2="1">
          <stop stopColor="#f2bfff" />
          <stop offset=".5" stopColor="#9263ff" />
          <stop offset="1" stopColor="#41218b" />
        </linearGradient>
        <filter id="halo" x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>
      <ellipse cx="90" cy="164" rx="65" ry="9" fill="#09071b" opacity=".65" />
      <g stroke="#413073" strokeWidth="2">
        <rect x="107" y="104" width="31" height="47" rx="11" fill="url(#ear)" />
        <path
          d="M62 99Q40 122 50 148Q65 169 106 158Q131 148 110 98Z"
          fill="url(#shell)"
        />
        <path
          d="M59 137Q47 118 29 146Q20 161 55 162Q70 159 59 137ZM99 147Q83 131 72 139Q56 146 75 164Q101 174 99 147Z"
          fill="url(#shell)"
        />
        <ellipse
          cx="34"
          cy="149"
          rx="13"
          ry="18"
          fill="url(#shell)"
          transform="rotate(-27 34 149)"
        />
        <ellipse
          cx="74"
          cy="158"
          rx="13"
          ry="18"
          fill="url(#shell)"
          transform="rotate(-26 74 158)"
        />
        <path
          d="M106 111Q87 118 100 143Q110 155 120 147Q130 133 117 115Z"
          fill="url(#shell)"
        />
      </g>
      <path d="M62 123l6 6 6-6v9h-3v-3l-3 3-3-3v3h-3z" fill="#6549dd" />
      <g className="head">
        <path d="M97 36L109 10" stroke="#e7cfff" strokeWidth="4" />
        <circle cx="110" cy="11" r="11" fill="#ff8eca" filter="url(#halo)" />
        <circle cx="110" cy="11" r="6" fill="#fff2c3" />
        <rect x="11" y="58" width="28" height="42" rx="14" fill="url(#ear)" />
        <path
          d="M19 72Q18 26 72 26Q136 20 141 67Q149 114 86 115Q17 121 19 72Z"
          fill="url(#shell)"
          stroke="#dacaff"
          strokeWidth="2"
        />
        <path
          d="M21 65Q31 21 90 29"
          stroke="#fff0d5"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <rect
          x="24"
          y="48"
          width="93"
          height="58"
          rx="27"
          fill="url(#screen)"
          stroke="#8a7ad6"
          strokeWidth="2"
        />
        <path
          d="M36 68Q41 54 70 54"
          stroke="#bbb5ff"
          opacity=".36"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <g className="eyes" fill="#62ffff">
          {[47, 83].map((x) => (
            <g key={x}>
              <rect
                x={x - 3}
                y="66"
                width="13"
                height="23"
                rx="6"
                filter="url(#halo)"
              />
              <rect x={x} y="67" width="8" height="20" rx="4" />
            </g>
          ))}
        </g>
        <path
          d="M62 86q5 6 10 0"
          stroke="#8dfaff"
          strokeWidth="2.7"
          strokeLinecap="round"
        />
        <rect x="33" y="85" width="11" height="4" rx="2" fill="#fd91dc" />
        <rect x="93" y="85" width="11" height="4" rx="2" fill="#fd91dc" />
        <rect
          x="122"
          y="55"
          width="28"
          height="47"
          rx="14"
          fill="url(#ear)"
          stroke="#5140aa"
          strokeWidth="2"
        />
        <rect x="135" y="65" width="10" height="25" rx="5" fill="#baa5ff" />
      </g>
    </svg>
  );
}
export function Landscape() {
  const canvas = useRef();
  useEffect(() => {
    const ro = new ResizeObserver(() => paint(canvas.current));
    ro.observe(canvas.current);
    return () => ro.disconnect();
  }, []);
  return (
    <>
      <canvas ref={canvas} />
      <span className="meteor" />
      <span className="meteor second" />
    </>
  );
}
