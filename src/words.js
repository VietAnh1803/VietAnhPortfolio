// Writes words with loose dots. Every dot is pulled towards its place in the current word
// and pushed away by the pointer, so a new word can start at any moment.
const vertex = `
attribute vec3 a_at;
attribute vec3 a_look;
uniform vec2 u_size;
uniform float u_dot, u_time;
varying float v_tone, v_alpha, v_heat, v_glow;
void main() {
  gl_Position = vec4(a_at.x / u_size.x * 2.0 - 1.0, 1.0 - a_at.y / u_size.y * 2.0, 0.0, 1.0);
  // A band of light crosses the word every few seconds.
  float band = fract(u_time * 0.16) * 1.8 - 0.4;
  float off = (a_at.x + a_at.y * 0.5) / u_size.x - band;
  v_glow = exp(-off * off * 170.0);
  v_heat = clamp(a_at.z, 0.0, 1.0);
  v_tone = a_look.y;
  v_alpha = a_look.z * smoothstep(0.0, 0.22, a_at.y / u_size.y);
  gl_PointSize = u_dot * a_look.x * (1.0 + 0.3 * v_glow - 0.25 * v_heat);
}`;
const fragment = `
precision mediump float;
uniform vec3 u_ink, u_cool, u_warm;
varying float v_tone, v_alpha, v_heat, v_glow;
void main() {
  float a = smoothstep(0.5, 0.36, length(gl_PointCoord - 0.5)) * v_alpha;
  // Dots at rest are pale, dots on the move are blue, and one in eight is warm.
  vec3 moving = v_tone < 0.875 ? u_cool : u_warm;
  vec3 c = mix(mix(u_cool, u_ink, 0.72), moving, v_heat);
  c = mix(c, v_tone < 0.5 ? u_ink : u_warm, v_glow * 0.75);
  gl_FragColor = vec4(c * a, a);
}`;
const palettes = {
  dark: {
    ink: [0.9, 0.96, 0.98],
    cool: [0.55, 0.8, 0.94],
    warm: [1, 0.76, 0.46],
  },
  light: {
    ink: [0.05, 0.16, 0.22],
    cool: [0.08, 0.36, 0.52],
    warm: [0.79, 0.42, 0.07],
  },
};

export function createWords(canvas) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const count = window.innerWidth < 800 ? 4200 : 11000;
  const at = new Float32Array(count * 3);
  const speed = new Float32Array(count * 2);
  const goal = new Float32Array(count * 2);
  const look = new Float32Array(count * 3);
  const own = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    own[i] = Math.random();
    look[i * 3] = 0.9 + Math.random() * 0.2;
    look[i * 3 + 1] = Math.random();
    look[i * 3 + 2] = 0.82 + Math.random() * 0.18;
  }
  const attribute = (name, size) => {
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    const place = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(place);
    gl.vertexAttribPointer(place, size, gl.FLOAT, false, 0, 0);
    return buffer;
  };
  attribute("a_look", 3);
  gl.bufferData(gl.ARRAY_BUFFER, look, gl.STATIC_DRAW);
  const placeBuffer = attribute("a_at", 3);
  const uniform = {};
  for (const name of ["ink", "cool", "warm", "size", "dot", "time"])
    uniform[name] = gl.getUniformLocation(program, `u_${name}`);
  gl.enable(gl.BLEND);

  let width = 1;
  let height = 1;
  let gap = 3;
  let area = { x: 0, y: 0, width: 1, height: 1 };
  let word = "";
  let frame = 0;
  let last = 0;
  let time = 0;
  let visible = false;
  let arrived = false;
  let stopped = false;
  const mouse = { x: -1e4, y: -1e4 };

  // Reads the shape of a word from a hidden canvas and lays an even grid of dots over it.
  // This takes several milliseconds, so every word is read once and kept.
  const shapes = new Map();
  function shape(word) {
    if (shapes.has(word)) return shapes.get(word);
    const page = document.createElement("canvas");
    page.width = Math.max(1, Math.round(area.width));
    page.height = Math.max(1, Math.round(area.height));
    const pen = page.getContext("2d", { willReadFrequently: true });
    const set = (size) => {
      pen.font = `760 ${size}px "Archivo Variable", Arial, sans-serif`;
      if ("letterSpacing" in pen) pen.letterSpacing = `${-0.03 * size}px`;
    };
    // One line, or one word per line: whichever gives the larger letters.
    set(100);
    const fit = (lines) => {
      const wide = Math.max(
        ...lines.map((line) => pen.measureText(line).width),
      );
      const tall = 1 + (lines.length - 1) * 0.84;
      return Math.min((page.width * 98) / wide, (page.height * 0.96) / tall);
    };
    const split = word.split(" ");
    const lines = fit(split) > fit([word]) ? split : [word];
    const size = fit(lines);
    set(size);
    lines.forEach((line, k) => {
      const y =
        page.height / 2 + size * (0.34 + (k - (lines.length - 1) / 2) * 0.84);
      pen.fillText(line, -0.05 * size, y);
    });
    const { data } = pen.getImageData(0, 0, page.width, page.height);
    const filled = (x, y) =>
      data[(Math.floor(y) * page.width + Math.floor(x)) * 4 + 3] > 130;
    let ink = 0;
    for (let y = 0; y < page.height; y += 2)
      for (let x = 0; x < page.width; x += 2) if (filled(x, y)) ink += 4;
    if (!ink) return null;
    // Whole screen pixels between dots, otherwise the grid shows bands.
    const ratio = canvas.width / width;
    const gap = Math.ceil(Math.sqrt(ink / count) * ratio) / ratio;
    const spots = [];
    for (let x = gap / 2; x < page.width; x += gap)
      for (let y = gap / 2; y < page.height; y += gap)
        if (filled(x, y)) spots.push(x, y);
    shapes.set(word, { gap, spots });
    return shapes.get(word);
  }

  function measure() {
    const found = shape(word);
    if (!found) return;
    const { spots } = found;
    gap = found.gap;
    // Dots keep their order from left to right, so one word flows into the next.
    const places = spots.length / 2;
    for (let i = 0; i < count; i++) {
      const pick = Math.min(places - 1, Math.floor((i * places) / count)) * 2;
      goal[i * 2] = area.x + spots[pick];
      goal[i * 2 + 1] = area.y + spots[pick + 1];
    }
  }

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const wide = Math.round(canvas.clientWidth * ratio);
    const tall = Math.round(canvas.clientHeight * ratio);
    if (canvas.width === wide && canvas.height === tall) return;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = wide;
    canvas.height = tall;
    gl.viewport(0, 0, wide, tall);
    shapes.clear();
    // The canvas is larger than the word's own box, so dots can fly out of it.
    const box = canvas.getBoundingClientRect();
    const host = canvas.parentElement.getBoundingClientRect();
    area = {
      x: host.left - box.left,
      y: host.top - box.top,
      width: host.width,
      height: host.height,
    };
    if (word) measure();
  }

  function draw() {
    const light = document.documentElement.dataset.theme === "light";
    const { ink, cool, warm } = palettes[light ? "light" : "dark"];
    const ratio = canvas.width / width;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform3f(uniform.ink, ...ink);
    gl.uniform3f(uniform.cool, ...cool);
    gl.uniform3f(uniform.warm, ...warm);
    gl.uniform2f(uniform.size, width, height);
    gl.uniform1f(uniform.dot, (gap * 0.86 + 0.7) * ratio);
    gl.uniform1f(uniform.time, time);
    gl.bindBuffer(gl.ARRAY_BUFFER, placeBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, at, gl.DYNAMIC_DRAW);
    gl.drawArrays(gl.POINTS, 0, count);
  }

  function step(now) {
    frame = 0;
    const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
    last = now;
    time += dt;
    const reach = Math.max(60, width * 0.07);
    for (let i = 0; i < count; i++) {
      const x = i * 2;
      const y = x + 1;
      const p = i * 3;
      const pull = 26 + own[i] * 58;
      const drag = 1 - Math.min(0.9, (7.5 + own[i] * 3) * dt);
      // A slow current keeps the letters alive once they stand.
      const drift = 0.35;
      let ax =
        (goal[x] + Math.sin(time * 1.3 + own[i] * 40) * drift - at[p]) * pull;
      let ay =
        (goal[y] + Math.cos(time * 1.1 + own[i] * 57) * drift - at[p + 1]) *
        pull;
      const dx = at[p] - mouse.x;
      const dy = at[p + 1] - mouse.y;
      const far = dx * dx + dy * dy;
      if (far < reach * reach) {
        const distance = Math.sqrt(far) || 1;
        const push = (1 - distance / reach) * 9000;
        ax += (dx / distance) * push;
        ay += (dy / distance) * push;
      }
      speed[x] = (speed[x] + ax * dt) * drag;
      speed[y] = (speed[y] + ay * dt) * drag;
      at[p] += speed[x] * dt;
      at[p + 1] += speed[y] * dt;
      const heat = Math.min(1, (Math.abs(speed[x]) + Math.abs(speed[y])) / 260);
      at[p + 2] += (heat - at[p + 2]) * 0.16;
    }
    draw();
    if (visible) frame = requestAnimationFrame(step);
  }

  const settle = () => {
    for (let i = 0; i < count; i++) {
      at[i * 3] = goal[i * 2];
      at[i * 3 + 1] = goal[i * 2 + 1];
    }
    draw();
  };
  const run = () => {
    if (still) settle();
    else if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(step);
    }
  };
  function arrive() {
    if (arrived || !word) return;
    arrived = true;
    for (let i = 0; i < count; i++) {
      at[i * 3] = goal[i * 2] + (Math.random() - 0.5) * width * 0.35;
      at[i * 3 + 1] = -height * (0.05 + Math.random() * 1.6);
    }
  }

  const onMove = (event) => {
    if (event.pointerType === "touch") return;
    const box = canvas.getBoundingClientRect();
    mouse.x = event.clientX - box.left;
    mouse.y = event.clientY - box.top;
  };
  const onResize = () => {
    resize();
    run();
  };
  const watcher = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) return;
      arrive();
      run();
    },
    { threshold: 0.15 },
  );
  const theme = new MutationObserver(run);

  resize();
  watcher.observe(canvas);
  theme.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("resize", onResize);

  return {
    write(next) {
      if (next === word) return;
      const first = !word;
      word = next;
      measure();
      if (first) {
        if (visible) arrive();
      } else {
        // The old word bursts a little before the new one forms.
        for (let i = 0; i < count; i++) {
          const way = own[i] * 6.283;
          const force = 120 + ((own[i] * 7.31) % 1) * 760;
          speed[i * 2] += Math.cos(way) * force;
          speed[i * 2 + 1] += Math.sin(way) * force - 220;
        }
      }
      if (visible || still) run();
    },
    // Reads words ahead of time, one per idle moment, so pointing at a link never waits.
    prepare(list) {
      const next = list.find((item) => !shapes.has(item));
      if (!next || stopped) return;
      const wait = window.requestIdleCallback || ((f) => setTimeout(f, 200));
      wait(() => {
        if (!stopped && shape(next)) this.prepare(list);
      });
    },
    stop() {
      stopped = true;
      visible = false;
      cancelAnimationFrame(frame);
      watcher.disconnect();
      theme.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", onResize);
    },
  };
}
