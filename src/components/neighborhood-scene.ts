import * as THREE from "three";

export interface Town { key: string; address: string; city: string; type: string; status: "ready" | "needs_review" | "rejected" | "empty"; note: string;
  /** Was it ready on arrival, after the rules, and now? */
  stages: [boolean, boolean, boolean] }
export interface Scene { focus(city: string): void; stage(n: number): void; dispose(): void }
interface Handlers { onHover(h: Town | null, x: number, y: number, touch: boolean): void; onOpen(h: Town): void }

const WALLS = ["#e6dcc4", "#c3d3e0", "#dfcdb0", "#bccfc0"];
const ROOFS = ["#a0523e", "#4a6592", "#7d6350", "#4a7d76"];
const DARK = new THREE.Color("#16203a");
const LIT = new THREE.Color("#ffd98a");
const BULBS = ["#ff5d5d", "#5fe08a", "#ffd257", "#6db7ff"];
/** Bulbs on the town tree. Each one is a twentieth of the houses. */
const TREE = 20;
const BIG = 1.6;
const MEMORY = "houses-with-lights-on";
/** Width, height and depth by home type, so the shape says something too. */
const SHAPE: Record<string, [number, number, number]> = { townhouse: [0.68, 1.12, 0.86], duplex: [1.14, 0.62, 0.84] };
const CELL = { x: 1.3, z: 1.42 };

const hash = (s: string) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };

function gable() {
  const g = new THREE.BufferGeometry();
  const [a, b, c, d, e, f] = [[-.5, 0, .5], [.5, 0, .5], [.5, 0, -.5], [-.5, 0, -.5], [-.5, 1, 0], [.5, 1, 0]];
  g.setAttribute("position", new THREE.Float32BufferAttribute([a, b, f, a, f, e, c, d, e, c, e, f, d, a, e, b, c, f].flat(), 3));
  g.computeVertexNormals();
  return g;
}
function glowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const x = c.getContext("2d")!;
  const r = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, "rgba(255,205,120,.75)"); r.addColorStop(1, "rgba(255,190,100,0)");
  x.fillStyle = r; x.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}
function sign(text: string) {
  const c = document.createElement("canvas");
  const x = c.getContext("2d")!;
  const font = '650 44px "Public Sans Variable", system-ui, sans-serif';
  x.font = font;
  c.width = Math.ceil(x.measureText(text).width) + 24; c.height = 64;
  x.font = font; x.textBaseline = "middle"; x.lineJoin = "round"; x.lineWidth = 9; x.strokeStyle = "#1f3059"; x.strokeText(text, 12, 34); x.fillStyle = "#fff"; x.fillText(text, 12, 34);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false }));
  s.userData.ratio = c.width / c.height;
  s.renderOrder = 5;
  return s;
}

export function createScene(box: HTMLElement, town: Town[], on: Handlers, winter = false): Scene {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  box.append(renderer.domElement);
  const scene = new THREE.Scene();
  const world = new THREE.Group();
  scene.add(world, new THREE.HemisphereLight("#c3d2fa", "#3a4569", 2));
  const sun = new THREE.DirectionalLight("#ffd3ae", 1.5);
  sun.position.set(-4, 6, 6);
  scene.add(sun);
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -200, 400);

  // One block for each city, biggest first.
  const cities = new Map<string, number[]>();
  town.forEach((h, i) => cities.set(h.city, [...(cities.get(h.city) ?? []), i]));
  const ranked = [...cities].sort((a, b) => b[1].length - a[1].length);
  const blocks = ranked.length > 12 ? [...ranked.slice(0, 11), ["Other places", ranked.slice(11).flatMap(([, x]) => x)] as [string, number[]]] : ranked;
  const narrow = box.clientWidth < 560;
  const across = blocks.length <= 2 ? blocks.length : narrow ? 2 : Math.ceil(Math.sqrt(blocks.length));
  const blockOf = new Map<string, number>();
  const spots: THREE.Vector3[] = [];
  const signs: THREE.Sprite[] = [];
  const pads: { x: number; z: number; w: number; d: number }[] = [];
  let z = 0, right = 0;
  const end = { x: 0, z: 0, d: 0 };
  for (let r = 0; r < blocks.length; r += across) {
    let x = 0, deep = 0;
    for (const [name, list] of blocks.slice(r, r + across)) {
      const cols = Math.max(2, Math.ceil(Math.sqrt(list.length * 1.1)));
      const w = cols * CELL.x + 0.5, d = Math.ceil(list.length / cols) * CELL.z + 0.5;
      blockOf.set(name, pads.length);
      pads.push({ x: x + w / 2, z: z + d / 2, w, d });
      list.forEach((i, n) => { spots[i] = new THREE.Vector3(x + 0.25 + CELL.x * (n % cols + 0.5), 0, z + 0.22 + CELL.z * (Math.floor(n / cols) + 0.45)); });
      if (name) { const s = sign(name); s.position.set(x + w / 2, 0.15, z + d + 0.72); s.center.set(0.5, 0.5); signs.push(s); world.add(s); }
      x += w + 0.8; deep = Math.max(deep, d);
    }
    Object.assign(end, { x: x - 0.8, z, d: deep });
    right = Math.max(right, x - 0.8); z += deep + 1.5;
  }
  const mid = new THREE.Vector3(right / 2, 0, (z - 1.5) / 2);
  const shift = (p: { x: number; z: number }) => { p.x -= mid.x; p.z -= mid.z; };
  spots.forEach(shift); pads.forEach(shift); signs.forEach((s) => shift(s.position));

  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), color = new THREE.Color();
  const up = new THREE.Vector3(0, 1, 0);
  const put = (mesh: THREE.InstancedMesh, i: number, pos: [number, number, number], size: [number, number, number], turn = 0) =>
    mesh.setMatrixAt(i, m.compose(p.set(...pos), q.setFromAxisAngle(up, turn), s.set(...size)));
  const many = (g: THREE.BufferGeometry, mat: THREE.Material, n: number) => { const x = new THREE.InstancedMesh(g, mat, n); x.frustumCulled = false; world.add(x); return x; };
  const cube = new THREE.BoxGeometry(1, 1, 1);
  const lambert = (c = "#fff") => new THREE.MeshLambertMaterial({ color: c });

  const ground = many(cube, lambert(winter ? "#7f98bb" : "#4d7a72"), pads.length);
  pads.forEach((b, i) => put(ground, i, [b.x, -0.1, b.z], [b.w, 0.2, b.d]));
  const walls = many(cube, lambert(), town.length), roofs = many(gable(), new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), town.length);
  const glass = many(cube, new THREE.MeshBasicMaterial(), town.length * 8), doors = many(cube, lambert("#5a3b2e"), town.length);
  const flat = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const glow = many(flat, new THREE.MeshBasicMaterial({ map: glowTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), town.length);
  const flags = many(new THREE.OctahedronGeometry(0.2), new THREE.MeshBasicMaterial({ color: "#f0b93a" }), town.length);
  const trees = many(new THREE.ConeGeometry(0.2, 0.62, 6), lambert("#2f5d50"), town.length);

  const size = town.map((h) => SHAPE[h.type.toLowerCase()] ?? [0.94, 0.62, 0.88] as [number, number, number]);
  town.forEach((h, i) => {
    const { x, z } = spots[i], [w, tall, d] = size[i], n = hash(h.key);
    const gone = h.status === "rejected";
    const t = gone ? 0.08 : tall;
    put(walls, i, [x, t / 2, z], [w, t, d]);
    put(roofs, i, [x, t, z], gone ? [0, 0, 0] : [w + 0.14, 0.36, d + 0.16]);
    put(doors, i, [x, 0.14, z + d / 2], gone ? [0, 0, 0] : [0.13, 0.28, 0.03]);
    const row = tall * 0.62, sz: [number, number, number] = gone ? [0, 0, 0] : [0.2, 0.25, 0.03];
    [-1, 1].forEach((side, a) => [-1, 1].forEach((half, b) => {
      put(glass, i * 8 + a * 4 + b, [x + half * w * 0.29, row, z + side * d / 2], sz);
      put(glass, i * 8 + a * 4 + b + 2, [x + side * w / 2, row, z + half * d * 0.25], sz, Math.PI / 2);
    }));
    put(trees, i, [x + CELL.x / 2, 0.31, z - 0.62], n % 3 ? [0, 0, 0] : [1, 0.8 + (n % 5) / 10, 1]);
  });

  // The winter look: snow on every roof, colored bulbs on ready houses, and a town tree that fills up with them.
  const caps = winter ? many(gable(), new THREE.MeshLambertMaterial({ color: "#f3f7ff", side: THREE.DoubleSide }), town.length) : null;
  const tips = winter ? many(new THREE.ConeGeometry(0.12, 0.36, 6), lambert("#f3f7ff"), town.length) : null;
  const bulbs = winter ? many(new THREE.SphereGeometry(0.052, 6, 5), new THREE.MeshBasicMaterial(), town.length * 6) : null;
  town.forEach((h, i) => {
    const { x, z } = spots[i], [w, tall, d] = size[i], n = hash(h.key), f = 0.72;
    if (h.status !== "rejected") caps && put(caps, i, [x, tall + 0.36 * (1 - f) + 0.02, z], [(w + 0.14) * 1.01, 0.36 * f, (d + 0.16) * f]);
    else caps && put(caps, i, [x, 0, z], [0, 0, 0]);
    const grow = 0.8 + (n % 5) / 10;
    tips && put(tips, i, [x + CELL.x / 2, 0.31 + 0.15 * grow, z - 0.62], n % 3 ? [0, 0, 0] : [1, grow, 1]);
    for (let k = 0; k < 6; k++) bulbs?.setColorAt(i * 6 + k, color.set(BULBS[(n + k) % 4]));
  });
  let ornaments: THREE.InstancedMesh | null = null, star: THREE.Mesh | null = null;
  const tree = new THREE.Vector3(end.x + 2.5 - mid.x, 0, end.z + end.d / 2 - mid.z);
  if (winter && right - end.x > 4) {
    const layers = many(new THREE.ConeGeometry(1, 1, 10), lambert(), 3), snow = many(new THREE.ConeGeometry(1, 1, 10), lambert("#f3f7ff"), 3);
    [[1.02, 1.15, 0.72], [0.74, 1, 1.38], [0.46, 0.95, 2.02]].forEach(([r, tall, y], i) => {
      put(layers, i, [tree.x, y * BIG, tree.z], [r * BIG, tall * BIG, r * BIG]);
      layers.setColorAt(i, color.set(["#26604b", "#33805f", "#43976f"][i]));
      put(snow, i, [tree.x, (y + tall * 0.33) * BIG, tree.z], [r * 0.37 * BIG, tall * 0.37 * BIG, r * 0.37 * BIG]);
    });
    const base = many(cube, lambert("#7f98bb"), 1);
    put(base, 0, [tree.x, -0.1, tree.z], [3.2, 0.2, 3.2]);
    ornaments = many(new THREE.SphereGeometry(0.15, 8, 6), new THREE.MeshBasicMaterial(), TREE);
    star = new THREE.Mesh(new THREE.OctahedronGeometry(0.32), new THREE.MeshBasicMaterial({ color: "#5b6a8c" }));
    star.position.set(tree.x, 2.68 * BIG, tree.z);
    world.add(star);
  }
  /** Fills the tree from the bottom. The star lights only when every house is ready. */
  const trim = (share: number) => {
    if (!ornaments || !star) return;
    const lit = share >= 1 ? TREE : Math.min(TREE - 1, Math.round(share * TREE));
    for (let k = 0; k < TREE; k++) {
      const up = k / TREE, a = k * 2.4, y = 0.42 + up * 1.95, r = 0.9 - up * 0.68;
      put(ornaments, k, [tree.x + Math.cos(a) * r * BIG, y * BIG, tree.z + Math.sin(a) * r * BIG], [1, 1, 1]);
      ornaments.setColorAt(k, color.set(k < lit ? BULBS[k % 4] : "#33436b"));
    }
    ornaments.instanceMatrix.needsUpdate = true;
    if (ornaments.instanceColor) ornaments.instanceColor.needsUpdate = true;
    (star.material as THREE.MeshBasicMaterial).color.set(share >= 1 ? "#ffe08a" : "#5b6a8c");
  };

  // Lights on means the house is ready. Houses finished since the last visit come on one by one.
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let before: Set<string> | null = null;
  try { const old = sessionStorage.getItem(MEMORY); before = old ? new Set(JSON.parse(old)) : null; } catch { /* Private windows may refuse. */ }
  const ready = town.map((h, i) => ({ h, i })).filter(({ h }) => h.status === "ready");
  let step = 2;
  const light = Float32Array.from(town, (h) => (h.stages[2] && (calm || before?.has(h.key)) ? 1 : 0));
  /** When each house may start to change. A short wait makes the lights come on one by one. */
  const wait = Float32Array.from(town, (h) => 500 + (hash(h.key) % (before ? 700 : 1400)));
  try { if (town[0]?.status !== "empty") sessionStorage.setItem(MEMORY, JSON.stringify(ready.map(({ h }) => h.key))); } catch { /* As above. */ }

  let hover = -1;
  const paint = (i: number, on: number) => {
    const { x, z } = spots[i], [w, tall, d] = size[i];
    if (bulbs) for (let k = 0; k < 6; k++) put(bulbs, i * 6 + k, [x + (k / 5 - 0.5) * (w + 0.08), tall - 0.02 - (k % 2) * 0.04, z + d / 2 + 0.1], [on, on, on]);
    for (let k = 0; k < 8; k++) glass.setColorAt(i * 8 + k, color.copy(DARK).lerp(LIT, on));
    put(glow, i, [x, 0.02, z + d * 0.35], [2.3 * on, 1, 2.1 * on]);
    const h = town[i], n = hash(h.key), gone = h.status === "rejected";
    walls.setColorAt(i, color.set(gone ? "#6d7890" : WALLS[n % 4]).multiplyScalar(gone ? 1 : 0.5 + on / 2));
    roofs.setColorAt(i, color.set(ROOFS[(n >>> 4) % 4]).multiplyScalar(0.55 + on * 0.45));
    const flag = step > 0 && !gone && h.status !== "empty" && !h.stages[step] ? (hover === i ? 1.5 : 1) : 0;
    put(flags, i, [x, tall + 0.72, z], [flag, flag * 1.35, flag]);
  };
  const send = () => { for (const x of [glass, glow, flags, walls, roofs, bulbs]) if (x) { x.instanceMatrix.needsUpdate = true; if (x.instanceColor) x.instanceColor.needsUpdate = true; } };

  let drag: { x: number; turn: number; moved: boolean } | null = null;
  let near = -1, fitted = 0;
  const eye = { x0: 0, x1: 0, y0: 0, y1: 0, set: false };
  const halo = new THREE.Mesh(new THREE.RingGeometry(0.78, 0.9, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#fff", transparent: true, opacity: 0.9 }));
  halo.visible = false;
  world.add(halo);
  let turn = narrow ? -0.42 : -0.66, wide = box.clientWidth || 1, high = box.clientHeight || 1;
  renderer.setSize(wide, high);
  const TILT = 0.74;
  const LABEL = narrow ? 19 : 25;
  /** Draws once. Returns true while the camera is still on its way. */
  function frame(dt: number): boolean {
    world.rotation.y = turn;
    camera.position.set(0, Math.sin(TILT) * 60, Math.cos(TILT) * 60);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
    world.updateMatrixWorld();
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    const shown = near >= 0 ? [pads[near]] : star ? [...pads, { x: tree.x, z: tree.z, w: 3.6, d: 3.6 }] : pads;
    for (const b of shown) for (const a of [-1, 1]) for (const c of [-1, 1]) for (const y of [0, 1.5]) {
      p.set(b.x + a * b.w / 2, y, b.z + c * b.d / 2 + (y === 0 && c > 0 ? 1 : 0)).applyMatrix4(world.matrixWorld).applyMatrix4(camera.matrixWorldInverse);
      x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y);
    }
    let unit = Math.max((x1 - x0) / wide, (y1 - y0) / high);
    // City names can stick out past their block, so make room for them as well.
    for (const g of near < 0 ? signs : [signs[near]]) {
      if (!g) continue;
      p.copy(g.position).applyMatrix4(world.matrixWorld).applyMatrix4(camera.matrixWorldInverse);
      const half = LABEL * unit * g.userData.ratio / 2;
      x0 = Math.min(x0, p.x - half); x1 = Math.max(x1, p.x + half); y0 = Math.min(y0, p.y - LABEL * unit / 2);
    }
    const ease = calm || !eye.set || drag ? 1 : 1 - Math.exp(-dt / 130);
    const goal = { x0, x1, y0, y1 };
    let moving = false;
    for (const k of ["x0", "x1", "y0", "y1"] as const) {
      const gap = goal[k] - eye[k];
      if (Math.abs(gap) > 0.02) moving = ease < 1;
      eye[k] += Math.abs(gap) > 0.02 ? gap * ease : gap;
    }
    eye.set = true;
    ({ x0, x1, y0, y1 } = eye);
    unit = Math.max((x1 - x0) / wide, (y1 - y0) / high) * 1.04;
    // Tells the page how much empty space is beside the houses, so the buttons can line up with them.
    if (near < 0 && !drag && fitted !== wide && !moving) {
      fitted = wide;
      box.closest<HTMLElement>(".town-wrap")?.style.setProperty("--side", `${Math.max(0, Math.round((wide - (x1 - x0) / unit) / 2))}px`);
    }
    const [cx, cy] = [(x0 + x1) / 2, (y0 + y1) / 2];
    Object.assign(camera, { left: cx - wide * unit / 2, right: cx + wide * unit / 2, top: cy + high * unit / 2, bottom: cy - high * unit / 2 });
    camera.updateProjectionMatrix();
    for (const g of signs) g.scale.set(LABEL * unit * g.userData.ratio, LABEL * unit, 1);
    halo.visible = hover >= 0;
    if (hover >= 0) halo.position.set(spots[hover].x, 0.04, spots[hover].z);
    renderer.render(scene, camera);
    return moving;
  }
  const t0 = performance.now();
  let raf = 0, begun = 0, last = 0;
  function run() {
    const now = performance.now() - t0, dt = Math.min(60, last ? now - last : 16);
    last = now;
    let busy = false;
    town.forEach((h, i) => {
      const goal = h.stages[step] ? 1 : 0;
      if (light[i] !== goal) {
        if (calm) light[i] = goal;
        else { busy = true; if (now - begun > wait[i]) light[i] = goal ? Math.min(1, light[i] + dt / 300) : Math.max(0, light[i] - dt / 300); }
      }
      paint(i, light[i]);
    });
    trim(town.length ? light.reduce((a, b) => a + b, 0) / town.length : 0);
    send();
    busy = frame(dt) || busy;
    raf = busy ? requestAnimationFrame(run) : 0;
    if (!raf) last = 0;
  }
  const redraw = () => { if (!raf) raf = requestAnimationFrame(run); };

  const resize = new ResizeObserver(() => {
    wide = box.clientWidth || 1; high = box.clientHeight || 1;
    renderer.setSize(wide, high);
    // A new size is not a camera move, so jump to it.
    eye.set = false;
    redraw();
  });
  resize.observe(box);
  document.fonts?.ready.then(redraw);

  const ray = new THREE.Raycaster(), at = new THREE.Vector2();
  const find = (e: PointerEvent) => {
    const b = box.getBoundingClientRect();
    at.set(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2);
    ray.setFromCamera(at, camera);
    return ray.intersectObjects([walls, roofs, flags])[0]?.instanceId ?? -1;
  };
  const show = (i: number, touch: boolean) => {
    if (i !== hover) { hover = i; redraw(); }
    if (i < 0) return on.onHover(null, 0, 0, touch);
    p.copy(spots[i]).setY(size[i][1] + 0.5).applyMatrix4(world.matrixWorld).project(camera);
    on.onHover(town[i], Math.min(Math.max((p.x + 1) / 2 * wide, 110), wide - 110), Math.max((1 - p.y) / 2 * high, 120), touch);
  };
  const down = (e: PointerEvent) => { drag = { x: e.clientX, turn, moved: false }; };
  const move = (e: PointerEvent) => {
    if (drag && e.buttons) {
      if (Math.abs(e.clientX - drag.x) > 6 && !drag.moved) { drag.moved = true; box.setPointerCapture(e.pointerId); show(-1, false); }
      if (drag.moved) { turn = drag.turn + (e.clientX - drag.x) * 0.006; redraw(); }
      return;
    }
    if (e.pointerType === "mouse") { const i = find(e); box.style.cursor = i >= 0 ? "pointer" : "grab"; show(i, false); }
  };
  const lift = (e: PointerEvent) => {
    const wasDrag = drag?.moved;
    drag = null;
    if (wasDrag) return;
    const i = find(e);
    if (e.pointerType === "mouse") { if (i >= 0) on.onOpen(town[i]); } else show(i, true);
  };
  const leave = (e: PointerEvent) => { if (e.pointerType === "mouse") show(-1, false); };
  const cancel = () => { drag = null; };
  box.addEventListener("pointerdown", down); box.addEventListener("pointermove", move); box.addEventListener("pointerup", lift);
  box.addEventListener("pointerleave", leave); box.addEventListener("pointercancel", cancel);

  return {
    focus(city) { near = blockOf.get(city) ?? -1; show(-1, false); redraw(); },
    stage(n) { if (n === step) return; step = n; begun = performance.now() - t0; town.forEach((h, i) => { wait[i] = hash(h.key) % 700; }); redraw(); },
    dispose() {
      cancelAnimationFrame(raf); resize.disconnect();
      box.removeEventListener("pointerdown", down); box.removeEventListener("pointermove", move); box.removeEventListener("pointerup", lift);
      box.removeEventListener("pointerleave", leave); box.removeEventListener("pointercancel", cancel);
      scene.traverse((o) => { const x = o as THREE.Mesh; x.geometry?.dispose(); const mat = x.material as THREE.Material & { map?: THREE.Texture } | undefined; mat?.map?.dispose(); mat?.dispose?.(); });
      renderer.dispose(); renderer.domElement.remove();
    },
  };
}
