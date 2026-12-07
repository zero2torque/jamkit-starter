import {
  BoxGeometry, Color, CylinderGeometry, Group, IcosahedronGeometry, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, OctahedronGeometry, OrthographicCamera, Scene, SpotLight, HemisphereLight,
  RingGeometry, BufferGeometry, Float32BufferAttribute, Points, PointsMaterial, Vector3, WebGLRenderer
} from 'three';
import './style.css';

const controls = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight']);
const clamp = (n, limit) => Math.max(-limit, Math.min(limit, n));
const closeTo = (a, b, radius) => Math.hypot(a.x - b.x, a.z - b.z) < radius;
const mint = 0x92f6cc;
const amber = 0xffce79;
const red = 0xff6b68;

function solid(geometry, color, glow = 0) {
  return new Mesh(geometry, new MeshStandardMaterial({
    color, roughness: 0.68, metalness: 0.22, emissive: color, emissiveIntensity: glow
  }));
}

function block(parent, width, height, depth, x, y, z, color, glow = 0) {
  const mesh = solid(new BoxGeometry(width, height, depth), color, glow);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

function ring(parent, x, z, size, color) {
  const marker = new Mesh(new RingGeometry(size * 0.89, size, 32), new MeshBasicMaterial({ color }));
  marker.rotation.x = -Math.PI / 2;
  marker.position.set(x, 0.035, z);
  parent.add(marker);
  return marker;
}

function createDeck(scene, demo) {
  block(scene, 12, 0.32, 8.7, 0, -0.28, 0, 0x385258);
  block(scene, 11.87, 0.11, 8.57, 0, -0.086, 0, 0x192b32);
  for (let x = -5; x <= 5; x++) block(scene, 0.018, 0.017, 8.28, x, -0.015, 0, 0x32494e);
  for (let z = -4; z <= 4; z++) block(scene, 11.74, 0.017, 0.018, 0, -0.015, z, 0x32494e);
  for (const side of [-1, 1]) {
    block(scene, 11.4, 0.08, 0.05, 0, 0, side * 4.25, 0x77baaa, 0.45);
    block(scene, 0.05, 0.08, 8.35, side * 5.86, 0, 0, 0x77baaa, 0.4);
    for (const corner of [-1, 1]) {
      const pylon = block(scene, 0.44, 0.6, 0.44, side * 5.66, 0.22, corner * 4.05, 0x486368);
      block(scene, 0.28, 0.035, 0.28, pylon.position.x, 0.54, pylon.position.z, mint, 1);
    }
  }
  if (!demo) return;
  const stars = [];
  for (let i = 0; i < 320; i++) {
    const x = Math.sin(i * 91.51) * 34;
    const z = Math.sin(i * 53.17) * 25;
    stars.push(x, -1.8 - (i % 7) * 0.19, z);
  }
  const geometry = new BufferGeometry().setAttribute('position', new Float32BufferAttribute(stars, 3));
  scene.add(new Points(geometry, new PointsMaterial({ color: 0x7aacae, size: 0.035 })));
}

function makeCore(x, z) {
  const node = new Group();
  node.position.set(x, 0, z);
  ring(node, 0, 0, 0.44, amber);
  const crystal = solid(new OctahedronGeometry(0.32), amber, 0.72);
  crystal.position.y = 0.43;
  node.add(crystal);
  return { node, crystal };
}

function makeSweeper([x, z, radius, speed]) {
  const node = new Group();
  ring(node, 0, 0, 0.46, red);
  const body = solid(new IcosahedronGeometry(0.29), red, 0.65);
  body.position.y = 0.35;
  node.add(body);
  return { node, x, z, radius, speed };
}

export function mountRelay({ title, eyebrow, summary, stages, demo = false }) {
  const root = document.querySelector('#game');
  root.innerHTML = `
    <main class="shell">
      <header class="top">
        <div class="wordmark">jam<span>kit</span></div>
        <span class="mono keyboard-hint">DESKTOP / KEYBOARD</span>
        <span class="mono touch-hint">TOUCH CONTROLS</span>
      </header>
      <section class="stage" aria-label="Relay game">
        <div class="hud" hidden>
          <span class="mono" data-area></span><span class="mono" data-cores></span><span class="mono" data-time></span>
        </div>
        <div class="signal mono" role="status" hidden></div>
        <div class="touch-controls" role="group" aria-label="Direction controls" hidden>
          <button type="button" data-direction="ArrowUp" aria-label="Steer up">↑</button>
          <button type="button" data-direction="ArrowLeft" aria-label="Steer left">←</button>
          <button type="button" data-direction="ArrowDown" aria-label="Steer down">↓</button>
          <button type="button" data-direction="ArrowRight" aria-label="Steer right">→</button>
        </div>
        <div class="overlay">
          <div class="panel">
            <p class="eyebrow mono"></p><h1></h1><p class="summary"></p>
            <button type="button">Launch run</button>
          </div>
        </div>
      </section>
      <footer class="footer">
        <span class="keys keyboard-hint"><kbd>WASD</kbd> or <kbd>Arrows</kbd> to steer</span>
        <span class="touch-hint">Hold an arrow to steer</span>
        <span>Original game · Built with jamkit</span>
      </footer>
    </main>`;
  const stage = root.querySelector('.stage');
  const overlay = root.querySelector('.overlay');
  const heading = root.querySelector('h1');
  const description = root.querySelector('.summary');
  const button = overlay.querySelector('button');
  const touchControls = root.querySelector('.touch-controls');
  const hud = root.querySelector('.hud');
  const signal = root.querySelector('.signal');
  const area = root.querySelector('[data-area]');
  const counters = root.querySelector('[data-cores]');
  const timer = root.querySelector('[data-time]');
  root.querySelector('.eyebrow').textContent = eyebrow;
  heading.textContent = title;
  description.textContent = summary;

  let renderer;
  try {
    renderer = new WebGLRenderer({ antialias: true, alpha: false });
  } catch {
    button.hidden = true;
    description.textContent = 'WebGL 2 is unavailable. Enable graphics acceleration in your browser, then reload.';
    return;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.domElement.setAttribute('aria-hidden', 'true');
  stage.prepend(renderer.domElement);
  const scene = new Scene();
  scene.background = new Color(0x101e22);
  const camera = new OrthographicCamera();
  const stageObjects = new Group();
  scene.add(stageObjects, new HemisphereLight(0xc7fff0, 0x466272, 2.2));
  const light = new SpotLight(0xffefd8, 76, 35, Math.PI / 4, 0.62);
  light.position.set(-4, 9, 3);
  scene.add(light, light.target);
  createDeck(scene, demo);

  const dock = new Vector3(0, 0, 3.2);
  const dockBase = solid(new CylinderGeometry(0.72, 0.78, 0.12, 32), 0x397d68, 0.22);
  dockBase.position.copy(dock).setY(0.03);
  scene.add(dockBase);
  const dockMarker = ring(scene, dock.x, dock.z, 0.69, mint);
  dockMarker.position.y = 0.101;

  const player = new Group();
  block(player, 0.56, 0.19, 0.61, 0, 0.27, 0, 0xd0ffe9, 0.35);
  block(player, 0.82, 0.11, 0.24, 0, 0.16, 0.13, 0x59baab, 0.38);
  block(player, 0.26, 0.1, 0.24, 0, 0.37, -0.14, 0x1f554e, 0.28);
  scene.add(player);
  const cargo = solid(new OctahedronGeometry(0.19), amber, 0.9);
  cargo.position.y = 0.72;
  player.add(cargo);

  let audio;
  function ping(frequency) {
    if (!audio || audio.state !== 'running') return;
    const sound = audio.createOscillator();
    const envelope = audio.createGain();
    const now = audio.currentTime;
    sound.frequency.setValueAtTime(frequency, now);
    sound.frequency.exponentialRampToValueAtTime(frequency * 1.45, now + 0.14);
    envelope.gain.setValueAtTime(0.06, now);
    envelope.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    sound.connect(envelope).connect(audio.destination);
    sound.start();
    sound.stop(now + 0.2);
  }

  const keys = new Set();
  const pointers = new Map();

  function clearInput() {
    keys.clear();
    pointers.clear();
  }

  addEventListener('keydown', (event) => {
    if (mode !== 'play' || !controls.has(event.code)) return;
    event.preventDefault();
    keys.add(event.code);
  });
  addEventListener('keyup', (event) => keys.delete(event.code));
  addEventListener('blur', clearInput);
  document.addEventListener('visibilitychange', clearInput);

  touchControls.addEventListener('pointerdown', (event) => {
    const direction = event.target.dataset.direction;
    if (mode !== 'play' || event.button !== 0 || !direction) return;
    event.preventDefault();
    touchControls.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, direction);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    touchControls.addEventListener(type, (event) => pointers.delete(event.pointerId));
  }

  let mode = 'intro';
  let level = 0;
  let cores = [];
  let sweepers = [];
  let remaining = 0;
  let delivered = 0;
  let carrying = false;
  let hurt = 0;
  let elapsed = 0;
  const velocity = new Vector3();
  const input = new Vector3();

  function announce(message) {
    if (signal.textContent !== message) signal.textContent = message;
  }

  function loadLevel(index) {
    const config = stages[index];
    level = index;
    stageObjects.traverse((object) => {
      if (!object.isMesh) return;
      object.geometry.dispose();
      object.material.dispose();
    });
    stageObjects.clear();
    cores = config.cores.map(([x, z]) => makeCore(x, z));
    sweepers = config.drones.map(makeSweeper);
    stageObjects.add(...[...cores, ...sweepers].map(({ node }) => node));
    player.position.copy(dock).setZ(dock.z - 0.75);
    player.rotation.y = 0;
    velocity.set(0, 0, 0);
    remaining = config.seconds;
    delivered = 0;
    carrying = false;
    cargo.visible = false;
    hurt = 0;
    elapsed = 0;
    announce('Recover an amber core');
  }

  function resize() {
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    const aspect = width / height;
    const viewHeight = Math.max(9.6, 13.8 / aspect);
    camera.left = -viewHeight * aspect / 2;
    camera.right = -camera.left;
    camera.top = viewHeight / 2;
    camera.bottom = -camera.top;
    const offset = mode === 'intro' && aspect > 1.32 ? -2.45 : 0;
    camera.position.set(offset, 12, 10);
    camera.lookAt(offset, 0, 0);
    camera.near = 0.1;
    camera.far = 120;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  }
  new ResizeObserver(resize).observe(stage);

  function showScreen(state, name, detail, action) {
    mode = state;
    clearInput();
    hud.hidden = true;
    signal.hidden = true;
    touchControls.hidden = true;
    heading.textContent = name;
    description.textContent = detail;
    button.textContent = action;
    overlay.hidden = false;
    resize();
    button.focus();
  }

  button.addEventListener('click', () => {
    if ('AudioContext' in window) {
      audio ??= new AudioContext();
      audio.resume().catch(() => {});
    }
    loadLevel(mode === 'between' ? level + 1 : 0);
    mode = 'play';
    overlay.hidden = true;
    hud.hidden = false;
    signal.hidden = false;
    touchControls.hidden = false;
    resize();
  });

  function update(dt) {
    elapsed += dt;
    remaining = Math.max(0, remaining - dt);
    hurt = Math.max(0, hurt - dt);
    const touchDirections = new Set(pointers.values());
    const held = (key, arrow) => Number(keys.has(key) || keys.has(arrow) || touchDirections.has(arrow));
    input.set(
      held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft'), 0,
      held('KeyS', 'ArrowDown') - held('KeyW', 'ArrowUp')
    ).normalize().multiplyScalar(4.8);
    velocity.lerp(input, 1 - Math.exp(-dt * 18));
    player.position.addScaledVector(velocity, dt);
    player.position.x = clamp(player.position.x, 5.43);
    player.position.z = clamp(player.position.z, 3.9);
    if (input.lengthSq()) player.rotation.y = Math.atan2(-input.x, -input.z);

    for (const sweeper of sweepers) {
      if (hurt > 0 || !closeTo(player.position, sweeper.node.position, 0.55)) continue;
      remaining = Math.max(0, remaining - 4);
      hurt = 1.15;
      announce(carrying ? 'Sweeper hit · −4s · Return to dock' : 'Sweeper hit · −4s');
      ping(90);
    }
    if (!carrying) {
      const core = cores.find(({ node }) => node.visible && closeTo(player.position, node.position, 0.63));
      if (core) {
        core.node.visible = false;
        carrying = cargo.visible = true;
        announce('Core onboard · Return to mint dock');
        ping(440);
      }
    }
    if (carrying && closeTo(player.position, dock, 0.75)) {
      carrying = cargo.visible = false;
      delivered++;
      announce('Core secured · Recover the next core');
      ping(650);
    }

    area.textContent = 'SECTOR ' + (level + 1) + '/' + stages.length;
    counters.textContent = 'CORES ' + delivered + '/' + cores.length;
    timer.textContent = Math.ceil(remaining) + 's';
    if (delivered === cores.length) {
      if (level + 1 === stages.length) {
        showScreen('won', 'Relay restored', 'Every signal core is secure. The outpost is transmitting again.', 'Play again');
      } else {
        showScreen('between', 'Sector clear', 'The first relay is back online. Launch the next recovery run.', 'Next sector');
      }
    } else if (!remaining) {
      showScreen('lost', 'Signal lost', 'The recovery window closed. Launch again to make another run.', 'Retry run');
    }
  }

  loadLevel(0);
  resize();
  let previous;
  renderer.setAnimationLoop((now) => {
    const dt = Math.min(((now - (previous ?? now)) / 1000), 0.05);
    previous = now;
    if (mode === 'play' && !document.hidden) {
      for (const { node, x, z, radius, speed } of sweepers) {
        node.position.set(x + Math.cos(elapsed * speed) * radius, 0, z + Math.sin(elapsed * speed) * radius);
      }
      update(dt);
    }
    for (const { crystal } of cores) {
      crystal.rotation.y = now * 0.0015;
      crystal.position.y = 0.48 + Math.sin(now * 0.004) * 0.085;
    }
    cargo.rotation.y = now * 0.004;
    player.visible = hurt === 0 || Math.floor(hurt * 10) % 2 === 0;
    renderer.render(scene, camera);
  });
}
