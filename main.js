/**
 * main.js — AI Cosmos: Three.js interactive 3D galaxy
 *
 * Renders ~30 pulsing, glowing star-spheres representing AI concepts.
 * Features: OrbitControls, raycasting for hover/click, floating info card,
 * particle dust background, animated star glow.
 */

/* ── Wait for DOM and scripts ─────────────────────────── */
window.addEventListener('load', initCosmos);

function initCosmos() {
  /* ────────────────────────────────────────────────────────
     1. SCENE SETUP
  ─────────────────────────────────────────────────────── */
  const canvas = document.getElementById('three-canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x0a0a1a, 1);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.set(0, 0, 55);

  /* ── OrbitControls ─────────────────────────────────── */
  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.rotateSpeed = 0.55;
  controls.zoomSpeed = 0.8;
  controls.minDistance = 20;
  controls.maxDistance = 120;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.35;

  /* ────────────────────────────────────────────────────────
     2. LIGHTING
  ─────────────────────────────────────────────────────── */
  const ambientLight = new THREE.AmbientLight(0x111133, 2.5);
  scene.add(ambientLight);

  const pointLight1 = new THREE.PointLight(0x7c6dff, 3, 200);
  pointLight1.position.set(20, 30, 10);
  scene.add(pointLight1);

  const pointLight2 = new THREE.PointLight(0x00d4ff, 2, 180);
  pointLight2.position.set(-30, -15, 20);
  scene.add(pointLight2);

  const pointLight3 = new THREE.PointLight(0xff6b9d, 1.5, 150);
  pointLight3.position.set(0, -30, -20);
  scene.add(pointLight3);

  /* ────────────────────────────────────────────────────────
     3. AI CONCEPTS (Stars)
  ─────────────────────────────────────────────────────── */
  const AI_CONCEPTS = [
    'Neural Network', 'Deep Learning', 'Machine Learning', 'Transformer',
    'GPT', 'Diffusion Model', 'Reinforcement Learning', 'CNN', 'RNN',
    'LSTM', 'Attention Mechanism', 'RAG', 'AI Agent', 'Embedding',
    'Fine-tuning', 'Prompt Engineering', 'Zero-shot Learning', 'GAN',
    'Backpropagation', 'Gradient Descent', 'Overfitting', 'Transfer Learning',
    'Tokenization', 'Vector Database', 'Multimodal AI', 'LLM', 'RLHF',
    'Hallucination', 'Inference', 'Benchmark'
  ];

  // Colour palettes per category (purely visual grouping)
  const STAR_PALETTES = [
    { core: 0xb39dff, glow: 0x7c6dff, emissive: 0x4a3dcc }, // violet — foundational
    { core: 0x7eeeff, glow: 0x00d4ff, emissive: 0x0088bb }, // cyan — architecture
    { core: 0xffe484, glow: 0xffd166, emissive: 0xcc9900 }, // gold — training
    { core: 0xff9dbf, glow: 0xff6b9d, emissive: 0xcc3377 }, // rose — generative
    { core: 0x9dffc8, glow: 0x00e676, emissive: 0x00994d }, // green — application
  ];

  const PALETTE_MAP = [
    0, 0, 0, 1, 1, 3, 0, 1, 0, // Neural Net … Reinf. Learning
    0, 1, 2, 2, 4, 2, 3, 2, 3, // CNN … GAN
    0, 0, 2, 2, 4, 1, 1, 3, 4, 2, 0 // Backprop … Benchmark
  ];

  /* ── Spread stars in a roughly spherical cloud ─────── */
  function randomSphericalPosition(minR, maxR) {
    const r = minR + Math.random() * (maxR - minR);
    const theta = Math.acos(2 * Math.random() - 1);
    const phi = 2 * Math.PI * Math.random();
    return new THREE.Vector3(
      r * Math.sin(theta) * Math.cos(phi),
      r * Math.sin(theta) * Math.sin(phi),
      r * Math.cos(theta)
    );
  }

  const stars = [];   // { mesh, glowMesh, name, palette, basePos, phase }
  const raycasterTargets = [];

  AI_CONCEPTS.forEach((name, i) => {
    const palette = STAR_PALETTES[PALETTE_MAP[i] ?? 0];
    const radius = 0.55 + Math.random() * 0.55;  // star size

    /* Core sphere */
    const geo = new THREE.SphereGeometry(radius, 20, 20);
    const mat = new THREE.MeshStandardMaterial({
      color: palette.core,
      emissive: new THREE.Color(palette.emissive),
      emissiveIntensity: 0.9,
      roughness: 0.25,
      metalness: 0.1,
    });
    const mesh = new THREE.Mesh(geo, mat);

    /* Glow halo (slightly larger, transparent additive) */
    const glowGeo = new THREE.SphereGeometry(radius * 2.2, 16, 16);
    const glowMat = new THREE.MeshBasicMaterial({
      color: palette.glow,
      transparent: true,
      opacity: 0.12,
      side: THREE.BackSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const glowMesh = new THREE.Mesh(glowGeo, glowMat);

    /* Position */
    const pos = randomSphericalPosition(12, 38);
    mesh.position.copy(pos);
    glowMesh.position.copy(pos);

    /* Attach metadata */
    mesh.userData = { starIndex: i, name, palette, radius };

    scene.add(mesh);
    scene.add(glowMesh);
    raycasterTargets.push(mesh);

    stars.push({
      mesh, glowMesh, name, palette, radius,
      basePos: pos.clone(),
      phase: Math.random() * Math.PI * 2,   // animation phase offset
      speed: 0.4 + Math.random() * 0.6,     // pulse speed
    });
  });

  /* ────────────────────────────────────────────────────────
     4. BACKGROUND PARTICLE DUST
  ─────────────────────────────────────────────────────── */
  (function buildDust() {
    const PARTICLE_COUNT = 1800;
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const colors = new Float32Array(PARTICLE_COUNT * 3);

    const dustColors = [
      new THREE.Color(0x7c6dff),
      new THREE.Color(0x00d4ff),
      new THREE.Color(0xffd166),
      new THREE.Color(0xffffff),
    ];

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const pos = randomSphericalPosition(45, 120);
      positions[i * 3] = pos.x;
      positions[i * 3 + 1] = pos.y;
      positions[i * 3 + 2] = pos.z;

      const c = dustColors[Math.floor(Math.random() * dustColors.length)];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.22,
      vertexColors: true,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });

    const dust = new THREE.Points(geo, mat);
    scene.add(dust);
  })();

  /* ────────────────────────────────────────────────────────
     5. RAYCASTING — hover & click
  ─────────────────────────────────────────────────────── */
  const raycaster = new THREE.Raycaster();
  raycaster.params.Points.threshold = 0.5;
  const mouse = new THREE.Vector2();
  let hoveredStar = null;

  const tooltip = document.getElementById('star-tooltip');

  function onMouseMove(e) {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const hits = raycaster.intersectObjects(raycasterTargets);

    if (hits.length > 0) {
      const star = hits[0].object;
      if (hoveredStar !== star) {
        // Un-highlight previous
        if (hoveredStar) setStarHighlight(hoveredStar, false);
        hoveredStar = star;
        setStarHighlight(star, true);
      }
      // Tooltip
      tooltip.textContent = star.userData.name;
      tooltip.style.left = e.clientX + 'px';
      tooltip.style.top = e.clientY + 'px';
      tooltip.classList.remove('hidden');
      renderer.domElement.style.cursor = 'pointer';
    } else {
      if (hoveredStar) {
        setStarHighlight(hoveredStar, false);
        hoveredStar = null;
      }
      tooltip.classList.add('hidden');
      renderer.domElement.style.cursor = 'default';
    }
  }

  function setStarHighlight(starMesh, on) {
    const idx = starMesh.userData.starIndex;
    const star = stars[idx];
    if (!star) return;
    star.mesh.material.emissiveIntensity = on ? 2.5 : 0.9;
    star.glowMesh.material.opacity = on ? 0.30 : 0.12;
  }

  renderer.domElement.addEventListener('mousemove', onMouseMove, { passive: true });

  /* ── Click → open card ─────────────────────────────── */
  renderer.domElement.addEventListener('click', (e) => {
    raycaster.setFromCamera(mouse, camera);
    const hits = raycaster.intersectObjects(raycasterTargets);
    if (hits.length > 0) {
      openCard(hits[0].object, e.clientX, e.clientY);
    }
  });

  /* ────────────────────────────────────────────────────────
     6. FLOATING CARD
  ─────────────────────────────────────────────────────── */
  const card = document.getElementById('star-card');
  const cardTitle = document.getElementById('card-title');
  const cardText = document.getElementById('card-text');
  const cardLoader = document.getElementById('card-loader');
  const cardClose = document.getElementById('card-close');
  let cardOpen = false;

  cardClose.addEventListener('click', closeCard);

  function closeCard() {
    card.classList.add('hidden');
    cardOpen = false;
  }

  // Close on ESC
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeCard();
  });

  function openCard(starMesh, clickX, clickY) {
    const { name } = starMesh.userData;

    // Position card near click but within viewport
    const CARD_W = 330;
    const MARGIN = 16;

    let left = clickX + 20;
    let top = clickY - 30;
    if (left + CARD_W > window.innerWidth - MARGIN) left = clickX - CARD_W - 20;
    if (left < MARGIN) left = MARGIN;
    if (top < MARGIN) top = MARGIN;

    card.style.left = left + 'px';
    card.style.top = top + 'px';

    // Reset & show card
    cardTitle.textContent = name;
    cardText.textContent = '';
    cardLoader.classList.remove('hidden');
    card.classList.remove('hidden');

    // Remove and re-add to restart CSS animation
    card.style.animation = 'none';
    card.offsetHeight; // reflow
    card.style.animation = '';

    cardOpen = true;

    // Reposition after content renders (real height)
    requestAnimationFrame(() => {
      const cardH = card.offsetHeight;
      let t = clickY - 30;
      if (t + cardH > window.innerHeight - MARGIN) t = window.innerHeight - cardH - MARGIN;
      if (t < MARGIN) t = MARGIN;
      card.style.top = t + 'px';
    });

    // Stop auto-rotate while card is open
    controls.autoRotate = false;

    // Fetch from API
    fetchDescription(name);
  }

  async function fetchDescription(name) {
    try {
      let text;
      if (typeof window.fetchStarDescription === 'function') {
        text = await window.fetchStarDescription(name);
      } else {
        // Fallback if module hasn't loaded yet
        text = await simulateFetch(name);
      }
      cardLoader.classList.add('hidden');
      cardText.textContent = text;
    } catch (err) {
      cardLoader.classList.add('hidden');
      cardText.textContent = `✦ The cosmos is silent for now. (${err.message})`;
    }
  }

  // Simulated fallback in case ES module hasn't loaded
  function simulateFetch(name) {
    return new Promise(resolve => {
      setTimeout(() => {
        resolve(
          `${name} is a luminous concept in the galaxy of artificial intelligence — ` +
          `a beacon of pattern and purpose amid the vast computational void. ` +
          `Configure your Anthropic API key in api.js to receive full cosmic wisdom about this star.`
        );
      }, 800);
    });
  }

  // Resume auto-rotate when card closes
  const observer = new MutationObserver(() => {
    if (card.classList.contains('hidden')) {
      controls.autoRotate = true;
    }
  });
  observer.observe(card, { attributes: true, attributeFilter: ['class'] });

  /* ────────────────────────────────────────────────────────
     7. ANIMATION LOOP
  ─────────────────────────────────────────────────────── */
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    // Animate each star: pulse scale + subtle float
    stars.forEach((star) => {
      const { mesh, glowMesh, phase, speed } = star;
      const pulse = Math.sin(t * speed + phase);

      // Scale pulse
      const s = 1 + pulse * 0.07;
      mesh.scale.setScalar(s);
      glowMesh.scale.setScalar(s);

      // Gentle drift
      mesh.position.x = star.basePos.x + Math.sin(t * 0.18 + phase) * 0.4;
      mesh.position.y = star.basePos.y + Math.cos(t * 0.22 + phase) * 0.4;
      glowMesh.position.copy(mesh.position);

      // Emissive pulse
      if (hoveredStar !== mesh) {
        mesh.material.emissiveIntensity = 0.8 + pulse * 0.35;
      }
    });

    // Slowly rotate point lights for dynamic shading
    pointLight1.position.x = 25 * Math.cos(t * 0.12);
    pointLight1.position.z = 25 * Math.sin(t * 0.12);
    pointLight2.position.x = -25 * Math.cos(t * 0.09);
    pointLight2.position.y = -15 * Math.sin(t * 0.07);

    controls.update();
    renderer.render(scene, camera);
  }

  animate();

  /* ────────────────────────────────────────────────────────
     8. RESIZE HANDLER
  ─────────────────────────────────────────────────────── */
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  });

  /* ────────────────────────────────────────────────────────
     9. TOUCH SUPPORT (mobile tap)
  ─────────────────────────────────────────────────────── */
  renderer.domElement.addEventListener('touchstart', (e) => {
    const touch = e.touches[0];
    mouse.x = (touch.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(touch.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);
    const hits = raycaster.intersectObjects(raycasterTargets);
    if (hits.length > 0) {
      e.preventDefault();
      openCard(hits[0].object, touch.clientX, touch.clientY);
    }
  }, { passive: false });
}
