/* =========================================================
   Showcase homepage engine
   - Three.js paint-booth scene (intro, mouse light, scroll walkaround,
     clipping-plane "scanner" that sweeps the car into an X-ray view)
   - Lenis smooth scroll + GSAP ScrollTrigger for scrubbed sections
   - Custom cursor, magnetic buttons, panel shine
   Everything degrades: reduced motion, no WebGL, or a failed model
   load all leave a complete, readable page.
   ========================================================= */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const root = document.documentElement;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);
const span = (p, a, b) => clamp((p - a) / (b - a));
const fade = (p, a, b, edge = 0.025) => Math.min(span(p, a, a + edge), 1 - span(p, b - edge, b));

const reduce = root.classList.contains('reduce');
const hasGsap = typeof window.gsap !== 'undefined';
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ---------- Motion toggle ---------- */
const motionBtn = $('[data-motion]');
motionBtn.textContent = reduce ? 'Full motion' : 'Reduce motion';
motionBtn.setAttribute('aria-pressed', String(reduce));
motionBtn.addEventListener('click', () => {
  try { localStorage.setItem('hm-motion', reduce ? 'on' : 'off'); } catch (e) {}
  location.reload();
});

/* ---------- Brooklyn clock ---------- */
const clockEl = $('[data-clock]');
const fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' });
const tick = () => { clockEl.textContent = fmt.format(new Date()); };
tick(); setInterval(tick, 15000);

/* ---------- Smooth scroll ---------- */
let lenis = null;
if (hasGsap) gsap.registerPlugin(ScrollTrigger);
if (!reduce && window.Lenis && hasGsap) {
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, touchMultiplier: 1.4 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
$$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
  const id = a.getAttribute('href');
  const target = id.length > 1 && $(id);
  if (!target) return;
  e.preventDefault();
  if (lenis) lenis.scrollTo(target, { duration: 1.6 });
  else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  if (id === '#main') $('#main').focus?.();
}));

/* ---------- Custom cursor ---------- */
const cursor = $('.cursor');
const ringLabel = $('.cursor-ring span');
const pointer = { x: innerWidth / 2, y: innerHeight / 2, nx: 0, ny: 0, active: false };
if (finePointer && hasGsap) {
  root.classList.add('has-cursor');
  const ring = $('.cursor-ring'), dot = $('.cursor-dot');
  const rx = gsap.quickTo(ring, 'x', { duration: reduce ? 0.01 : 0.5, ease: 'power3' });
  const ry = gsap.quickTo(ring, 'y', { duration: reduce ? 0.01 : 0.5, ease: 'power3' });
  const dx = gsap.quickTo(dot, 'x', { duration: 0.08 });
  const dy = gsap.quickTo(dot, 'y', { duration: 0.08 });
  addEventListener('pointermove', (e) => {
    rx(e.clientX); ry(e.clientY); dx(e.clientX); dy(e.clientY);
    cursor.classList.remove('is-hidden');
  });
  document.addEventListener('pointerleave', () => cursor.classList.add('is-hidden'));
  document.addEventListener('pointerover', (e) => {
    const t = e.target.closest('a, button, [data-cursor]');
    cursor.classList.toggle('is-link', !!t);
    if (t) ringLabel.textContent = t.dataset.cursor || (t.tagName === 'BUTTON' ? 'Tap' : 'Open');
  });
}
addEventListener('pointermove', (e) => {
  pointer.x = e.clientX; pointer.y = e.clientY;
  pointer.nx = (e.clientX / innerWidth) * 2 - 1;
  pointer.ny = -((e.clientY / innerHeight) * 2 - 1);
  pointer.active = true;
}, { passive: true });

/* ---------- Magnetic buttons ---------- */
if (finePointer && hasGsap && !reduce) {
  $$('.magnet').forEach((btn) => {
    const label = btn.querySelector('span');
    btn.addEventListener('pointermove', (e) => {
      const r = btn.getBoundingClientRect();
      const x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
      gsap.to(btn, { x: x * 0.35, y: y * 0.45, duration: 0.6, ease: 'power3.out' });
      gsap.to(label, { x: x * 0.18, y: y * 0.22, duration: 0.6, ease: 'power3.out' });
    });
    btn.addEventListener('pointerleave', () => {
      gsap.to([btn, label], { x: 0, y: 0, duration: 1.1, ease: 'elastic.out(1, .35)' });
    });
  });
}

/* ---------- Panel shine + tilt ---------- */
$$('.panel').forEach((panel) => {
  panel.addEventListener('pointermove', (e) => {
    const r = panel.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    panel.style.setProperty('--mx', `${px * 100}%`);
    panel.style.setProperty('--my', `${py * 100}%`);
    if (hasGsap && !reduce) gsap.to(panel, { rotateY: (px - 0.5) * 7, rotateX: (0.5 - py) * 6, transformPerspective: 900, duration: 0.5, ease: 'power2.out' });
  });
  panel.addEventListener('pointerleave', () => {
    if (hasGsap && !reduce) gsap.to(panel, { rotateY: 0, rotateX: 0, duration: 0.9, ease: 'power3.out' });
  });
});

/* ---------- Scroll-scrubbed sections (GSAP) ---------- */
if (hasGsap && !reduce) {
  // Redaction bars peel off one phrase at a time
  gsap.timeline({
    scrollTrigger: { trigger: '.statement .big', start: 'top 78%', end: 'bottom 45%', scrub: 0.6 },
  }).fromTo('.redact', { '--r': '100%' }, { '--r': '0%', ease: 'power2.inOut', stagger: 0.55, duration: 1 });

  // Career line draws down; milestones light up as they pass
  const tl = $('.tl');
  ScrollTrigger.create({
    trigger: tl, start: 'top 68%', end: 'bottom 62%', scrub: 0.4,
    onUpdate: (self) => tl.style.setProperty('--draw', self.progress.toFixed(4)),
  });
  $$('.tl li').forEach((li) => ScrollTrigger.create({
    trigger: li, start: 'top 66%', onToggle: (self) => li.classList.toggle('is-on', self.isActive || self.progress === 1),
    onLeave: () => li.classList.add('is-on'), onLeaveBack: () => li.classList.remove('is-on'),
  }));

  // Contact headline stretches out on the variable font's width axis
  const contactH = $('.contact h2');
  ScrollTrigger.create({
    trigger: '.contact', start: 'top 95%', end: 'top 25%', scrub: 0.5,
    onUpdate: (self) => { contactH.style.fontStretch = `${lerp(62, 125, self.progress).toFixed(1)}%`; },
  });

  // Approach principles slide in with the section (one reveal, not per card)
  gsap.from('.principles article', {
    y: 40, opacity: 0, stagger: 0.08, duration: 0.9, ease: 'power3.out',
    scrollTrigger: { trigger: '.principles', start: 'top 80%' },
  });
}

/* ---------- Panel rack: horizontal scroll driven by the sticky section ---------- */
const rack = $('.rack'), rackTrack = $('.rack-track'), rackBar = $('.rack-progress i');
function progressOf(el) {
  const r = el.getBoundingClientRect();
  const total = r.height - innerHeight;
  return total > 0 ? clamp(-r.top / total) : 0;
}
function updateRack() {
  if (reduce) return;
  const p = progressOf(rack);
  const distance = Math.max(0, rackTrack.scrollWidth - innerWidth);
  rackTrack.style.transform = `translate3d(${(-distance * p).toFixed(1)}px,0,0)`;
  rackBar.style.transform = `scaleX(${p.toFixed(4)})`;
}

/* ---------- Booth: walkaround choreography (works with or without 3D) ---------- */
const booth = $('.booth');
const stations = $$('.station');
const nameEl = $('.hero-name');
const heroFoot = $('.hero-foot');
const walk = $('.walk'), walkLabel = $('[data-walk]'), walkBar = $('.walk-track i');
const scanCaption = $('.scan-caption'), scanPct = $('[data-scan]');
const annot = $('.annot'), annotLine = $('.annot line'), annotPin = $('.annot .pin'), annotHalo = $('.annot .halo');
const counted = new Set();

// Scroll timeline for the booth, as fractions of its scroll length
const WINDOWS = [[0.10, 0.25], [0.29, 0.59], [0.62, 0.77], [0.81, 0.95]];
const SCAN_IN = [0.36, 0.46], SCAN_OUT = [0.50, 0.56];
// Camera keyframe index over scroll (holds keep the camera still while a label is read)
const CAM_SCHEDULE = [[0, 0], [0.12, 1], [0.23, 1], [0.32, 2], [0.57, 2], [0.65, 3], [0.75, 3], [0.84, 4], [0.93, 4], [1, 5]];

function camIndexAt(p) {
  for (let i = 0; i < CAM_SCHEDULE.length - 1; i++) {
    const [pa, ka] = CAM_SCHEDULE[i], [pb, kb] = CAM_SCHEDULE[i + 1];
    if (p <= pb) return lerp(ka, kb, smooth(span(p, pa, pb)));
  }
  return CAM_SCHEDULE[CAM_SCHEDULE.length - 1][1];
}
function scanAt(p) {
  if (p < SCAN_OUT[0]) return smooth(span(p, SCAN_IN[0], SCAN_IN[1]));
  return 1 - smooth(span(p, SCAN_OUT[0], SCAN_OUT[1]));
}

function countUp(el) {
  const target = +el.dataset.count, suffix = el.dataset.suffix || '';
  if (!hasGsap || reduce) { el.textContent = target + suffix; return; }
  const o = { v: 0 };
  gsap.to(o, { v: target, duration: 1.3, ease: 'power3.out', onUpdate: () => { el.textContent = Math.round(o.v) + suffix; } });
}

let boothP = 0;
let activeStation = -1;
let introDone = reduce;
function updateBooth() {
  boothP = progressOf(booth);
  const p = boothP;
  if (reduce) return;

  // Hero text leaves as the walkaround starts
  if (introDone) {
    const out = span(p, 0.0, 0.09);
    nameEl.style.transform = `translateY(calc(-58% - ${(out * 18).toFixed(2)}vh)) scale(${(1 - out * 0.08).toFixed(4)})`;
    nameEl.style.opacity = (1 - smooth(out)).toFixed(3);
    heroFoot.style.opacity = (1 - span(p, 0, 0.05)).toFixed(3);
  }

  // Station labels
  activeStation = -1;
  stations.forEach((st, i) => {
    const o = fade(p, WINDOWS[i][0], WINDOWS[i][1]);
    st.style.opacity = o.toFixed(3);
    st.style.transform = `translateY(${((1 - o) * 18).toFixed(1)}px)`;
    if (o > 0.5) {
      activeStation = i;
      const fig = st.querySelector('[data-count]');
      if (fig && !counted.has(i)) { counted.add(i); countUp(fig); }
    }
  });
  const walkOn = fade(p, 0.10, 0.95, 0.03);
  walk.style.opacity = walkOn.toFixed(3);
  walkBar.style.transform = `scaleX(${span(p, 0.10, 0.95).toFixed(4)})`;
  if (activeStation >= 0) walkLabel.textContent = `${activeStation + 1} / 4`;

  const s = scanAt(p);
  scanCaption.style.opacity = (fade(p, SCAN_IN[0] - 0.01, SCAN_OUT[1], 0.02) * (s > 0.001 ? 1 : 0)).toFixed(3);
  scanPct.textContent = Math.round(s * 100);
}

/* ---------- 3D scene ---------- */
const canvas = $('#scene');
const loaderEl = $('.loader'), loadPct = $('[data-load]');
const three = { ready: false };

function setLoad(v) { loadPct.textContent = Math.round(clamp(v) * 100); }

async function fetchWithProgress(url, fallbackSize) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Model request failed: ${res.status}`);
  const total = +res.headers.get('content-length') || fallbackSize;
  if (!res.body || !res.body.getReader) { const b = await res.arrayBuffer(); setLoad(0.9); return b; }
  const reader = res.body.getReader();
  const chunks = []; let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value); got += value.length;
    setLoad(Math.min(0.92, (got / total) * 0.92));
  }
  const out = new Uint8Array(got); let off = 0;
  for (const c of chunks) { out.set(c, off); off += c.length; }
  return out.buffer;
}

const XRAY_VERT = /* glsl */`
  #include <clipping_planes_pars_vertex>
  varying vec3 vN; varying vec3 vV;
  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal);
    vV = normalize(-mvPosition.xyz);
    gl_Position = projectionMatrix * mvPosition;
    #include <clipping_planes_vertex>
  }`;
const XRAY_FRAG = /* glsl */`
  #include <clipping_planes_pars_fragment>
  uniform vec3 uColor; uniform float uTime;
  varying vec3 vN; varying vec3 vV;
  void main() {
    #include <clipping_planes_fragment>
    float rim = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.2);
    float lines = 0.5 + 0.5 * sin(gl_FragCoord.y * 1.4 + uTime * 6.0);
    float a = clamp(rim * 0.8 + 0.015, 0.0, 1.0) * (0.7 + 0.3 * lines);
    gl_FragColor = vec4(uColor * (0.12 + rim * 0.75), a);
  }`;

async function initScene() {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (err) {
    return fail('WebGL unavailable');
  }
  const small = innerWidth <= 720;
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.25 : 1.75));
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.92;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.localClippingEnabled = true;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = reduce ? 1 : 0;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, 0.1, 100);

  // Booth lighting: overhead key with soft shadow, a cool rim, and the
  // handheld inspection light that follows the pointer across the paint.
  const key = new THREE.DirectionalLight(0xffffff, reduce ? 2.6 : 0);
  key.position.set(1.5, 9, 3);
  key.castShadow = true;
  key.shadow.mapSize.set(small ? 512 : 1024, small ? 512 : 1024);
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 20 });
  key.shadow.radius = 6; key.shadow.bias = -0.0004;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xcfe0ff, reduce ? 1.4 : 0);
  rim.position.set(-6, 3, -6);
  scene.add(rim);
  const inspect = new THREE.PointLight(0xfff3d6, 0, 7, 1.4);
  scene.add(inspect);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.5 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // Load the Draco-compressed model with real download progress
  const draco = new DRACOLoader().setDecoderPath('assets/vendor/three/addons/libs/draco/gltf/');
  const gltfLoader = new GLTFLoader().setDRACOLoader(draco);
  let gltf;
  try {
    const buffer = await fetchWithProgress('assets/models/gt3rs.glb', 950584);
    gltf = await gltfLoader.parseAsync(buffer, 'assets/models/');
  } catch (err) {
    console.warn(err);
    return fail('Model unavailable');
  }
  draco.dispose();
  if (root.classList.contains('no-webgl')) return null; // timed out meanwhile
  setLoad(1);

  const car = gltf.scene;
  const box = new THREE.Box3().setFromObject(car);
  const size = box.getSize(new THREE.Vector3()), center = box.getCenter(new THREE.Vector3());
  car.position.set(-center.x, -box.min.y, -center.z);
  const carRoot = new THREE.Group();
  carRoot.add(car);
  scene.add(carRoot);
  carRoot.updateMatrixWorld(true);

  // Which end is the front? Use the model's own splitter node.
  let front = 1;
  car.traverse((o) => { if (/splitter/i.test(o.name)) { const wp = o.getWorldPosition(new THREE.Vector3()); front = Math.sign(wp.z) || 1; } });
  const halfLen = size.z / 2;
  const F = (x, y, z) => new THREE.Vector3(x, y, z * front); // car-local helper, +z = front

  // Paint/glass tuning and shadows
  const paintPlane = new THREE.Plane(new THREE.Vector3(0, 0, -front), front * (halfLen + 0.3));
  const xrayPlane = new THREE.Plane(new THREE.Vector3(0, 0, front), -front * (halfLen + 0.3));
  const seen = new Set();
  car.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = true;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    mats.forEach((m) => {
      if (seen.has(m)) return; seen.add(m);
      m.clippingPlanes = [paintPlane];
      if (/yellow/i.test(m.name)) { m.clearcoat = 1; m.clearcoatRoughness = 0.04; m.roughness = Math.min(m.roughness, 0.32); }
      if (/glazing/i.test(m.name)) { m.roughness = 0.05; m.metalness = 0.4; }
    });
  });

  // X-ray twin: same geometry, fresnel shader, revealed behind the scanner
  const xrayMat = new THREE.ShaderMaterial({
    vertexShader: XRAY_VERT, fragmentShader: XRAY_FRAG,
    uniforms: { uColor: { value: new THREE.Color(0xf5d10f) }, uTime: { value: 0 } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    clipping: true, clippingPlanes: [xrayPlane],
  });
  const xray = car.clone(true);
  xray.traverse((o) => { if (o.isMesh) { o.material = xrayMat; o.castShadow = false; } });
  carRoot.add(xray);
  xray.visible = false;

  // The scanner bar itself
  const scanBar = new THREE.Mesh(
    new THREE.PlaneGeometry(size.x + 0.9, size.y + 0.7),
    new THREE.MeshBasicMaterial({ color: 0xf5d10f, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
  );
  const scanEdge = new THREE.Mesh(
    new THREE.BoxGeometry(size.x + 0.9, 0.012, 0.012),
    new THREE.MeshBasicMaterial({ color: 0xfff6b0 })
  );
  const scanner = new THREE.Group();
  scanBar.position.y = (size.y + 0.7) / 2 - 0.15;
  scanEdge.position.y = size.y + 0.55;
  const scanEdge2 = scanEdge.clone(); scanEdge2.position.y = -0.14;
  scanner.add(scanBar, scanEdge, scanEdge2);
  scanner.visible = false;
  scene.add(scanner);

  // Camera keyframes (+z is the car's nose). 0 hero, 1-4 stations, 5 exit.
  const target0 = new THREE.Vector3(0, 0.62, 0);
  const KEYS = [
    { pos: F(5.0, 1.15, 7.7), look: F(0.2, 1.12, 0.2) },     // hero: low front three-quarter
    { pos: F(4.9, 1.8, 6.6), look: F(-1.25, 0.55, 0.4) },   // 1 front, car framed right
    { pos: F(-10.2, 1.45, -0.2), look: F(0, 0.62, 1.45) },    // 2 broadside for the scan, car framed left
    { pos: F(-6.6, 3.1, -7.9), look: F(2.35, 0.3, 1.7) },  // 3 rear three-quarter, high
    { pos: F(2.0, 11.5, -0.9), look: F(-1.1, 0, 0.1) },     // 4 overhead
    { pos: F(0.4, 12.5, 0.3), look: F(0, 0, 0) },           // exit, rising away
  ];
  const posCurve = new THREE.CatmullRomCurve3(KEYS.map((k) => k.pos), false, 'centripetal');
  const lookCurve = new THREE.CatmullRomCurve3(KEYS.map((k) => k.look), false, 'centripetal');
  const INTRO_FROM = { pos: F(-9.5, 0.7, 11), look: target0.clone() };

  // Annotation anchors on the car, one per station
  const ANCHORS = [F(0.55, 0.42, halfLen - 0.05), F(size.x / 2 * -1 + 0.02, 0.7, 0.35), F(0, size.y * 0.82, -halfLen + 0.35), F(0, size.y * 0.97, 0.15)];

  const state = { intro: reduce ? 1 : 0, mx: 0, my: 0, light: reduce ? 0 : 0 };
  const tmpPos = new THREE.Vector3(), tmpLook = new THREE.Vector3(), right = new THREE.Vector3(), up = new THREE.Vector3();

  let lastSig = '';
  function frame(dt, time) {
    const p = boothP;
    // Pointer parallax eases toward the pointer
    const k = 1 - Math.pow(0.0016, dt);
    state.mx = lerp(state.mx, pointer.active ? pointer.nx : 0, k);
    state.my = lerp(state.my, pointer.active ? pointer.ny : 0, k);

    const ki = reduce ? 0 : camIndexAt(p);
    const t = ki / (KEYS.length - 1);
    posCurve.getPoint(t, tmpPos); lookCurve.getPoint(t, tmpLook);

    // Blend in from the intro pose
    const e = 1 - Math.pow(1 - state.intro, 3);
    tmpPos.lerpVectors(INTRO_FROM.pos, tmpPos, e);
    tmpLook.lerpVectors(INTRO_FROM.look, tmpLook, e);

    // Phones: labels sit below the car, so center it and lift it into the top half
    const aspect = innerWidth / innerHeight;
    if (innerWidth <= 720 && e > 0) {
      const c = Math.min(1, ki) * e; // the hero keeps its own framing
      tmpLook.x = lerp(tmpLook.x, 0, 0.9 * c);
      tmpLook.z = lerp(tmpLook.z, 0, 0.9 * c);
      tmpLook.y -= 1.25 * c;
    }
    // Portrait screens: back the camera off so the whole car fits
    if (aspect < 1.25) {
      const pull = 1 + (1.25 - aspect) * 0.95;
      tmpPos.sub(tmpLook).multiplyScalar(pull).add(tmpLook);
    }
    camera.position.copy(tmpPos);
    camera.lookAt(tmpLook);
    right.setFromMatrixColumn(camera.matrixWorld, 0);
    up.setFromMatrixColumn(camera.matrixWorld, 1);
    const par = reduce ? 0 : 0.32;
    camera.position.addScaledVector(right, state.mx * par).addScaledVector(up, state.my * par * 0.55);
    camera.lookAt(tmpLook);

    // Inspection light rides just off the paint under the pointer
    inspect.position.copy(target0)
      .addScaledVector(right, state.mx * 2.8)
      .addScaledVector(up, 0.55 + state.my * 0.9)
      .add(camera.position.clone().sub(target0).normalize().multiplyScalar(2.1));
    inspect.intensity = state.light * (pointer.active ? 9 : 4);

    // Scanner sweep: nose to tail, then back
    const s = reduce ? 0 : scanAt(p);
    const zFront = front * (halfLen + 0.3), zRear = -front * (halfLen + 0.3);
    const zs = lerp(zFront, zRear, s);
    paintPlane.constant = front * zs; // keeps paint behind the scanner
    xrayPlane.constant = -front * zs; // keeps x-ray in front of it
    const scanning = s > 0.001 && s < 0.999;
    xray.visible = s > 0.001;
    scanner.visible = scanning;
    scanner.position.z = zs;
    xrayMat.uniforms.uTime.value = time;

    // Render only when something visible changed (saves battery and main-thread time)
    const sig = [p.toFixed(4), state.mx.toFixed(3), state.my.toFixed(3), state.intro.toFixed(3), state.light.toFixed(3), innerWidth, innerHeight].join('|');
    const animating = xray.visible; // the X-ray shader has moving scan lines
    if (sig !== lastSig || animating) { renderer.render(scene, camera); lastSig = sig; }

    // Annotation line from the active label to its anchor on the car
    if (!reduce && activeStation >= 0) {
      const st = stations[activeStation];
      const o = +st.style.opacity || 0;
      const a = ANCHORS[activeStation].clone().project(camera);
      const ax = (a.x + 1) / 2 * innerWidth, ay = (1 - a.y) / 2 * innerHeight;
      const r = st.getBoundingClientRect();
      const mobile = innerWidth <= 720;
      const lx = mobile ? r.left + 24 : (st.classList.contains('is-left') ? r.right + 16 : r.left - 16);
      const ly = mobile ? r.top - 14 : r.top + 26;
      annotLine.setAttribute('x1', lx); annotLine.setAttribute('y1', ly);
      annotLine.setAttribute('x2', ax); annotLine.setAttribute('y2', ay);
      [annotPin, annotHalo].forEach((c) => { c.setAttribute('cx', ax); c.setAttribute('cy', ay); });
      annot.style.opacity = o.toFixed(3);
    } else {
      annot.style.opacity = 0;
    }
  }

  function resize() {
    camera.aspect = innerWidth / innerHeight;
    camera.fov = camera.aspect < 1 ? 38 : 30;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight, false);
  }
  addEventListener('resize', resize);
  resize();

  Object.assign(three, { ready: true, renderer, scene, camera, frame, state, key, rim });
  return three;
}

function fail(reason) {
  console.info(`Showcase: ${reason}; showing the static poster.`);
  root.classList.add('no-webgl');
  return null;
}

/* ---------- Intro: booth lights click on ---------- */
let introStarted = false, carIntroStarted = false, stageLights = 0;
function setStageLights(v) { stageLights = Math.max(stageLights, v); $('.booth-stage').style.setProperty('--lights', stageLights); }
function introCar(tl) {
  // Lights and camera: runs with the text, or later if the model arrives late
  if (carIntroStarted || !three.ready || !hasGsap || reduce) return;
  carIntroStarted = true;
  tl = tl || gsap.timeline();
  const stage = $('.booth-stage');
  const lights = { v: 0 };
  tl.to(lights, {
    v: 1, duration: 1.6, ease: 'power2.inOut',
    onUpdate: () => {
      setStageLights(lights.v);
      three.scene.environmentIntensity = lights.v;
      three.key.intensity = lights.v * 2.6;
      three.rim.intensity = lights.v * 1.4;
      three.state.light = lights.v;
    },
  }, 0.3);
  tl.to(three.state, { intro: 1, duration: 2.6, ease: 'power2.inOut' }, 0.2);
}
function intro() {
  if (introStarted) return;
  introStarted = true;
  loaderEl.classList.add('is-done');
  const lines = $$('.hero-name .line > span');
  const strips = $$('.booth-strips i');
  const stage = $('.booth-stage');
  if (!hasGsap || reduce) {
    strips.forEach((s) => (s.style.opacity = 1));
    stage.style.setProperty('--lights', 1);
    stage.classList.add('is-lit');
    introDone = true;
    return;
  }
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: () => { introDone = true; } });
  // Fluorescent flicker, strip by strip
  strips.forEach((s, i) => {
    tl.to(s, { keyframes: [{ opacity: 0.9, duration: 0.05 }, { opacity: 0.1, duration: 0.07 }, { opacity: 1, duration: 0.05 }, { opacity: 0.35, duration: 0.06 }, { opacity: 1, duration: 0.1 }], ease: 'none' }, 0.25 + i * 0.22);
  });
  if (three.ready) introCar(tl);
  else { const l = { v: 0 }; tl.to(l, { v: 1, duration: 1.6, ease: 'power2.inOut', onUpdate: () => setStageLights(l.v) }, 0.3); }
  tl.call(() => stage.classList.add('is-lit'), null, 0.62);
  tl.fromTo(lines, { letterSpacing: '0.02em' }, { letterSpacing: '-0.045em', duration: 1.8, stagger: 0.08, ease: 'expo.out' }, 0.62);
}

/* ---------- Main loop ---------- */
let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  updateBooth();
  updateRack();
  const boothVisible = booth.getBoundingClientRect().bottom > 0;
  if (three.ready && boothVisible) three.frame(dt, now / 1000);
  if (!reduce) requestAnimationFrame(loop);
}

(async function start() {
  if (!reduce) requestAnimationFrame(loop);
  // The headline is the page's main content: never hold it behind the 3D download
  const textTimer = setTimeout(() => intro(), 1600);
  const timeout = new Promise((r) => setTimeout(() => r('timeout'), 15000));
  const result = await Promise.race([initScene(), timeout]);
  if (result === 'timeout' && !three.ready) fail('Model took too long');
  if (reduce) { updateBooth(); if (three.ready) three.frame(0.016, 0); }
  // Model ready: reveal now if the text is still waiting, otherwise light up the car
  requestAnimationFrame(() => requestAnimationFrame(() => {
    clearTimeout(textTimer);
    if (!introStarted) intro(); else if (three.ready) introCar();
  }));
  if (hasGsap) ScrollTrigger.refresh();
})();

addEventListener('resize', () => { if (reduce && three.ready) three.frame(0.016, 0); });
