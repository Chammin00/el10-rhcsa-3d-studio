/**
 * RHEL 10 3D Quest Studio — Real GLB Model Loader, PBR Studio Environment & Sculpted Geometry Factory
 *
 * Replaces raw primitives with:
 *   1. PMREMGenerator Studio PBR Environment Map (for realistic metallic reflections on GLB models)
 *   2. Cached THREE.GLTFLoader + AnimationMixer manager for real .glb assets:
 *        - RobotExpressive.glb  (playable skeletal character with Idle/Walking/Running/Jump/ThumbsUp)
 *        - PrimaryIonDrive.glb  (animated AAA sci-fi Ion Drive reactor)
 *        - DamagedHelmet.glb    (Khronos AAA PBR cyber-helmet centerpiece)
 *        - Flamingo.glb & Parrot.glb (animated soaring creatures)
 *   3. Sculpted multi-part procedural meshes (LatheGeometry, ExtrudeGeometry, TubeGeometry)
 */

(function () {
  'use strict';

  class StudioModelFactory {
    constructor(renderer, scene) {
      this.renderer = renderer;
      this.scene = scene;
      this.loader = typeof THREE.GLTFLoader !== 'undefined' ? new THREE.GLTFLoader() : null;
      this.cache = new Map();
      this.mixers = [];
      this.setupStudioEnvironment();
    }

    /**
     * Generates a rich photographic PBR IBL environment map via PMREMGenerator
     * so metallic GLB assets (DamagedHelmet, PrimaryIonDrive, RobotExpressive) gleam naturally.
     */
    setupStudioEnvironment() {
      try {
        const pmrem = new THREE.PMREMGenerator(this.renderer);
        pmrem.compileEquirectangularShader();

        const envScene = new THREE.Scene();
        envScene.background = new THREE.Color(0x0b1020);

        const addPanel = (color, pos, scale, rot = [0, 0, 0]) => {
          const m = new THREE.Mesh(
            new THREE.PlaneGeometry(scale[0], scale[1]),
            new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })
          );
          m.position.set(...pos);
          m.rotation.set(...rot);
          envScene.add(m);
        };

        // Overhead warm softbox + cyan/crimson studio rim bounce panels
        addPanel(0xfff6e5, [0, 12, 0], [16, 16], [Math.PI / 2, 0, 0]);
        addPanel(0x38bdf8, [-14, 5, 0], [14, 8], [0, Math.PI / 2, 0]);
        addPanel(0xf59e0b, [14, 5, 0], [14, 8], [0, -Math.PI / 2, 0]);
        addPanel(0xee0000, [0, 4, -14], [14, 6], [0, 0, 0]);
        addPanel(0x10b981, [0, 4, 14], [14, 6], [0, Math.PI, 0]);

        const envRT = pmrem.fromScene(envScene, 0.04);
        this.scene.environment = envRT.texture;
        pmrem.dispose();
      } catch (err) {
        console.warn('PMREM studio env setup skipped:', err);
      }
    }

    loadGLB(url) {
      if (!this.loader) return Promise.reject(new Error('GLTFLoader unavailable'));
      if (this.cache.has(url)) return this.cache.get(url);

      const promise = new Promise((resolve, reject) => {
        this.loader.load(
          url,
          (gltf) => resolve(gltf),
          undefined,
          (err) => reject(err)
        );
      });
      this.cache.set(url, promise);
      return promise;
    }

    registerMixer(mixer) {
      this.mixers.push(mixer);
      return mixer;
    }

    unregisterMixer(mixer) {
      const idx = this.mixers.indexOf(mixer);
      if (idx >= 0) this.mixers.splice(idx, 1);
    }

    updateMixers(dt) {
      for (let i = 0; i < this.mixers.length; i++) {
        this.mixers[i].update(dt);
      }
    }

    /**
     * Sculpted LatheGeometry Tiered Architectural Pedestal (no plain cylinders)
     */
    createSculptedPedestal(radius = 2.0, height = 0.7, accentColor = 0xd4af37) {
      const pts = [
        new THREE.Vector2(0.01, 0),
        new THREE.Vector2(radius * 1.12, 0),
        new THREE.Vector2(radius * 1.08, height * 0.25),
        new THREE.Vector2(radius * 0.94, height * 0.4),
        new THREE.Vector2(radius * 0.98, height * 0.72),
        new THREE.Vector2(radius * 0.85, height),
        new THREE.Vector2(0.01, height)
      ];
      const geo = new THREE.LatheGeometry(pts, 40);
      const mat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.22, metalness: 0.88 });
      const group = new THREE.Group();
      const body = new THREE.Mesh(geo, mat);
      body.receiveShadow = true;
      body.castShadow = true;
      group.add(body);

      const trim = new THREE.Mesh(
        new THREE.TorusGeometry(radius * 0.96, 0.045, 12, 48),
        new THREE.MeshStandardMaterial({ color: accentColor, emissive: accentColor, emissiveIntensity: 0.7, roughness: 0.2, metalness: 0.95 })
      );
      trim.rotation.x = Math.PI / 2;
      trim.position.y = height * 0.72;
      group.add(trim);
      return group;
    }

    /**
     * 3D Sagging Fiber-Optic Power Conduit Cable (TubeGeometry along a 3D CatmullRomCurve3)
     */
    createCurvedCable(startVec, endVec, colorHex, thickness = 0.055) {
      const mid1 = startVec.clone().lerp(endVec, 0.33);
      mid1.y += 0.06;
      const mid2 = startVec.clone().lerp(endVec, 0.68);
      mid2.y += 0.04;
      const curve = new THREE.CatmullRomCurve3([startVec, mid1, mid2, endVec]);
      const tubeGeo = new THREE.TubeGeometry(curve, 24, thickness, 8, false);
      const tubeMat = new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        emissive: colorHex,
        emissiveIntensity: 0.75,
        roughness: 0.25,
        metalness: 0.8
      });
      return new THREE.Mesh(tubeGeo, tubeMat);
    }

    /**
     * Sculpted Ergonomic Sci-Fi Command Terminal Workstation
     * Uses LatheGeometry column, ExtrudeGeometry beveled console, angled dual-arm monitor hood, and 3D cables.
     */
    createSculptedTerminalDesk(accentColor, isTimeTrial = false) {
      const group = new THREE.Group();
      const chassisMat = new THREE.MeshStandardMaterial({
        color: isTimeTrial ? 0x0a1628 : 0x111827,
        roughness: 0.28,
        metalness: 0.86
      });
      const accentMat = new THREE.MeshStandardMaterial({
        color: accentColor,
        emissive: accentColor,
        emissiveIntensity: isTimeTrial ? 0.75 : 0.45,
        roughness: 0.2,
        metalness: 0.9
      });

      // 1. Sculpted Lathe Base Column
      const colPts = [
        new THREE.Vector2(0.01, 0),
        new THREE.Vector2(0.68, 0),
        new THREE.Vector2(0.55, 0.14),
        new THREE.Vector2(0.28, 0.28),
        new THREE.Vector2(0.24, 0.88),
        new THREE.Vector2(0.42, 1.02),
        new THREE.Vector2(0.01, 1.02)
      ];
      const col = new THREE.Mesh(new THREE.LatheGeometry(colPts, 28), chassisMat);
      col.castShadow = true;
      group.add(col);

      // 2. Beveled ExtrudeGeometry Ergonomic Winged Console Deck
      const deckShape = new THREE.Shape();
      deckShape.moveTo(-0.98, -0.35);
      deckShape.lineTo(0.98, -0.35);
      deckShape.lineTo(0.82, 0.42);
      deckShape.lineTo(-0.82, 0.42);
      deckShape.closePath();

      const deckGeo = new THREE.ExtrudeGeometry(deckShape, {
        depth: 0.09,
        bevelEnabled: true,
        bevelThickness: 0.03,
        bevelSize: 0.03,
        bevelSegments: 3
      });
      const deck = new THREE.Mesh(deckGeo, chassisMat);
      deck.rotation.x = Math.PI / 2 - 0.14;
      deck.position.set(0, 1.08, 0.06);
      deck.castShadow = true;
      group.add(deck);

      // Illuminated Holographic Keyboard Pad
      const kbMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: accentColor, emissiveIntensity: 0.35, roughness: 0.3 });
      const kb = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.03, 0.3), kbMat);
      kb.rotation.x = 0.14;
      kb.position.set(0, 1.11, 0.16);
      group.add(kb);

      // 3. Curved Dual Support Arms (TubeGeometry) rising to the Monitor Hood
      [-0.42, 0.42].forEach((x) => {
        const armCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(x, 1.02, -0.18),
          new THREE.Vector3(x * 1.12, 1.52, -0.34),
          new THREE.Vector3(x * 0.85, 2.08, -0.22)
        ]);
        const arm = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 16, 0.045, 8, false), chassisMat);
        group.add(arm);
      });

      // 4. Beveled Chamfered Monitor Hood Housing
      const hoodShape = new THREE.Shape();
      hoodShape.moveTo(-1.18, -0.76);
      hoodShape.lineTo(1.18, -0.76);
      hoodShape.lineTo(1.26, -0.62);
      hoodShape.lineTo(1.26, 0.62);
      hoodShape.lineTo(1.18, 0.76);
      hoodShape.lineTo(-1.18, 0.76);
      hoodShape.lineTo(-1.26, 0.62);
      hoodShape.lineTo(-1.26, -0.62);
      hoodShape.closePath();

      const hoodGeo = new THREE.ExtrudeGeometry(hoodShape, {
        depth: 0.1,
        bevelEnabled: true,
        bevelThickness: 0.035,
        bevelSize: 0.035,
        bevelSegments: 2
      });
      const bezel = new THREE.Mesh(hoodGeo, accentMat);
      bezel.position.set(0, 2.15, -0.26);
      bezel.rotation.x = -0.07;
      group.add(bezel);

      // Glowing Floor Interaction Halo
      const padMat = new THREE.MeshBasicMaterial({ color: accentColor, transparent: true, opacity: 0.4, side: THREE.DoubleSide });
      const pad = new THREE.Mesh(new THREE.RingGeometry(0.76, 0.96, 32), padMat);
      pad.rotation.x = -Math.PI / 2;
      pad.position.set(0, 0.035, 1.02);
      group.add(pad);

      return { group, bezel, bezelMat: accentMat, padMat };
    }

    /**
     * Sculpted Multi-Branch Botanical Tree (TubeGeometry curved trunk/branches + organic clustered canopy)
     */
    createSculptedTree(accentColor = 0x10b981) {
      const tree = new THREE.Group();
      const barkMat = new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.85, metalness: 0.1 });
      const leafMat = new THREE.MeshStandardMaterial({
        color: 0x059669,
        emissive: accentColor,
        emissiveIntensity: 0.22,
        roughness: 0.55,
        metalness: 0.1
      });

      // Stone Lathe Planter
      tree.add(this.createSculptedPedestal(1.05, 0.45, accentColor));

      // Curved Organic Trunk (TubeGeometry)
      const trunkCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.4, 0),
        new THREE.Vector3(0.18, 1.5, 0.1),
        new THREE.Vector3(-0.1, 2.8, -0.08),
        new THREE.Vector3(0.05, 3.8, 0.05)
      ]);
      tree.add(new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 18, 0.18, 10, false), barkMat));

      // 4 Curved Limbs + Organic Clustered Canopy Spheres
      const branchDirs = [
        [1.1, 4.4, 0.5], [-1.0, 4.6, 0.4], [0.4, 4.7, -1.1], [-0.5, 4.3, -0.8]
      ];
      branchDirs.forEach(([bx, by, bz], idx) => {
        const bCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 2.5 + idx * 0.2, 0),
          new THREE.Vector3(bx * 0.55, by - 0.5, bz * 0.55),
          new THREE.Vector3(bx, by, bz)
        ]);
        tree.add(new THREE.Mesh(new THREE.TubeGeometry(bCurve, 10, 0.075, 8, false), barkMat));

        const cluster = new THREE.Mesh(new THREE.IcosahedronGeometry(0.92, 2), leafMat);
        cluster.position.set(bx, by + 0.25, bz);
        cluster.scale.set(1.25, 0.78, 1.15);
        tree.add(cluster);
      });

      const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(1.15, 2), leafMat);
      crown.position.set(0, 4.9, 0);
      crown.scale.set(1.3, 0.8, 1.2);
      tree.add(crown);

      return tree;
    }

    /**
     * Detailed Multi-Part Enterprise RHEL 10 Server Rack (Beveled Chassis + Recessed Blades + Handles + LEDs)
     */
    createDetailedServerRack(blinkList) {
      const rack = new THREE.Group();
      const frameMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.88 });
      const bladeMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.85 });
      const handleMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.2, metalness: 0.95 });

      // Sculpted base plinth
      rack.add(this.createSculptedPedestal(1.15, 0.3, 0xf59e0b));

      // Outer cabinet frame
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.65, 4.8, 1.15), frameMat);
      body.position.y = 2.7;
      rack.add(body);

      // 8 Individual 2U Server Blades with Pull-Handles & Activity LEDs
      const ledColors = [0x10b981, 0xf59e0b, 0x06b6d4];
      for (let i = 0; i < 8; i++) {
        const y = 0.85 + i * 0.52;
        const blade = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.4, 0.08), bladeMat);
        blade.position.set(0, y, 0.58);
        rack.add(blade);

        // Left & Right Metallic Pull Handles
        [-0.64, 0.64].forEach((hx) => {
          const h = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.28, 8), handleMat);
          h.position.set(hx, y, 0.65);
          rack.add(h);
        });

        // Blinking Drive Activity LEDs
        for (let d = 0; d < 3; d++) {
          const led = new THREE.Mesh(
            new THREE.BoxGeometry(0.14, 0.05, 0.03),
            new THREE.MeshBasicMaterial({ color: ledColors[(i + d) % 3] })
          );
          led.position.set(-0.35 + d * 0.28, y, 0.63);
          rack.add(led);
          if (blinkList) blinkList.push({ mesh: led, kind: 'blink', phase: i * 1.1 + d * 0.9 });
        }
      }
      return rack;
    }

    /**
     * Giant Architectural Between-Column Terminal Monolith (4.6m wide x 3.8m tall)
     * Slots right between two perimeter columns with a beveled ExtrudeGeometry frame,
     * sculpted control console at waist height, and a giant high-DPI monitor wall.
     */
    createGiantBetweenColumnTerminal(accentColor) {
      const group = new THREE.Group();
      const chassisMat = new THREE.MeshStandardMaterial({ color: 0x0b1120, roughness: 0.28, metalness: 0.88 });
      const accentMat = new THREE.MeshStandardMaterial({
        color: accentColor,
        emissive: accentColor,
        emissiveIntensity: 0.6,
        roughness: 0.2,
        metalness: 0.92
      });

      // Outer beveled architectural surround frame
      const frameShape = new THREE.Shape();
      frameShape.moveTo(-2.35, 0);
      frameShape.lineTo(2.35, 0);
      frameShape.lineTo(2.45, 0.35);
      frameShape.lineTo(2.45, 3.65);
      frameShape.lineTo(2.15, 4.05);
      frameShape.lineTo(-2.15, 4.05);
      frameShape.lineTo(-2.45, 3.65);
      frameShape.lineTo(-2.45, 0.35);
      frameShape.closePath();

      const frameGeo = new THREE.ExtrudeGeometry(frameShape, {
        depth: 0.38,
        bevelEnabled: true,
        bevelThickness: 0.06,
        bevelSize: 0.06,
        bevelSegments: 2
      });
      const frame = new THREE.Mesh(frameGeo, chassisMat);
      frame.position.z = -0.38;
      group.add(frame);

      // Glowing accent trim arch along top & sides
      const topBar = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.14, 0.16), accentMat);
      topBar.position.set(0, 3.92, 0.06);
      group.add(topBar);

      [-2.32, 2.32].forEach((x) => {
        const sideStrip = new THREE.Mesh(new THREE.BoxGeometry(0.1, 3.3, 0.14), accentMat);
        sideStrip.position.set(x, 2.1, 0.06);
        group.add(sideStrip);
      });

      // Sculpted Waist-Height Operator Console protruding forward
      const consoleShape = new THREE.Shape();
      consoleShape.moveTo(-1.35, -0.35);
      consoleShape.lineTo(1.35, -0.35);
      consoleShape.lineTo(1.15, 0.38);
      consoleShape.lineTo(-1.15, 0.38);
      consoleShape.closePath();
      const consoleDeck = new THREE.Mesh(
        new THREE.ExtrudeGeometry(consoleShape, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 }),
        chassisMat
      );
      consoleDeck.rotation.x = Math.PI / 2 - 0.18;
      consoleDeck.position.set(0, 1.05, 0.58);
      group.add(consoleDeck);

      // Curved support legs under console
      [-0.85, 0.85].forEach((x) => {
        const legCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(x, 0, 0.35),
          new THREE.Vector3(x, 0.55, 0.65),
          new THREE.Vector3(x, 1.0, 0.52)
        ]);
        group.add(new THREE.Mesh(new THREE.TubeGeometry(legCurve, 12, 0.06, 8, false), chassisMat));
      });

      // Glowing Floor Interaction Pad
      const padMat = new THREE.MeshBasicMaterial({ color: accentColor, transparent: true, opacity: 0.36, side: THREE.DoubleSide });
      const pad = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.25, 32), padMat);
      pad.rotation.x = -Math.PI / 2;
      pad.position.set(0, 0.04, 1.55);
      group.add(pad);

      return { group, accentMat, padMat };
    }

    /**
     * Full 3D_PORTAL_ARCHITECTURE.md Stargate Portal Assembly (Zero Lazy Primitives):
     *   1. Grounded Obsidian Plinth + Sloped Titanium Ramp + Twin Hydraulic Buttresses
     *   2. Machined Titanium Containment Ring + Brass Trim Collars + 9 Radial Chevron Crystal Clamps
     *   3. 2 Counter-Rotating Gyroscopic Stabilizer Rings (outerGyro, innerGyro)
     *   4. Animated GLSL Event Horizon Vortex Shader Disc + Radial Floor Light Spill
     */
    createStargatePortal(accentColor, accentHex) {
      const group = new THREE.Group();
      const obsidianMat = new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.22, metalness: 0.85 });
      const titaniumMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.26, metalness: 0.90 });
      const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, emissive: 0x4d3a08, roughness: 0.24, metalness: 0.94 });
      const glowMat = new THREE.MeshStandardMaterial({ color: accentColor, emissive: accentColor, emissiveIntensity: 0.9, roughness: 0.15, metalness: 0.6 });

      // 1. Grounded Plinth (3.9 x 0.22 x 1.45m) + Brass Rim
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.22, 1.45), obsidianMat);
      plinth.position.y = 0.11;
      plinth.receiveShadow = true;
      group.add(plinth);

      const plinthRim = new THREE.Mesh(new THREE.BoxGeometry(3.96, 0.05, 1.5), brassMat);
      plinthRim.position.y = 0.22;
      group.add(plinthRim);

      // Sloped Titanium Threshold Ramp (2.6 x 0.12 x 1.0m, rotX = 0.14) + Twin Guide Strips
      const ramp = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 1.0), titaniumMat);
      ramp.position.set(0, 0.09, 1.02);
      ramp.rotation.x = 0.14;
      group.add(ramp);

      [-1.12, 1.12].forEach((x) => {
        const strip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 0.96), glowMat);
        strip.position.set(x, 0.16, 1.02);
        strip.rotation.x = 0.14;
        group.add(strip);
      });

      // Twin Angled Hydraulic Buttresses bracing the ring into the plinth
      [-1.62, 1.62].forEach((x) => {
        const buttress = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.35, 0.56), titaniumMat);
        buttress.position.set(x, 0.72, 0);
        buttress.rotation.z = x < 0 ? -0.34 : 0.34;
        group.add(buttress);
      });

      // 2. Machined Containment Ring (outerR = 1.76, tube = 0.19)
      const ringCenterY = 2.02;
      const outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.76, 0.19, 16, 48), titaniumMat);
      outerRing.position.y = ringCenterY;
      group.add(outerRing);

      // Front & Back Beveled Brass Trim Collars
      [-0.17, 0.17].forEach((zOff) => {
        const collar = new THREE.Mesh(new THREE.TorusGeometry(1.64, 0.045, 10, 48), brassMat);
        collar.position.set(0, ringCenterY, zOff);
        group.add(collar);
      });

      // 9 Radial Chevron Lock Clamps with Inward-Pointing Crystal Lenses
      const chevrons = [];
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2 + Math.PI / 2;
        const chev = new THREE.Group();
        chev.position.set(Math.cos(a) * 1.78, ringCenterY + Math.sin(a) * 1.78, 0);
        chev.rotation.z = a + Math.PI / 2;

        const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 0.44), brassMat);
        const lens = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), glowMat);
        lens.position.y = 0.16;
        chev.add(clamp, lens);
        group.add(chev);
        chevrons.push(lens);
      }

      // 2 Counter-Rotating Gyroscopic Stabilizer Rings
      const outerGyro = new THREE.Mesh(new THREE.TorusGeometry(1.56, 0.032, 8, 48), glowMat);
      outerGyro.position.y = ringCenterY;
      const innerGyro = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.025, 8, 48), brassMat);
      innerGyro.position.y = ringCenterY;
      group.add(outerGyro, innerGyro);

      // 3. Animated GLSL Event Horizon Vortex Shader Disc (apertureR = 1.44)
      const col = new THREE.Color(accentColor);
      const shaderMat = new THREE.ShaderMaterial({
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uColor: { value: col }
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform vec3 uColor;
          varying vec2 vUv;
          void main() {
            vec2 p = (vUv - 0.5) * 2.0;
            float r = length(p);
            if (r > 1.0) discard;
            float a = atan(p.y, p.x);
            float swirl = sin(r * 14.0 - uTime * 3.8 + a * 3.0) * 0.5 + 0.5;
            float ripple = cos(r * 22.0 + uTime * 2.4 - a * 5.0) * 0.5 + 0.5;
            float core = exp(-r * 2.4);
            float rim = smoothstep(0.62, 0.98, r);
            vec3 col = mix(uColor * (0.45 + 0.65 * swirl), vec3(1.0), core * 0.72 + rim * 0.35);
            col += uColor * ripple * 0.25;
            float alpha = (1.0 - smoothstep(0.92, 1.0, r)) * (0.68 + 0.32 * swirl);
            gl_FragColor = vec4(col, alpha);
          }
        `
      });
      const vortex = new THREE.Mesh(new THREE.CircleGeometry(1.44, 48), shaderMat);
      vortex.position.y = ringCenterY;
      group.add(vortex);

      // 4. Radial Canvas Gradient Floor Light Spill at y = 0.018 (clean zero-edge circular falloff)
      const spillC = document.createElement('canvas');
      spillC.width = 256; spillC.height = 256;
      const sctx = spillC.getContext('2d');
      const grad = sctx.createRadialGradient(128, 128, 4, 128, 128, 118);
      grad.addColorStop(0, accentHex || '#38bdf8');
      grad.addColorStop(0.45, 'rgba(56, 189, 248, 0.14)');
      grad.addColorStop(0.78, 'rgba(0, 0, 0, 0)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      sctx.fillStyle = grad;
      sctx.fillRect(0, 0, 256, 256);
      const spill = new THREE.Mesh(
        new THREE.PlaneGeometry(5.0, 5.0),
        new THREE.MeshBasicMaterial({
          map: new THREE.CanvasTexture(spillC),
          transparent: true,
          opacity: 0.48,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      spill.rotation.x = -Math.PI / 2;
      spill.position.set(0, 0.018, 0.85);
      group.add(spill);

      return { group, glowMat, shaderMat, outerGyro, innerGyro, spill };
    }
  }

  window.StudioModelFactory = StudioModelFactory;
})();
