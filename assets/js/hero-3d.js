/* ============================================================================
   TORO FITNESS — LAZY-LOADED THREE.JS 3D HERO
   Olympic Barbell + Cast-Iron Plates + Floating Dumbbell + Ember Particles
   Budget-Android aware · Reacts to mouse & touch · Static image fallback
   Respects prefers-reduced-motion & Save-Data
   ============================================================================ */

(function () {
  const hero = document.getElementById("hero");
  const canvas = document.getElementById("hero-canvas");
  if (!hero || !canvas) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const saveData = Boolean(conn && conn.saveData);
  const lowMemory = typeof navigator.deviceMemory === "number" && navigator.deviceMemory <= 2;

  function canUseWebGL() {
    try {
      const probe = document.createElement("canvas");
      return Boolean(
        window.WebGLRenderingContext &&
          (probe.getContext("webgl2") || probe.getContext("webgl"))
      );
    } catch {
      return false;
    }
  }

  if (reducedMotion || saveData || lowMemory || !canUseWebGL()) {
    return; // Gracefully retain high-impact hero-fallback.jpg
  }

  async function bootThreeHero() {
    let THREE;
    try {
      THREE = await import("https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js");
    } catch {
      return; // Fallback image remains visible
    }

    const isMobile = window.innerWidth < 768;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: !isMobile,
        powerPreference: isMobile ? "low-power" : "high-performance"
      });
    } catch {
      return;
    }

    const maxDpr = isMobile ? 1.15 : 1.5;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    renderer.setSize(hero.clientWidth, hero.clientHeight, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      isMobile ? 48 : 38,
      hero.clientWidth / Math.max(hero.clientHeight, 1),
      0.1,
      60
    );
    camera.position.set(0, 0.35, isMobile ? 9.6 : 7.8);

    // Cinematic studio lighting: brushed silver key, blood-red rim, cool fill
    const ambient = new THREE.AmbientLight(0xd8dde4, 0.42);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xf2f4f7, 2.3);
    keyLight.position.set(-5, 6, 5);
    scene.add(keyLight);

    const rimRed = new THREE.PointLight(0xd61422, 18, 20, 1.5);
    rimRed.position.set(4.8, 1.4, 2.2);
    scene.add(rimRed);

    const rimRedBack = new THREE.PointLight(0x9e0b16, 12, 18, 1.6);
    rimRedBack.position.set(-4.2, -1.6, -2.5);
    scene.add(rimRedBack);

    const fillSilver = new THREE.DirectionalLight(0x9ba6b8, 0.9);
    fillSilver.position.set(2, -4, 4);
    scene.add(fillSilver);

    // Materials
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xcbd0d8,
      metalness: 0.92,
      roughness: 0.24
    });

    const ironMat = new THREE.MeshStandardMaterial({
      color: 0x1a1a1f,
      metalness: 0.58,
      roughness: 0.55
    });

    const crimsonMat = new THREE.MeshStandardMaterial({
      color: 0xb80e1b,
      metalness: 0.42,
      roughness: 0.38,
      emissive: 0x260205,
      emissiveIntensity: 0.7
    });

    const rubberMat = new THREE.MeshStandardMaterial({
      color: 0x101014,
      metalness: 0.18,
      roughness: 0.82
    });

    // Helper: create a sculpted Olympic plate with recessed face & colored ring
    function createPlate(radius, thickness, accentRing) {
      const group = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(radius, radius, thickness, isMobile ? 28 : 42),
        ironMat
      );
      body.rotation.z = Math.PI / 2;
      group.add(body);

      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(radius * 0.92, 0.025, 10, isMobile ? 28 : 42),
        accentRing ? crimsonMat : chromeMat
      );
      rim.rotation.y = Math.PI / 2;
      rim.position.x = thickness * 0.48;
      group.add(rim);

      const rimBack = rim.clone();
      rimBack.position.x = -thickness * 0.48;
      group.add(rimBack);

      const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 0.26, radius * 0.26, thickness + 0.02, 20),
        chromeMat
      );
      hub.rotation.z = Math.PI / 2;
      group.add(hub);

      return group;
    }

    // Build Olympic Barbell Rig
    const rig = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 6.2, 24), chromeMat);
    shaft.rotation.z = Math.PI / 2;
    rig.add(shaft);

    // Knurling bands
    [-0.95, 0.95].forEach((xPos) => {
      const knurl = new THREE.Mesh(
        new THREE.CylinderGeometry(0.072, 0.072, 1.0, 20),
        new THREE.MeshStandardMaterial({ color: 0x8e95a0, metalness: 0.85, roughness: 0.48 })
      );
      knurl.rotation.z = Math.PI / 2;
      knurl.position.x = xPos;
      rig.add(knurl);
    });

    // Sleeves & plates symmetrically on both sides
    [-1, 1].forEach((side) => {
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 1.45, 22), chromeMat);
      sleeve.rotation.z = Math.PI / 2;
      sleeve.position.x = side * 2.55;
      rig.add(sleeve);

      const collarInner = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.12, 22), chromeMat);
      collarInner.rotation.z = Math.PI / 2;
      collarInner.position.x = side * 1.88;
      rig.add(collarInner);

      const p1 = createPlate(1.06, 0.19, true);
      p1.position.x = side * 2.1;
      rig.add(p1);

      const p2 = createPlate(0.92, 0.16, false);
      p2.position.x = side * 2.34;
      rig.add(p2);

      const p3 = createPlate(0.72, 0.13, true);
      p3.position.x = side * 2.56;
      rig.add(p3);

      const lockCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.175, 0.16, 18), crimsonMat);
      lockCollar.rotation.z = Math.PI / 2;
      lockCollar.position.x = side * 2.75;
      rig.add(lockCollar);
    });

    // Offset barbell right on desktop so left headline breathes cleanly
    rig.position.set(isMobile ? 0 : 1.55, isMobile ? 0.85 : 0.25, 0);
    rig.rotation.set(0.24, -0.48, -0.18);
    scene.add(rig);

    // Floating metallic hex dumbbell accent
    const dumbbell = new THREE.Group();
    const dbBar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.05, 16), chromeMat);
    dbBar.rotation.z = Math.PI / 2;
    dumbbell.add(dbBar);
    [-0.58, 0.58].forEach((x) => {
      const hex = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.3, 6), rubberMat);
      hex.rotation.z = Math.PI / 2;
      hex.position.x = x;
      dumbbell.add(hex);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.015, 8, 6), crimsonMat);
      ring.rotation.y = Math.PI / 2;
      ring.position.x = x + (x > 0 ? 0.155 : -0.155);
      dumbbell.add(ring);
    });
    dumbbell.position.set(isMobile ? -1.4 : 3.25, isMobile ? -0.55 : -1.55, -1.6);
    dumbbell.rotation.set(0.4, 0.7, 0.35);
    scene.add(dumbbell);

    // Floating chalk & crimson ember particle field
    const particleCount = isMobile ? 90 : 250;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const silverCol = new THREE.Color(0xcdd2da);
    const redCol = new THREE.Color(0xdc1e2e);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 8;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 9;
      const c = Math.random() > 0.38 ? silverCol : redCol;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    pGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const pMat = new THREE.PointsMaterial({
      size: isMobile ? 0.055 : 0.045,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      depthWrite: false
    });

    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // Pointer / touch reactivity
    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };

    function updateTarget(clientX, clientY) {
      target.x = (clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      target.y = (clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    }

    window.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType === "mouse") updateTarget(e.clientX, e.clientY);
      },
      { passive: true }
    );

    hero.addEventListener(
      "touchmove",
      (e) => {
        if (e.touches && e.touches[0]) {
          updateTarget(e.touches[0].clientX, e.touches[0].clientY);
        }
      },
      { passive: true }
    );

    // Resize handler
    function onResize() {
      const w = hero.clientWidth;
      const h = Math.max(hero.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    }
    window.addEventListener("resize", onResize, { passive: true });

    // Visibility & offscreen pausing to preserve battery on budget Android
    let isVisible = true;
    let isTabActive = !document.hidden;
    let rafId = null;

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible && isTabActive && !rafId) loop();
      },
      { threshold: 0.02 }
    );
    io.observe(hero);

    document.addEventListener("visibilitychange", () => {
      isTabActive = !document.hidden;
      if (isVisible && isTabActive && !rafId) loop();
    });

    const clock = new THREE.Clock();
    let revealed = false;

    function loop() {
      if (!isVisible || !isTabActive) {
        rafId = null;
        return;
      }
      rafId = requestAnimationFrame(loop);

      const t = clock.getElapsedTime();
      current.x += (target.x - current.x) * 0.045;
      current.y += (target.y - current.y) * 0.045;

      // Barbell steady cinematic hover + pointer response
      rig.rotation.y = -0.48 + Math.sin(t * 0.35) * 0.14 + current.x * 0.32;
      rig.rotation.x = 0.24 + Math.cos(t * 0.28) * 0.06 + current.y * 0.2;
      rig.rotation.z = -0.18 + Math.sin(t * 0.22) * 0.05;
      rig.position.y = (isMobile ? 0.85 : 0.25) + Math.sin(t * 0.7) * 0.11;

      // Counter-floating dumbbell
      dumbbell.rotation.y = 0.7 + t * 0.22;
      dumbbell.rotation.x = 0.4 + Math.sin(t * 0.45) * 0.25;
      dumbbell.position.y = (isMobile ? -0.55 : -1.55) + Math.cos(t * 0.85) * 0.14;

      // Gentle ember drift
      particles.rotation.y = t * 0.025 + current.x * 0.08;
      particles.rotation.x = current.y * 0.05;

      // Red rim pulse
      rimRed.intensity = 17 + Math.sin(t * 1.4) * 3.2;

      renderer.render(scene, camera);

      if (!revealed) {
        revealed = true;
        hero.classList.add("has-3d");
      }
    }

    loop();
  }

  // Lazy-load 3D after initial paint
  if ("requestIdleCallback" in window) {
    requestIdleCallback(() => bootThreeHero(), { timeout: 1400 });
  } else {
    setTimeout(bootThreeHero, 450);
  }
})();
