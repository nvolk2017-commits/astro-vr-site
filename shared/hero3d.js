// Живые 3D-герои ASTRO на странице: одна сцена на один canvas.
// Модели: shared/models/{cat,alien,octopus,bunny}.glb — сетка и текстуры исходных моделей Meshy (150 тыс. треугольников,
// цвет 4096), скелет и цикл ходьбы от игровых моделей. Игровые низкополигональные лежат в models/game/.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const MODELS = new URL('./models/', import.meta.url).href;
const cache = new Map();
const loader = new GLTFLoader();
const draco = new DRACOLoader();
draco.setDecoderPath(new URL('./vendor/draco/', import.meta.url).href);
loader.setDRACOLoader(draco);
draco.preload(); // поднимаем воркеры и декодер Draco сразу, пока страница ещё грузит сцену

/** Начать загрузку героя заранее (до создания сцены), чтобы страница не ждала, пока до него дойдёт очередь. */
export function preloadHero(id) { return loadModel(id).catch(() => {}); }

// На телефонах и слабых машинах текстуру цвета 4096 уменьшаем до 2048, иначе четыре героя не влезут в память.
const LOW = Math.min(screen.width, screen.height) < 700 || (navigator.deviceMemory && navigator.deviceMemory <= 4);
function shrink(tex, max) {
  const im = tex && tex.image;
  if (!im || Math.max(im.width, im.height) <= max) return;
  const c = document.createElement('canvas');
  c.width = c.height = max;
  c.getContext('2d').drawImage(im, 0, 0, max, max);
  tex.image = c; tex.needsUpdate = true;
}
// Отметки времени для замеров (tools/herotime.mjs): мс от начала навигации, по первому разу для каждого героя.
const TIMING = (typeof window !== 'undefined') ? (window.__heroTiming ||= {}) : {};
TIMING.moduleEval = Math.round(performance.now());
function tmark(id, key) {
  const r = (TIMING[id] ||= {});
  if (!(key in r)) r[key] = Math.round(performance.now());
}
function loadModel(id) {
  if (!cache.has(id)) {
    const url = MODELS + id + '.glb';
    tmark(id, 'loadStart');
    cache.set(id, new Promise((ok, fail) => loader.load(url, (g) => {
      tmark(id, 'parsed');
      const e = performance.getEntriesByName(url)[0];
      if (e) { TIMING[id].netStart = Math.round(e.startTime); TIMING[id].netEnd = Math.round(e.responseEnd); TIMING[id].bytes = e.encodedBodySize; }
      if (LOW) g.scene.traverse((m) => { if (m.isMesh && m.material) { shrink(m.material.map, 2048); shrink(m.material.normalMap, 1024); } });
      ok(g);
    }, undefined, fail)));
  }
  return cache.get(id);
}
let shadowTex = null;
function shadowTexture() {
  if (shadowTex) return shadowTex;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.55, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  shadowTex = new THREE.CanvasTexture(c);
  return shadowTex;
}

export class HeroStage {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {{fov?:number, distance?:number, lookY?:number, camY?:number, rim?:number, dprMax?:number, shadow?:string|false, shadowOpacity?:number}} o
   * shadow — цвет мягкой тени под ногами (по умолчанию тёмно-фиолетовая), false — без тени.
   */
  constructor(canvas, o = {}) {
    this.canvas = canvas;
    this.heroes = [];
    this.opt = o;
    this.dirty = true;
    this.visible = true;
    this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, o.dprMax || 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.NoToneMapping;
    this.scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.55;

    this.camera = new THREE.PerspectiveCamera(o.fov || 26, 1, 0.1, 60);
    this.cam = { distance: o.distance || 4.6, y: o.camY ?? 0.62, lookY: o.lookY ?? 0.52, x: 0 };

    const key = new THREE.DirectionalLight(0xffffff, 2.1);
    key.position.set(2.2, 3.4, 4);
    const fill = new THREE.DirectionalLight(0xd9c8ff, 0.7);
    fill.position.set(-3, 1.2, 2);
    const rim = new THREE.DirectionalLight(o.rim ?? 0xb7f03c, 1.5);
    rim.position.set(-1.5, 2.2, -4);
    this.rim = rim;
    this.scene.add(key, fill, rim, new THREE.AmbientLight(0xffffff, 0.35));

    this._resize = () => this.resize();
    this.ro = new ResizeObserver(this._resize);
    this.ro.observe(canvas);
    this.io = new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; if (this.visible) this.dirty = true; }, { rootMargin: '200px' });
    this.io.observe(canvas);
    this.clock = new THREE.Clock();
    this.resize();
    this._loop = this.loop.bind(this);
    this.raf = requestAnimationFrame(this._loop);
  }

  resize() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.dirty = true;
  }

  /** Добавить героя. Возвращает ручку с полями x, y, z, yaw, scale, tilt, walk (0..1 фаза шага), opacity. */
  async add(id, init = {}) {
    tmark(id, 'addCall');
    const gltf = await loadModel(id);
    // у каждого героя на странице своя копия скелета
    const { clone } = await import('three/addons/utils/SkeletonUtils.js');
    const root = clone(gltf.scene);
    // Размер берём из геометрии в позе привязки: Box3.setFromObject на скелетной модели врёт (кости в сантиметрах).
    const box = new THREE.Box3();
    root.traverse((m) => { if (m.isMesh) { m.geometry.computeBoundingBox(); box.union(m.geometry.boundingBox); } });
    const size = box.getSize(new THREE.Vector3());
    const k = 1 / size.y;
    const pivot = new THREE.Group();
    root.scale.setScalar(k);
    root.position.set(-(box.min.x + size.x / 2) * k, -box.min.y * k, -(box.min.z + size.z / 2) * k);
    pivot.add(root);
    root.traverse((m) => {
      if (m.isMesh) {
        m.frustumCulled = false;
        if (m.material) {
          m.material.envMapIntensity = 0.6; m.material.metalness = 0;
          if (m.material.map) m.material.map.anisotropy = 8;
        }
      }
    });
    if (this.opt.shadow !== false) {
      const sm = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.5), new THREE.MeshBasicMaterial({ map: shadowTexture(), color: this.opt.shadow || '#14063a', transparent: true, opacity: this.opt.shadowOpacity ?? 0.42, depthWrite: false }));
      sm.rotation.x = -Math.PI / 2; sm.position.y = 0.004; sm.renderOrder = -1;
      pivot.add(sm);
    }
    const mixer = new THREE.AnimationMixer(root);
    const clip = gltf.animations[0];
    let action = null;
    if (clip) { action = mixer.clipAction(clip); action.play(); action.paused = true; }
    const h = Object.assign({ id, x: 0, y: 0, z: 0, yaw: 0, scale: 1, tilt: 0, walk: 0, visible: true, pivot, mixer, action, dur: clip ? clip.duration : 1 }, init);
    tmark(id, 'added');
    this.scene.add(pivot);
    this.heroes.push(h);
    this.dirty = true;
    return h;
  }

  remove(h) {
    this.scene.remove(h.pivot);
    this.heroes = this.heroes.filter((x) => x !== h);
    this.dirty = true;
  }

  /** Цвет контрового света (подсветка силуэта сзади), например под цвет героя или секции. */
  setRim(color, intensity = 1.5) { this.rim.color.set(color); this.rim.intensity = intensity; this.dirty = true; }

  /** Сообщить сцене, что значения в ручках или в this.cam поменялись. */
  touch() { this.dirty = true; }

  loop() {
    this.raf = requestAnimationFrame(this._loop);
    if (!this.visible || !this.dirty) return;
    this.dirty = false;
    for (const h of this.heroes) {
      h.pivot.visible = h.visible;
      h.pivot.position.set(h.x, h.y, h.z);
      h.pivot.rotation.set(h.tilt, h.yaw, 0);
      h.pivot.scale.setScalar(h.scale);
      if (h.action) { h.action.time = ((h.walk % 1) + 1) % 1 * h.dur; h.mixer.update(0); }
    }
    const c = this.cam;
    this.camera.position.set(c.x, c.y, c.distance);
    this.camera.lookAt(c.x * 0.4, c.lookY, 0);
    this.renderer.render(this.scene, this.camera);
    for (const h of this.heroes) if (h.visible && !h.drawn) { h.drawn = true; tmark(h.id, 'drawn'); this.canvas.dispatchEvent(new CustomEvent('hero:drawn', { detail: h.id })); }
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    this.ro.disconnect(); this.io.disconnect();
    this.renderer.dispose();
  }
}

export const HEROES = [
  { id: 'cat', name: 'Кошка', color: '#8f4dff' },
  { id: 'alien', name: 'Инопланетянин', color: '#b7f03c' },
  { id: 'octopus', name: 'Осьминог', color: '#3fd9c8' },
  { id: 'bunny', name: 'Зайка', color: '#ff9bd0' },
];
