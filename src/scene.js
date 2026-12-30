// The warehouse, drawn as points: a loose cloud of trades falls through three tables.
// Raw trades keep their duplicates, clean trades line up, and every block of 4 x 4 clean
// trades becomes one bar. All positions are computed on the GPU, so there is no simulation.
const COLS = 64;
const ROWS = 40;
const BLOCK = 4;
const WIDTH = 5.6;
const DEPTH = 3.5;
const RAW_Y = 1;
const CLEAN_Y = -0.35;
const FACT_Y = -1.95;
const LEVELS = 13;
const LATE = { c: 8, r: 6 };

const vertex = `
attribute float a_kind;
attribute vec3 a_to;
attribute vec3 a_from;
attribute vec4 a_r;
uniform float u_t, u_yaw, u_pitch, u_dist, u_focusY, u_aspect, u_scale, u_focus, u_dim, u_late;
uniform vec2 u_shift, u_mouse;
uniform vec3 u_cool, u_warm;
varying vec4 v_color;
varying float v_square;

float ease(float x) { return x * x * (3.0 - 2.0 * x); }

vec3 cloud(vec4 r, float t) {
  float a = (r.x + t * 0.014) * 12.56637;
  float band = r.y - 0.5;
  float radius = 2.45 + 0.6 * sin(a * 0.5 + 1.0) + band * 1.1;
  vec3 p = vec3(cos(a) * radius * 1.2,
                2.75 + sin(a * 1.5 + t * 0.12) * 0.45 + band * 1.0 * cos(a * 0.5),
                sin(a) * radius * 0.62);
  p += 0.17 * vec3(sin(a * 3.0 + t * 0.5 + r.z * 6.0),
                   sin(a * 4.0 - t * 0.4 + r.w * 6.0),
                   cos(a * 2.0 + t * 0.3 + r.z * 9.0));
  return p;
}

void main() {
  float k = a_kind;
  vec3 p = a_to;
  vec3 color = u_cool;
  float alpha = 1.0, size = 1.0, layer = 0.0;
  float rebuild = fract(u_t * 0.17);
  v_square = 1.0;

  if (k < 0.5) {
    p = cloud(a_r, u_t);
    alpha = 0.16 + 0.5 * a_r.z * a_r.z;
    size = 0.6 + a_r.w * a_r.w * 1.9;
    color = mix(u_cool, u_warm, step(0.84, a_r.z));
    v_square = 0.0;
  } else if (k < 1.5) {
    float dup = step(a_r.w, 0.12);
    p += vec3((a_r.x - 0.5) * 0.08, (a_r.y - 0.5) * 0.12 + dup * 0.1, (a_r.z - 0.5) * 0.08);
    alpha = 0.25 + 0.45 * a_r.y + dup * 0.3;
    color = mix(u_cool, u_warm, dup);
    size = 0.9 + dup * 0.5;
    layer = 1.0;
  } else if (k < 2.5) {
    float hit = a_from.z * u_late;
    float wave = smoothstep(0.35, 0.45, rebuild) * (1.0 - smoothstep(0.8, 0.95, rebuild));
    alpha = 0.6 + hit * wave * 0.4;
    color = mix(u_cool, u_warm, hit * wave);
    size = 0.95 + hit * wave * 1.1;
    p.y += hit * wave * 0.06;
    layer = 2.0;
  } else if (k < 3.5) {
    float level = a_from.x;
    float height = 0.16 + 0.84 * pow(fract(sin(a_from.y * 91.7) * 437.5), 1.6);
    height *= 0.88 + 0.12 * sin(u_t * 0.6 + a_from.y * 23.0);
    float late = a_from.z * u_late;
    height = mix(height, 0.25 + 0.75 * smoothstep(0.55, 0.78, rebuild), late);
    alpha = step(level, height) * (0.3 + 0.7 * level / max(height, 0.05));
    color = mix(u_cool, u_warm, late);
    alpha *= mix(1.0, 0.4, u_late * (1.0 - a_from.z));
    size = 2.5 + late * 1.4;
    layer = 3.0;
  } else if (k < 6.5) {
    float ph = fract(u_t * (0.05 + 0.05 * a_r.y) + a_r.x);
    float e = ease(ph);
    vec3 from = k < 4.5 ? cloud(a_r, u_t) : a_from;
    p = mix(from, a_to, e);
    alpha = sin(3.14159 * ph) * 0.85;
    size = 1.05;
    v_square = 0.0;
    layer = k - 3.5;
  } else if (k < 7.5) {
    float ph = clamp(rebuild * 2.6 - a_r.x * 0.12, 0.0, 1.0);
    p = mix(vec3(a_to.x + 0.5, 3.1, a_to.z - 0.3), a_to, ease(ph));
    alpha = u_late * (1.0 - a_r.x) * step(0.002, ph) * (1.0 - step(0.999, ph));
    color = u_warm;
    size = 4.2 * (1.0 - a_r.x * 0.7);
    v_square = 0.0;
    layer = u_focus;
  } else {
    alpha = 0.32;
    size = 0.6;
    layer = a_from.x;
  }

  float away = smoothstep(0.7, 1.5, abs(layer - u_focus));
  alpha *= mix(1.0, 0.14, away * u_dim);

  p.y -= u_focusY;
  float c = cos(u_yaw), s = sin(u_yaw);
  p = vec3(c * p.x + s * p.z, p.y, c * p.z - s * p.x);
  c = cos(u_pitch); s = sin(u_pitch);
  p = vec3(p.x, c * p.y - s * p.z, s * p.y + c * p.z);
  float w = u_dist - p.z;
  vec2 ndc = p.xy * 1.9 / w;
  if (u_aspect > 1.0) ndc.x /= u_aspect; else ndc *= vec2(0.92, 0.92 * u_aspect);
  ndc += u_shift;

  vec2 gap = (ndc - u_mouse) * vec2(max(u_aspect, 1.0), 1.0);
  float push = exp(-dot(gap, gap) * 26.0);
  ndc += normalize(gap + 0.0001) * push * 0.07 / vec2(max(u_aspect, 1.0), 1.0);
  alpha = min(1.0, alpha * (1.0 + push * 0.9));

  gl_Position = vec4(ndc, 0.0, w > 0.4 ? 1.0 : 0.0);
  gl_PointSize = max(1.0, size * u_scale / w);
  v_color = vec4(color, alpha * smoothstep(0.4, 1.4, w));
}`;

const fragment = `
precision mediump float;
varying vec4 v_color;
varying float v_square;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = v_color.a * mix(smoothstep(0.5, 0.08, d), 1.0, v_square);
  if (a < 0.004) discard;
  gl_FragColor = vec4(v_color.rgb * a, a);
}`;

// Small seeded generator, so the picture is the same on every visit.
function random(seed) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function build(density) {
  const next = random(7);
  const out = [];
  const add = (kind, to, from = [0, 0, 0]) =>
    out.push(kind, ...to, ...from, next(), next(), next(), next());
  const x = (c) => ((c + 0.5) / COLS - 0.5) * WIDTH;
  const z = (r) => ((r + 0.5) / ROWS - 0.5) * DEPTH;
  const block = (c, r) => [
    x(Math.floor(c / BLOCK) * BLOCK + (BLOCK - 1) / 2),
    FACT_Y,
    z(Math.floor(r / BLOCK) * BLOCK + (BLOCK - 1) / 2),
  ];

  for (let i = 0; i < 9000 * density; i++) add(0, [0, 0, 0]);
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) {
      const late =
        Math.floor(c / BLOCK) === LATE.c && Math.floor(r / BLOCK) === LATE.r;
      add(1, [x(c), RAW_Y, z(r)]);
      add(2, [x(c), CLEAN_Y, z(r)], [0, 0, late ? 1 : 0]);
      if (next() < 0.55 * density) add(4, [x(c), RAW_Y, z(r)]);
      if (next() < 0.45 * density)
        add(5, [x(c), CLEAN_Y, z(r)], [x(c), RAW_Y, z(r)]);
      if (next() < 0.55 * density) add(6, block(c, r), [x(c), CLEAN_Y, z(r)]);
    }
  for (let r = 0; r < ROWS; r += BLOCK)
    for (let c = 0; c < COLS; c += BLOCK) {
      const [bx, by, bz] = block(c, r);
      const late = c / BLOCK === LATE.c && r / BLOCK === LATE.r ? 1 : 0;
      for (let l = 0; l < LEVELS; l++)
        add(
          3,
          [bx, by + l * 0.052, bz],
          [l / LEVELS, r * 3 + c / BLOCK + 1, late],
        );
    }
  const target = [x(LATE.c * BLOCK + 1.5), CLEAN_Y, z(LATE.r * BLOCK + 1.5)];
  for (let i = 0; i < 46; i++) {
    add(7, target);
    out[out.length - 4] = i / 46;
  }
  // Table outlines
  [RAW_Y, CLEAN_Y, FACT_Y].forEach((y, layer) => {
    for (let i = 0; i <= 150; i++) {
      const u = (i / 150 - 0.5) * (WIDTH + 0.24);
      const v = (i / 150 - 0.5) * (DEPTH + 0.24);
      for (const side of [-1, 1]) {
        add(8, [u, y, (side * (DEPTH + 0.24)) / 2], [layer + 1, 0, 0]);
        add(8, [(side * (WIDTH + 0.24)) / 2, y, v], [layer + 1, 0, 0]);
      }
    }
  });
  return new Float32Array(out);
}

// One camera position per section: hero, arriving, cleaning, grouping, late trade.
const views = [
  {
    yaw: -0.52,
    pitch: 0.36,
    dist: 9.6,
    focusY: 0.35,
    x: 0.4,
    focus: 0,
    dim: 0,
    late: 0,
  },
  {
    yaw: -0.2,
    pitch: 0.24,
    dist: 6.2,
    focusY: 2.0,
    x: 0.36,
    focus: 0.5,
    dim: 0.75,
    late: 0,
  },
  {
    yaw: 0.42,
    pitch: 0.5,
    dist: 6.4,
    focusY: 0.3,
    x: 0.38,
    focus: 1.5,
    dim: 0.85,
    late: 0,
  },
  {
    yaw: 0.78,
    pitch: 0.46,
    dist: 5.6,
    focusY: -1.35,
    x: 0.38,
    focus: 2.7,
    dim: 0.85,
    late: 0,
  },
  {
    yaw: 0.98,
    pitch: 0.52,
    dist: 5.2,
    focusY: -1.05,
    x: 0.36,
    focus: 2.5,
    dim: 0.8,
    late: 1,
  },
];

const palettes = {
  dark: { cool: [0.6, 0.83, 0.95], warm: [1, 0.76, 0.46] },
  light: { cool: [0.09, 0.32, 0.45], warm: [0.78, 0.38, 0.05] },
};

export function startScene(canvas, sections) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false });
  if (!gl) return null;
  const compile = (type, source) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return shader;
  };
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl.VERTEX_SHADER, vertex));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragment));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const small = window.innerWidth < 800;
  const points = build(small ? 0.5 : 1);
  const STRIDE = 11;
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
  [
    ["a_kind", 1, 0],
    ["a_to", 3, 1],
    ["a_from", 3, 4],
    ["a_r", 4, 7],
  ].forEach(([name, count, offset]) => {
    const at = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, count, gl.FLOAT, false, STRIDE * 4, offset * 4);
  });
  const uniform = {};
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < count; i++) {
    const { name } = gl.getActiveUniform(program, i);
    uniform[name] = gl.getUniformLocation(program, name);
  }

  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  const now = { ...views[0] };
  const mouse = { x: 9, y: 9, px: 0, py: 0, tx: 0, ty: 0 };
  let frame = 0;
  let visible = true;
  let time = 40;
  let last = 0;
  let sharpest = small ? 1.6 : 1.75;
  let slow = 0;
  let centers = [];

  // Phones report a resize whenever the address bar slides away. The canvas keeps its size
  // then, and setting it again would clear the picture in the middle of a scroll.
  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, sharpest);
    const width = Math.round(canvas.clientWidth * ratio);
    const height = Math.round(canvas.clientHeight * ratio);
    if (canvas.width === width && canvas.height === height) return;
    canvas.width = width;
    canvas.height = height;
    gl.viewport(0, 0, width, height);
  }

  // Fewer pixels when the graphics chip cannot keep up for about a second.
  function relieve(gap) {
    if (gap > 200) return;
    slow = gap > 22 ? slow + 1 : Math.max(0, slow - 0.5);
    if (slow < 40 || sharpest <= 1) return;
    slow = 0;
    sharpest = Math.max(
      1,
      Math.min(sharpest, window.devicePixelRatio || 1) - 0.3,
    );
    resize();
  }

  // Where the middle of each section sits on the page, so scrolling reads no layout.
  function place() {
    centers = sections.map((el) => {
      const box = el.getBoundingClientRect();
      return box.top + window.scrollY + box.height / 2;
    });
  }

  // The view follows whichever two sections surround the middle of the screen.
  function wanted() {
    const middle = window.scrollY + window.innerHeight / 2;
    const i = centers.findIndex((c) => c > middle);
    if (i === 0) return views[0];
    if (i < 0) return views[views.length - 1];
    const part = (middle - centers[i - 1]) / (centers[i] - centers[i - 1]);
    const mix = Math.min(1, Math.max(0, (part - 0.2) / 0.6));
    const e = mix * mix * (3 - 2 * mix);
    const a = views[i - 1];
    const b = views[i];
    return Object.fromEntries(
      Object.keys(a).map((k) => [k, a[k] + (b[k] - a[k]) * e]),
    );
  }

  function draw(stamp) {
    frame = 0;
    const step = Math.min(0.05, (stamp - last) / 1000 || 0);
    relieve(stamp - last);
    last = stamp;
    if (!still.matches) time += step;
    const target = wanted();
    const follow = still.matches ? 1 : 1 - Math.exp(-step * 5);
    for (const k in now) now[k] += (target[k] - now[k]) * follow;
    mouse.px += (mouse.tx - mouse.px) * follow;
    mouse.py += (mouse.ty - mouse.py) * follow;

    const light = document.documentElement.dataset.theme === "light";
    const { cool, warm } = palettes[light ? "light" : "dark"];
    const aspect = canvas.width / canvas.height;
    const portrait = aspect < 1;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, light ? gl.ONE_MINUS_SRC_ALPHA : gl.ONE);
    const set = (name, ...v) => gl[`uniform${v.length}f`](uniform[name], ...v);
    set("u_t", time);
    set("u_yaw", now.yaw + Math.sin(time * 0.12) * 0.07 + mouse.px * 0.12);
    set("u_pitch", now.pitch + mouse.py * 0.06);
    set("u_dist", now.dist);
    set("u_focusY", now.focusY);
    set("u_aspect", aspect);
    set("u_scale", canvas.height * (portrait ? 0.017 : 0.0235));
    set("u_focus", now.focus);
    set("u_dim", now.dim);
    set("u_late", now.late);
    set("u_shift", portrait ? 0 : now.x, portrait ? 0.36 : 0.02);
    set("u_mouse", mouse.x, mouse.y);
    set("u_cool", ...cool);
    set("u_warm", ...warm);
    gl.drawArrays(gl.POINTS, 0, points.length / STRIDE);
    if (visible && !still.matches) frame = requestAnimationFrame(draw);
  }
  const request = () => {
    if (!frame) frame = requestAnimationFrame(draw);
  };

  function onMove(event) {
    if (event.pointerType === "touch") return;
    const box = canvas.getBoundingClientRect();
    mouse.x = ((event.clientX - box.left) / box.width) * 2 - 1;
    mouse.y = 1 - ((event.clientY - box.top) / box.height) * 2;
    mouse.tx = mouse.x;
    mouse.ty = -mouse.y;
  }
  const onScroll = () => still.matches && request();
  const onResize = () => {
    resize();
    request();
  };
  const watcher = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    last = performance.now();
    if (visible) request();
  });
  const theme = new MutationObserver(request);
  const layout = new ResizeObserver(place);

  resize();
  place();
  sections.forEach((el) => layout.observe(el));
  watcher.observe(canvas);
  theme.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize);
  request();

  return () => {
    cancelAnimationFrame(frame);
    watcher.disconnect();
    theme.disconnect();
    layout.disconnect();
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onResize);
  };
}
