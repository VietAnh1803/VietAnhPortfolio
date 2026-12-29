// Turns one picture into another: a wave runs across it, and behind the wave the sheet
// comes apart into dots, twists once around itself like a ribbon and closes as the next
// picture. Each dot carries its piece of the image, so it is sharp before and after.
const vertex = `
attribute vec2 a_uv;
attribute vec4 a_r;
uniform float u_p, u_seed, u_dot;
uniform vec2 u_frame;
varying vec2 v_uv;
varying float v_mix, v_air, v_warm, v_shade;

void main() {
  float delay = a_uv.x * 0.74 + a_r.x * 0.05;
  float t = clamp(u_p * 1.79 - delay, 0.0, 1.0);
  t = t * t * t * (t * (6.0 * t - 15.0) + 10.0);
  float air = sin(3.14159265 * t);

  // The sheet is 1.36 wide for every 1 of height; y points up.
  vec3 p = vec3((a_uv.x * 2.0 - 1.0) * 1.36, 1.0 - a_uv.y * 2.0, 0.0);
  float wave = sin(p.x * 3.2 + p.y * 1.4 - t * 9.0 + u_seed);
  p.y *= 1.0 - 0.34 * air;
  p.z += wave * 0.16 * air;

  float turn = 6.2831853 * t;
  p.yz = mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * p.yz;
  p.y += air * 0.13 * sin(p.x * 2.1 + u_seed);

  // A few dots leave the ribbon and come back.
  float loose = smoothstep(0.86, 1.0, a_r.z) * air;
  float way = 6.2831853 * a_r.w;
  p += vec3(cos(way) * 0.55, sin(way) * 0.75, (a_r.y - 0.5) * 1.6) * loose;

  float near = 3.4 / (3.4 - p.z);
  gl_Position = vec4(p.xy * vec2(1.0 / 1.36, 1.0) * near * u_frame, 0.0, 1.0);
  gl_PointSize = u_dot * mix(1.0, 0.46, smoothstep(0.0, 0.45, air)) * near;
  v_uv = a_uv;
  v_mix = step(0.5, t);
  v_air = smoothstep(0.02, 0.75, air);
  v_shade = mix(1.0, clamp(0.62 + p.z * 0.62, 0.2, 1.25), air);
  v_warm = step(0.93, a_r.y) + step(0.9, a_r.z) * step(0.5, a_r.x);
}`;

const fragment = `
precision mediump float;
uniform sampler2D u_from, u_to;
uniform vec2 u_cell;
uniform vec3 u_cool, u_warm;
varying vec2 v_uv;
varying float v_mix, v_air, v_warm, v_shade;
void main() {
  vec2 uv = v_uv + (gl_PointCoord - 0.5) * u_cell;
  vec4 c = mix(texture2D(u_from, uv), texture2D(u_to, uv), v_mix);
  if (c.a < 0.01) discard;
  vec3 light = mix(u_cool, u_warm, min(v_warm, 1.0));
  float detail = dot(c.rgb, vec3(0.33));
  c.rgb = mix(c.rgb, light * (0.45 + 0.55 * detail) * c.a, v_air * 0.9) * v_shade;
  gl_FragColor = c;
}`;

const colors = {
  dark: { cool: [0.62, 0.84, 0.94], warm: [1, 0.76, 0.46] },
  light: { cool: [0.11, 0.42, 0.58], warm: [0.79, 0.42, 0.07] },
};

export function createMorph(canvas, frame) {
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

  const small = window.innerWidth < 800;
  const cols = small ? 150 : 272;
  const rows = Math.round(cols / 1.36);
  const points = new Float32Array(cols * rows * 6);
  for (let i = 0; i < cols * rows; i++) {
    points[i * 6] = ((i % cols) + 0.5) / cols;
    points[i * 6 + 1] = (Math.floor(i / cols) + 0.5) / rows;
    for (let k = 2; k < 6; k++) points[i * 6 + k] = Math.random();
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
  [
    ["a_uv", 2, 0],
    ["a_r", 4, 8],
  ].forEach(([name, size, offset]) => {
    const at = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, size, gl.FLOAT, false, 24, offset);
  });
  const at = (name) => gl.getUniformLocation(program, name);
  gl.uniform1i(at("u_from"), 0);
  gl.uniform1i(at("u_to"), 1);
  gl.uniform2f(at("u_cell"), 1 / cols, 1 / rows);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

  // Every picture is fitted into the same sheet, so different formats line up.
  const cache = new Map();
  const texture = (source) => {
    const made = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, made);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    for (const [key, value] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, key, value);
    return made;
  };
  const sheet = () => {
    const made = document.createElement("canvas");
    made.width = 1360;
    made.height = 1000;
    return made;
  };
  const empty = texture(sheet());
  const load = async (url) => {
    if (!url) return empty;
    if (!cache.has(url)) {
      const image = new Image();
      image.src = url;
      await image.decode();
      const page = sheet();
      const fit = Math.min(
        page.width / image.width,
        page.height / image.height,
      );
      const [w, h] = [image.width * fit, image.height * fit];
      const pen = page.getContext("2d");
      pen.imageSmoothingQuality = "high";
      pen.drawImage(image, (page.width - w) / 2, (page.height - h) / 2, w, h);
      cache.set(url, texture(page));
    }
    return cache.get(url);
  };

  let frameId = 0;
  let turn = 0;
  let current = [empty, empty];

  function draw(progress) {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const box = frame.getBoundingClientRect();
    const w = Math.round(canvas.clientWidth * ratio);
    const h = Math.round(canvas.clientHeight * ratio);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    current.forEach((item, unit) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, item);
    });
    const theme =
      document.documentElement.dataset.theme === "light" ? "light" : "dark";
    gl.uniform3f(at("u_cool"), ...colors[theme].cool);
    gl.uniform3f(at("u_warm"), ...colors[theme].warm);
    gl.uniform2f(
      at("u_frame"),
      box.width / canvas.clientWidth,
      box.height / canvas.clientHeight,
    );
    gl.uniform1f(at("u_dot"), Math.ceil((box.width * ratio) / cols) + 1);
    gl.uniform1f(at("u_p"), progress);
    gl.drawArrays(gl.POINTS, 0, cols * rows);
  }

  const onResize = () => draw(1);
  window.addEventListener("resize", onResize);

  return {
    preload: load,
    async play(from, to, milliseconds) {
      const mine = ++turn;
      const next = await Promise.all([load(from), load(to)]);
      if (mine !== turn) return false;
      current = next;
      gl.uniform1f(at("u_seed"), (mine * 1.7) % 10);
      return new Promise((resolve) => {
        const start = performance.now();
        const tick = (now) => {
          if (mine !== turn) return resolve(false);
          const p = Math.min(1, (now - start) / milliseconds);
          draw(p);
          if (p < 1) frameId = requestAnimationFrame(tick);
          else resolve(true);
          return undefined;
        };
        frameId = requestAnimationFrame(tick);
      });
    },
    stop() {
      turn++;
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", onResize);
    },
    draw,
  };
}
