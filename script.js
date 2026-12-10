// Career Studio — interactive 3D sculpture and motion
(() => {
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  const menuToggle = document.getElementById('menuToggle');
  const nav = document.getElementById('nav');
  menuToggle?.addEventListener('click', () => nav.classList.toggle('open'));
  nav?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));

  // Reveal content as it enters the viewport.
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  // Real-time pointer-responsive Three.js object. Fallback styling remains if CDN is unavailable.
  const canvas = document.getElementById('scene');
  const host = document.getElementById('heroArt');
  if (!canvas || !host || !window.THREE) return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0, 8);

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  scene.add(new THREE.AmbientLight(0xffffff, 1.2));
  const key = new THREE.DirectionalLight(0xffefd9, 3.2);
  key.position.set(4, 5, 6); scene.add(key);
  const fill = new THREE.PointLight(0x9cac8c, 2.5, 20);
  fill.position.set(-4, -1, 4); scene.add(fill);
  const rim = new THREE.PointLight(0xc77c60, 2.0, 20);
  rim.position.set(2, -3, -3); scene.add(rim);

  const sculpture = new THREE.Group();
  scene.add(sculpture);

  const matSage = new THREE.MeshPhysicalMaterial({ color: 0x82947a, roughness: 0.27, metalness: 0.16, clearcoat: 0.8, clearcoatRoughness: 0.2 });
  const matCream = new THREE.MeshPhysicalMaterial({ color: 0xe8d9bb, roughness: 0.22, metalness: 0.32, clearcoat: 1 });
  const matTerra = new THREE.MeshPhysicalMaterial({ color: 0xb96f56, roughness: 0.3, metalness: 0.18, clearcoat: 0.7 });
  const matGold = new THREE.MeshStandardMaterial({ color: 0xc6a66e, metalness: 0.82, roughness: 0.2 });

  // Interlocking sculptural forms: torus knot, pearl-like sphere and a champagne ring.
  const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(1.0, 0.29, 180, 28, 2, 5), matSage);
  knot.scale.set(1.08, 1.08, 0.8); sculpture.add(knot);

  const inner = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.055, 18, 160), matGold);
  inner.rotation.set(1.0, 0.45, 0.3); sculpture.add(inner);

  const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.48, 48, 48), matCream);
  pearl.position.set(1.35, 0.72, 0.45); sculpture.add(pearl);

  const terracotta = new THREE.Mesh(new THREE.SphereGeometry(0.24, 40, 40), matTerra);
  terracotta.position.set(-1.25, -0.9, 0.65); sculpture.add(terracotta);

  const bead = new THREE.Mesh(new THREE.SphereGeometry(0.105, 24, 24), matGold);
  bead.position.set(-1.45, 1.1, 0.2); sculpture.add(bead);

  // Fine orbit line gives the object a crafted, kinetic silhouette.
  const orbitCurve = new THREE.EllipseCurve(0, 0, 2.05, 0.72, 0, Math.PI * 2, false, 0.35);
  const orbitPoints = orbitCurve.getPoints(180).map(p => new THREE.Vector3(p.x, p.y, -0.45));
  const orbitGeo = new THREE.BufferGeometry().setFromPoints(orbitPoints);
  const orbitLine = new THREE.LineLoop(orbitGeo, new THREE.LineBasicMaterial({ color: 0xb99b69, transparent: true, opacity: 0.72 }));
  orbitLine.rotation.set(0.7, 0.25, -0.35); sculpture.add(orbitLine);

  const particles = new THREE.Group();
  const particleMat = new THREE.MeshBasicMaterial({ color: 0xb7a17c });
  for (let i = 0; i < 22; i++) {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.018 + Math.random() * 0.018, 8, 8), particleMat);
    const a = Math.random() * Math.PI * 2;
    const r = 1.9 + Math.random() * 0.75;
    dot.position.set(Math.cos(a) * r, Math.sin(a) * r * 0.58, (Math.random() - 0.5) * 1.2);
    particles.add(dot);
  }
  sculpture.add(particles);

  let targetX = 0, targetY = 0, pointerX = 0, pointerY = 0;
  host.addEventListener('pointermove', e => {
    const rect = host.getBoundingClientRect();
    pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
  });
  host.addEventListener('pointerleave', () => { pointerX = 0; pointerY = 0; });

  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = w < 620 ? 9.1 : 8;
    camera.updateProjectionMatrix();
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host); resize();

  let raf;
  const clock = new THREE.Clock();
  const animate = () => {
    raf = requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    targetX += (pointerY * 0.22 - targetX) * 0.035;
    targetY += (pointerX * 0.32 - targetY) * 0.035;
    sculpture.rotation.x = targetX + Math.sin(t * 0.28) * 0.07;
    sculpture.rotation.y = t * 0.19 + targetY;
    sculpture.rotation.z = Math.sin(t * 0.22) * 0.08;
    knot.rotation.x = Math.sin(t * 0.32) * 0.13;
    pearl.position.y = 0.72 + Math.sin(t * 0.9) * 0.08;
    terracotta.position.y = -0.9 + Math.cos(t * 0.8) * 0.06;
    inner.rotation.y = -t * 0.12;
    particles.rotation.z = -t * 0.08;
    renderer.render(scene, camera);
  };
  animate();

  window.addEventListener('pagehide', () => {
    cancelAnimationFrame(raf);
    resizeObserver.disconnect();
    renderer.dispose();
  }, { once: true });
})();