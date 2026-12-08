/**
 * RHEL 10 RHCSA (EX200) 3D Quest Studio — Portal-Driven 4-Hallway Museum & Trial Chamber
 *
 * - Central Rotunda + 4 Walled Skill Hallways (Beginner, Adept, Expert, Exam Arena)
 * - Every Quest is a glowing 3D Walk-Through Portal along its hallway
 * - Walking into (or clicking) a Portal warps your character into an isolated 3D Trial Chamber
 * - Clearing a Quest spawns a spinning 3D Mastery Crystal, turns the Hallway Portal Gold,
 *   and unlocks visible 3D Mastery Auras/Crowns on your playable character!
 */

(function () {
  'use strict';

  class Rhel10StudioScene {
    constructor(containerEl, callbacks) {
      this.container = containerEl;
      this.onSelect = callbacks?.onSelect || (() => {});
      this.onNearChange = callbacks?.onNearChange || (() => {});
      this.onToast = callbacks?.onToast || (() => {});
      this.onRoomChange = callbacks?.onRoomChange || (() => {});

      this.wings = window.RHEL10_WINGS || [];
      this.quests = window.RHEL10_QUESTS || [];

      this.paused = false;
      this.audioEnabled = false;
      this.audioCtx = null;
      this.lastStepAt = 0;

      // Chamber & Separate Arcade Wing state (isolated O(1) 3D rooms)
      this.inChamber = false;
      this.inArcade = false;
      this.savedReturnPos = new THREE.Vector3(0, 0, 5.5);
      this.savedReturnYaw = 0;
      this.portalCooldownUntil = 0;

      this.roomKeys = ['rotunda', 'beginner', 'adept', 'expert', 'exam-sim', 'drone'];
      this.currentRoomKey = 'rotunda';
      this.cameraPresets = {
        rotunda:    { pos: new THREE.Vector3(0, 5.2, 10.5),  target: new THREE.Vector3(0, 2.2, 0),    fov: 52 },
        beginner:   { pos: new THREE.Vector3(0, 2.4, -11),   target: new THREE.Vector3(0, 2.2, -32),  fov: 54 },
        adept:      { pos: new THREE.Vector3(11, 2.4, 0),    target: new THREE.Vector3(32, 2.2, 0),   fov: 54 },
        expert:     { pos: new THREE.Vector3(0, 2.4, 11),    target: new THREE.Vector3(0, 2.2, 32),   fov: 54 },
        'exam-sim': { pos: new THREE.Vector3(-11, 2.4, 0),   target: new THREE.Vector3(-32, 2.2, 0),  fov: 54 },
        arcade:     { pos: new THREE.Vector3(0, 2.6, -231),  target: new THREE.Vector3(0, 1.8, -242), fov: 56 },
        drone:      { pos: new THREE.Vector3(0, 38, 44),     target: new THREE.Vector3(0, 1.5, 0),    fov: 55 }
      };

      this.hallwayLayout = {
        beginner:   { rotY: 0,            carpetColor: 0x062016, trimColor: 0x10b981 },
        adept:      { rotY: -Math.PI / 2, carpetColor: 0x241a08, trimColor: 0xf59e0b },
        expert:     { rotY: Math.PI,      carpetColor: 0x240b0e, trimColor: 0xee0000 },
        'exam-sim': { rotY: Math.PI / 2,  carpetColor: 0x081c28, trimColor: 0x06b6d4 }
      };

      this.viewMode = 'third';
      this.autoPan = false;
      this.tourActive = false;
      this.tourIdx = 0;
      this.tourTimer = null;

      this.player = {
        pos: new THREE.Vector3(0, 0, 5.5),
        vel: new THREE.Vector3(0, 0, 0),
        yaw: 0,
        facingYaw: 0,
        pitch: -0.1,
        onGround: true,
        jumpSquash: 1,
        stridePhase: 0,
        bankAngle: 0
      };

      this.camLerp = {
        active: false,
        pos: this.cameraPresets.rotunda.pos.clone(),
        target: this.cameraPresets.rotunda.target.clone(),
        currentLook: this.cameraPresets.rotunda.target.clone(),
        fov: 52
      };

      this.keys = {};
      this.drag = { active: false, x: 0, y: 0, moved: false };
      this.raycaster = new THREE.Raycaster();
      this.mouse = new THREE.Vector2();

      this.interactiveTargets = [];
      this.chamberTargets = [];
      this.chamberTerminalRecords = [];
      this.portalRecords = [];
      this.activeRoom = null;
      this.animatedMeshes = [];
      this.dustRings = [];
      this.hoveredTarget = null;
      this.nearTarget = null;
      this.telemetryBoard = null;
      this.chamber = null;
      this.particles = null;
      this.avatar = null;
      this.xboxController = null;
      this.webxrEngine = null;
      this.clock = new THREE.Clock();

      this.init();
      this.setupGamepadAndWebXR();
      this.setupTouchControls();
      this.setupPersistentAudioUnlock();
      this.bindEvents();
      this.animate();
    }

    setupPersistentAudioUnlock() {
      // Persistent gesture retry (never { once: true }) per ROM Studio Audio Resilience rule
      const retryUnlock = () => {
        if (!this.audioEnabled) return;
        if (!this.audioCtx) this.initAudio();
        if (this.audioCtx && this.audioCtx.state === 'suspended') {
          this.audioCtx.resume().catch(() => {});
        }
      };
      window.addEventListener('pointerdown', retryUnlock, { passive: true });
      window.addEventListener('keydown', retryUnlock, { passive: true });
      window.addEventListener('touchstart', retryUnlock, { passive: true });
    }

    setupTouchControls() {
      const isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0 || window.location.search.includes('touch=1');
      const wrap = document.getElementById('touch-controls');
      const zone = document.getElementById('touch-stick-zone');
      const knob = document.getElementById('touch-stick-knob');
      if (!isTouch || !wrap || !zone || !knob) return;

      wrap.classList.remove('hidden');
      let activeId = null;

      const updateStick = (clientX, clientY) => {
        const rect = zone.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const maxR = rect.width * 0.36;
        let dx = clientX - cx;
        let dy = clientY - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > maxR) { dx = (dx / dist) * maxR; dy = (dy / dist) * maxR; }
        knob.style.transform = `translate(${dx}px, ${dy}px)`;

        const nx = dx / maxR;
        const ny = dy / maxR;
        this.keys.KeyA = nx < -0.25;
        this.keys.KeyD = nx > 0.25;
        this.keys.KeyW = ny < -0.25;
        this.keys.KeyS = ny > 0.25;
        this.keys.ShiftLeft = dist > maxR * 0.85;
      };

      zone.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        activeId = e.pointerId;
        zone.setPointerCapture(activeId);
        updateStick(e.clientX, e.clientY);
      });
      zone.addEventListener('pointermove', (e) => {
        if (e.pointerId !== activeId) return;
        e.stopPropagation();
        updateStick(e.clientX, e.clientY);
      });
      const resetStick = (e) => {
        if (e.pointerId !== activeId) return;
        e.stopPropagation();
        activeId = null;
        knob.style.transform = 'translate(0px, 0px)';
        this.keys.KeyW = this.keys.KeyS = this.keys.KeyA = this.keys.KeyD = this.keys.ShiftLeft = false;
      };
      zone.addEventListener('pointerup', resetStick);
      zone.addEventListener('pointercancel', resetStick);

      document.getElementById('touch-btn-jump')?.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        this.triggerJump();
      });
      document.getElementById('touch-btn-use')?.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        if (this.nearTarget) { this.playSelectChime(); this.onSelect(this.nearTarget); }
      });
    }

    init() {
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;

      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0x050811);
      this.scene.fog = new THREE.FogExp2(0x050811, 0.009);

      this.camera = new THREE.PerspectiveCamera(62, w / h, 0.1, 260);
      this.camera.position.set(0, 3.2, 11.2);
      this.camera.lookAt(0, 1.8, 5.5);

      this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
      this.renderer.setSize(w, h);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.24;
      this.container.appendChild(this.renderer.domElement);

      this.models = window.StudioModelFactory ? new window.StudioModelFactory(this.renderer, this.scene) : null;
      this.palaceGroup = new THREE.Group();
      this.scene.add(this.palaceGroup);
      this.biomeMixers = [];
      this.flyingCreatures = [];

      this.buildLighting();
      this.buildFloorAndRotunda();
      this.buildAllHallways();
      if (window.rhcsaArcadeWing) window.rhcsaArcadeWing.mountRotundaPortal(this);
      this.buildTrialChamber();
      if (this.chamber?.group) this.chamber.group.visible = false; // O(1) zone isolation
      this.buildAvatar();
      this.buildAmbientParticles();
    }

    buildLighting() {
      const key = new THREE.DirectionalLight(0xf8fafc, 1.4);
      key.position.set(18, 38, 18);
      key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024);
      this.scene.add(key);

      this.scene.add(new THREE.HemisphereLight(0xdfba73, 0x090a0f, 0.82));

      const rotundaGlow = new THREE.PointLight(0xd4af37, 2.4, 34);
      rotundaGlow.position.set(0, 7.5, 0);
      this.scene.add(rotundaGlow);
    }

    createFloorTexture() {
      // Exact 3D ROM Studio Obsidian Marble Tile Floor
      const c = document.createElement('canvas');
      c.width = 512; c.height = 512;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#0a0712';
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = 'rgba(227, 184, 87, 0.16)';
      ctx.lineWidth = 2;
      for (let i = 0; i <= 512; i += 64) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(22, 22);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    _getRotundaMarbleTexture() {
      const c = document.createElement('canvas');
      c.width = 1024; c.height = 1024;
      const ctx = c.getContext('2d');
      const cx = 512, cy = 512;

      const rad = ctx.createRadialGradient(cx, cy, 40, cx, cy, 520);
      rad.addColorStop(0, '#141d32');
      rad.addColorStop(0.55, '#0c1222');
      rad.addColorStop(1, '#060912');
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, 1024, 1024);

      ctx.strokeStyle = 'rgba(227, 184, 87, 0.15)';
      for (let i = 0; i < 36; i++) {
        ctx.lineWidth = 1 + (i % 3);
        ctx.beginPath();
        const ang = (i / 36) * Math.PI * 2;
        ctx.moveTo(cx + Math.cos(ang) * 90, cy + Math.sin(ang) * 90);
        ctx.bezierCurveTo(
          cx + Math.cos(ang + 0.3) * 240, cy + Math.sin(ang + 0.3) * 240,
          cx + Math.cos(ang - 0.2) * 380, cy + Math.sin(ang - 0.2) * 380,
          cx + Math.cos(ang + 0.1) * 510, cy + Math.sin(ang + 0.1) * 510
        );
        ctx.stroke();
      }

      ctx.strokeStyle = 'rgba(227, 184, 87, 0.65)';
      [130, 220, 340, 440, 465].forEach((r, idx) => {
        ctx.lineWidth = idx === 3 ? 6 : 2.5;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      });

      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(227, 184, 87, 0.45)' : 'rgba(227, 184, 87, 0.18)';
        ctx.lineWidth = i % 2 === 0 ? 3 : 1.5;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 130, cy + Math.sin(a) * 130);
        ctx.lineTo(cx + Math.cos(a) * 440, cy + Math.sin(a) * 440);
        ctx.stroke();
      }

      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 4;
      return tex;
    }

    _getArtDecoWallTexture() {
      const c = document.createElement('canvas');
      c.width = 512; c.height = 512;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, 512, 512);

      // 3D ROM Studio fluted acoustic ribs (tinted in RHEL 10 slate-navy obsidian)
      for (let x = 0; x < 512; x += 32) {
        const g = ctx.createLinearGradient(x, 0, x + 32, 0);
        g.addColorStop(0, '#090e1a');
        g.addColorStop(0.5, '#1b2844');
        g.addColorStop(1, '#090e1a');
        ctx.fillStyle = g;
        ctx.fillRect(x, 0, 32, 512);
      }

      // Gold Art Deco geometric double pinstripe frame
      ctx.strokeStyle = 'rgba(227, 184, 87, 0.42)';
      ctx.lineWidth = 3;
      ctx.strokeRect(18, 28, 476, 456);
      ctx.lineWidth = 1.5;
      ctx.strokeRect(28, 38, 456, 436);

      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(6, 1);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    _getWalnutWoodTexture() {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 256;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#1e100a';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 40; i++) {
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(54, 28, 16, 0.45)' : 'rgba(12, 6, 4, 0.4)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, i * 6.5);
        ctx.bezierCurveTo(85, i * 6.5 + 3, 170, i * 6.5 - 3, 256, i * 6.5);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(227, 184, 87, 0.25)';
      ctx.lineWidth = 3;
      ctx.strokeRect(10, 10, 236, 236);
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(8, 1);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    _getCeilingCofferTexture() {
      const c = document.createElement('canvas');
      c.width = 512; c.height = 512;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#090d18';
      ctx.fillRect(0, 0, 512, 512);
      for (let x = 0; x < 512; x += 128) {
        for (let y = 0; y < 512; y += 128) {
          ctx.fillStyle = '#10182b';
          ctx.fillRect(x + 10, y + 10, 108, 108);
          ctx.strokeStyle = 'rgba(227, 184, 87, 0.35)';
          ctx.lineWidth = 2;
          ctx.strokeRect(x + 10, y + 10, 108, 108);
          ctx.strokeStyle = 'rgba(227, 184, 87, 0.14)';
          ctx.strokeRect(x + 22, y + 22, 84, 84);
        }
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(2, 8);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    _getCarpetTexture(baseHex, accentHex) {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 256;
      const ctx = c.getContext('2d');
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = 'rgba(227, 184, 87, 0.28)';
      ctx.lineWidth = 2;
      for (let y = 0; y <= 256; y += 64) {
        for (let x = 0; x <= 256; x += 64) {
          ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI, false); ctx.stroke();
          ctx.beginPath(); ctx.arc(x + 32, y + 32, 22, 0, Math.PI, false); ctx.stroke();
        }
      }
      ctx.fillStyle = accentHex;
      ctx.globalAlpha = 0.1;
      for (let y = 0; y < 256; y += 8) ctx.fillRect(0, y, 256, 2);
      ctx.globalAlpha = 1;
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(1, 12);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    createWallPanelTexture() {
      return this._getArtDecoWallTexture();
    }

    buildFloorAndRotunda() {
      // 3D ROM Studio Open Grand Rotunda Design — RHEL 10 Obsidian & Brass Color Scheme
      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(140, 140),
        new THREE.MeshStandardMaterial({ map: this.createFloorTexture(), roughness: 0.22, metalness: 0.72 })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = -0.02;
      floor.receiveShadow = true;
      this.palaceGroup.add(floor);

      // High-Gloss Obsidian Marble Rotunda Floor (Exact 3D ROM Studio Sunburst & Gold Veining!)
      const rotundaFloor = new THREE.Mesh(
        new THREE.CylinderGeometry(10.5, 10.5, 0.2, 48),
        new THREE.MeshStandardMaterial({ map: this._getRotundaMarbleTexture(), roughness: 0.16, metalness: 0.72 })
      );
      rotundaFloor.position.y = -0.08;
      rotundaFloor.receiveShadow = true;
      this.palaceGroup.add(rotundaFloor);

      // Brass Compass Rose Inlay Ring (8.2m - 8.45m)
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(8.2, 8.48, 64),
        new THREE.MeshBasicMaterial({ color: 0xd4af37, side: THREE.DoubleSide })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.03;
      this.palaceGroup.add(ring);

      const innerRing = new THREE.Mesh(
        new THREE.RingGeometry(3.4, 3.52, 48),
        new THREE.MeshBasicMaterial({ color: 0xd4af37, side: THREE.DoubleSide, transparent: true, opacity: 0.65 })
      );
      innerRing.rotation.x = -Math.PI / 2;
      innerRing.position.y = 0.03;
      this.palaceGroup.add(innerRing);

      // 8 Radial Brass Compass Rose Spokes + Warm Rotunda Chandelier Halo (3D ROM Studio Palace Detail)
      const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.25, metalness: 0.9 });
      const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe9a8 });
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4;
        const spoke = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 4.7), new THREE.MeshBasicMaterial({ color: 0xd4af37, transparent: true, opacity: 0.45 }));
        spoke.rotation.x = -Math.PI / 2;
        spoke.rotation.z = -ang;
        spoke.position.set(Math.sin(ang) * 5.85, 0.032, Math.cos(ang) * 5.85);
        this.palaceGroup.add(spoke);
      }

      const chandelierRing = new THREE.Mesh(new THREE.TorusGeometry(6.6, 0.12, 12, 48), brassMat);
      chandelierRing.rotation.x = Math.PI / 2;
      chandelierRing.position.y = 6.9;
      this.palaceGroup.add(chandelierRing);
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2;
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), bulbMat);
        bulb.position.set(Math.cos(ang) * 6.6, 6.76, Math.sin(ang) * 6.6);
        this.palaceGroup.add(bulb);
      }

      // Sleek 3D ROM Studio Wing Portal Archways (Open Sightlines — Zero Blocking Corner Slabs)
      const archMetal = new THREE.MeshStandardMaterial({ color: 0x161e2e, metalness: 0.8, roughness: 0.25 });
      const cardinalArches = [
        { rot: 0,           x: 0,    z: -9.6, col: 0x10b981 }, // Beginner (Emerald)
        { rot: -Math.PI/2,  x: 9.6,  z: 0,    col: 0xf59e0b }, // Adept (Amber)
        { rot: Math.PI,     x: 0,    z: 9.6,  col: 0xee0000 }, // Expert (Crimson)
        { rot: Math.PI/2,   x: -9.6, z: 0,    col: 0x06b6d4 }  // Exam Arena (Cyan)
      ];
      cardinalArches.forEach((p) => {
        const arch = new THREE.Group();
        arch.position.set(p.x, 0, p.z);
        arch.rotation.y = p.rot;

        const leftCol = new THREE.Mesh(new THREE.BoxGeometry(0.75, 5.8, 0.75), archMetal);
        leftCol.position.set(-4.8, 2.9, 0);
        const rightCol = new THREE.Mesh(new THREE.BoxGeometry(0.75, 5.8, 0.75), archMetal);
        rightCol.position.set(4.8, 2.9, 0);
        const lintel = new THREE.Mesh(new THREE.BoxGeometry(10.35, 0.72, 0.85), archMetal);
        lintel.position.set(0, 5.65, 0);
        const neon = new THREE.Mesh(
          new THREE.BoxGeometry(9.2, 0.09, 0.12),
          new THREE.MeshBasicMaterial({ color: p.col })
        );
        neon.position.set(0, 5.2, 0.44);
        arch.add(leftCol, rightCol, lintel, neon);
        this.palaceGroup.add(arch);
      });

      // Central Sculpted Pedestal + Real Animated PrimaryIonDrive.glb Centerpiece
      if (this.models) {
        const ped = this.models.createSculptedPedestal(2.4, 0.85, 0xd4af37);
        this.palaceGroup.add(ped);
        this.models.loadGLB('assets/models/PrimaryIonDrive.glb').then((gltf) => {
          const core = gltf.scene.clone(true);
          core.scale.setScalar(1.35);
          core.position.set(0, 2.75, 0);
          core.traverse((n) => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } });
          this.palaceGroup.add(core);
          if (gltf.animations?.length) {
            const mixer = this.models.registerMixer(new THREE.AnimationMixer(core));
            gltf.animations.forEach((clip) => mixer.clipAction(clip).play());
          }
          this.animatedMeshes.push({ mesh: core, type: 'core', baseY: 2.75 });
        }).catch(() => {});
      }

      // High Floating Overhead Rotunda Telemetry Ring (y = 8.4 so it never obstructs view)
      const canvas = document.createElement('canvas');
      canvas.width = 1536; canvas.height = 256;
      const tex = new THREE.CanvasTexture(canvas);
      const banner = new THREE.Mesh(
        new THREE.CylinderGeometry(10.2, 10.2, 1.8, 64, 1, true),
        new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, transparent: true })
      );
      banner.position.y = 8.4;
      this.palaceGroup.add(banner);
      this.telemetryBoard = { canvas, ctx: canvas.getContext('2d'), tex, mesh: banner };

      // 4 Diagonal Rotunda Focal Stations (fills empty corners cleanly without blocking walkways!)
      this.buildRotundaCornerStations();
    }

    createLobbyPlaqueTexture(title, lines, accentHex) {
      const c = document.createElement('canvas');
      c.width = 512; c.height = 320;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#070b15'; ctx.fillRect(0, 0, 512, 320);
      ctx.strokeStyle = accentHex; ctx.lineWidth = 6; ctx.strokeRect(4, 4, 504, 312);
      ctx.fillStyle = accentHex; ctx.fillRect(4, 4, 504, 48);
      ctx.fillStyle = '#050811'; ctx.font = 'bold 22px monospace';
      ctx.fillText(title, 20, 36);
      ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 20px monospace';
      lines.forEach((ln, idx) => ctx.fillText(ln, 20, 96 + idx * 42, 472));
      const tex = new THREE.CanvasTexture(c);
      tex.anisotropy = 4;
      return tex;
    }

    spawnCharacterNPC(parent, x, z, rotY, tintHex, label, animName, userData) {
      const npcGroup = new THREE.Group();
      npcGroup.position.set(x, 0, z);
      npcGroup.rotation.y = rotY;

      const pad = new THREE.Mesh(
        new THREE.RingGeometry(0.55, 0.72, 24),
        new THREE.MeshBasicMaterial({ color: tintHex, side: THREE.DoubleSide, transparent: true, opacity: 0.65 })
      );
      pad.rotation.x = -Math.PI / 2;
      pad.position.y = 0.04;
      npcGroup.add(pad);

      const np = document.createElement('canvas');
      np.width = 384; np.height = 72;
      const nctx = np.getContext('2d');
      nctx.fillStyle = 'rgba(7, 11, 20, 0.88)'; nctx.fillRect(4, 4, 376, 64);
      nctx.strokeStyle = '#' + tintHex.toString(16).padStart(6, '0'); nctx.lineWidth = 3; nctx.strokeRect(4, 4, 376, 64);
      nctx.fillStyle = '#f8fafc'; nctx.font = 'bold 20px monospace'; nctx.textAlign = 'center';
      nctx.fillText(label, 192, 43);
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(np), transparent: true }));
      sprite.position.set(0, 2.75, 0);
      sprite.scale.set(2.2, 0.42, 1);
      npcGroup.add(sprite);

      if (userData) {
        const hit = new THREE.Mesh(
          new THREE.CylinderGeometry(0.75, 0.75, 2.4, 12),
          new THREE.MeshBasicMaterial({ visible: false })
        );
        hit.position.y = 1.2;
        hit.userData = userData;
        npcGroup.add(hit);
        this.interactiveTargets.push(hit);
      }

      if (this.models) {
        this.models.loadGLB('assets/models/RobotExpressive.glb').then((gltf) => {
          const model = gltf.scene.clone(true);
          model.scale.setScalar(0.46);
          model.traverse((n) => {
            if (n.isMesh && n.material) {
              n.material = n.material.clone();
              if (n.material.color) n.material.color.lerp(new THREE.Color(tintHex), 0.32);
            }
          });
          npcGroup.add(model);
          if (gltf.animations?.length) {
            const mixer = this.models.registerMixer(new THREE.AnimationMixer(model));
            const clip = gltf.animations.find((c) => c.name === animName) || gltf.animations[0];
            if (clip) mixer.clipAction(clip).play();
          }
        }).catch(() => {});
      }

      parent.add(npcGroup);
      return npcGroup;
    }

    createServerRackProp(accentHex) {
      const rack = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(1.15, 2.8, 0.9),
        new THREE.MeshStandardMaterial({ color: 0x0b101d, metalness: 0.75, roughness: 0.3 })
      );
      body.position.y = 1.4;
      rack.add(body);
      const ledMat = new THREE.MeshBasicMaterial({ color: accentHex });
      for (let y = 0.55; y <= 2.45; y += 0.38) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.06, 0.04), ledMat);
        blade.position.set(0, y, 0.46);
        rack.add(blade);
      }
      return rack;
    }

    buildRotundaCornerStations() {
      // NW: Interactive Lecture Hall Podium
      const nw = new THREE.Group();
      nw.position.set(-5.6, 0, -5.6);
      nw.rotation.y = Math.PI / 4;
      if (this.models) nw.add(this.models.createSculptedPedestal(1.1, 0.9, 0x38bdf8));
      const lhScreen = new THREE.Mesh(
        new THREE.PlaneGeometry(2.3, 1.4),
        new THREE.MeshBasicMaterial({
          map: this.createLobbyPlaqueTexture('10-MODULE LECTURE HALL', ['> Zero-to-Hero RHEL 10', '> 3-Bullet Briefs + Audio', '> Live Hands-On Practice', '[CLICK OR E TO OPEN]'], '#38bdf8')
        })
      );
      lhScreen.position.set(0, 2.0, 0);
      lhScreen.userData = { type: 'open_lecture_hall', title: '10-Module Lecture Hall' };
      nw.add(lhScreen);
      this.interactiveTargets.push(lhScreen);
      this.palaceGroup.add(nw);

      // NE: Animated Linux Mentor NPC (Waving)
      this.spawnCharacterNPC(
        this.palaceGroup, 5.6, -5.6, -Math.PI / 4, 0x10b981,
        'LINUX MENTOR · START HERE', 'Wave',
        { type: 'open_start_guide', title: 'Linux Mentor — Start Guide' }
      );

      // SE: RHEL 10 Security Showcase (Commercial-Safe PrimaryIonDrive.glb Reactor Core)
      const se = new THREE.Group();
      se.position.set(5.6, 0, 5.6);
      se.rotation.y = -3 * Math.PI / 4;
      if (this.models) {
        se.add(this.models.createSculptedPedestal(1.05, 0.9, 0xee0000));
        this.models.loadGLB('assets/models/PrimaryIonDrive.glb').then((gltf) => {
          const core = gltf.scene.clone(true);
          core.scale.setScalar(0.55);
          core.position.set(0, 1.9, 0);
          se.add(core);
          this.animatedMeshes.push({ mesh: core, type: 'core', baseY: 1.9 });
        }).catch(() => {});
      }
      this.palaceGroup.add(se);

      // SW: Interactive Mastery Codex Kiosk
      const sw = new THREE.Group();
      sw.position.set(-5.6, 0, 5.6);
      sw.rotation.y = 3 * Math.PI / 4;
      if (this.models) sw.add(this.models.createSculptedPedestal(1.1, 0.9, 0xd4af37));
      const codexScreen = new THREE.Mesh(
        new THREE.PlaneGeometry(2.3, 1.4),
        new THREE.MeshBasicMaterial({
          map: this.createLobbyPlaqueTexture('MASTERY CODEX & XP', ['> Live Quest & Rank Stats', '> Time Trial PB Records', '> Export Transcript (.md)', '[CLICK OR E TO OPEN]'], '#d4af37')
        })
      );
      codexScreen.position.set(0, 2.0, 0);
      codexScreen.userData = { type: 'open_codex', title: 'Mastery Codex & Transcript' };
      sw.add(codexScreen);
      this.interactiveTargets.push(codexScreen);
      this.palaceGroup.add(sw);
    }

    updateTelemetryWall(stats) {
      if (!this.telemetryBoard) return;
      const { canvas, ctx, tex } = this.telemetryBoard;
      const w = canvas.width; const h = canvas.height;
      const pct = stats.totalQuests ? Math.round((stats.completedCount / stats.totalQuests) * 100) : 0;

      ctx.fillStyle = 'rgba(7, 11, 20, 0.92)';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#ee0000'; ctx.fillRect(0, 0, w, 8);
      ctx.fillStyle = '#d4af37'; ctx.fillRect(0, h - 8, w, 8);

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 40px monospace';
      ctx.fillText(`  RHEL 10 PORTAL VAULT  |  MASTERY: ${pct}%  |  ${stats.completedCount}/${stats.totalQuests} PORTALS  |  ${stats.xp} XP  |  STREAK: ${stats.streak || 0}x  `, 24, 116);

      ctx.fillStyle = '#10b981';
      ctx.font = 'bold 25px monospace';
      ctx.fillText('  WALK THROUGH ANY GLOWING HALLWAY PORTAL TO ENTER ITS 3D TRIAL CHAMBER & EARN MASTERY RELICS  ', 24, 190);
      tex.needsUpdate = true;

      if (this.avatar?.updateNameplate) {
        this.avatar.updateNameplate(stats.rankTitle, stats.xp);
      }
    }

    createArchwayTexture(wing) {
      const c = document.createElement('canvas');
      c.width = 768; c.height = 192;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#060a14'; ctx.fillRect(0, 0, 768, 192);
      ctx.strokeStyle = wing.accentHex; ctx.lineWidth = 8; ctx.strokeRect(4, 4, 760, 184);
      ctx.fillStyle = wing.accentHex; ctx.fillRect(4, 4, 760, 48);
      ctx.fillStyle = '#050811'; ctx.font = 'bold 26px monospace';
      ctx.fillText(`WING [${wing.key}]  ·  ${wing.levelTag}`, 24, 37);
      ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 42px sans-serif';
      ctx.fillText(wing.title.toUpperCase(), 24, 112);
      ctx.fillStyle = '#cbd5e1'; ctx.font = '21px monospace';
      ctx.fillText('STEP INTO ANY PORTAL TO WARP TO ITS QUEST CHAMBER', 24, 160);
      return new THREE.CanvasTexture(c);
    }

    createPortalVortexTexture(accentHex, isMastered = false) {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 256;
      const ctx = c.getContext('2d');
      const col = isMastered ? '#d4af37' : accentHex;
      const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 124);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.28, col);
      grad.addColorStop(0.75, 'rgba(6, 10, 20, 0.78)');
      grad.addColorStop(1, 'rgba(6, 10, 20, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);

      // Swirling energy rings
      ctx.strokeStyle = isMastered ? 'rgba(255, 238, 160, 0.8)' : 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 3;
      for (let r = 28; r < 116; r += 22) {
        ctx.beginPath();
        ctx.arc(128, 128, r, 0, Math.PI * 1.45);
        ctx.stroke();
      }
      return new THREE.CanvasTexture(c);
    }

    createPortalSignTexture(item, wing, medal = null) {
      const c = document.createElement('canvas');
      c.width = 512; c.height = 176;
      const ctx = c.getContext('2d');
      const borderHex = medal ? '#d4af37' : wing.accentHex;

      ctx.fillStyle = 'rgba(7, 11, 20, 0.96)';
      ctx.fillRect(0, 0, 512, 176);
      ctx.strokeStyle = borderHex; ctx.lineWidth = 7; ctx.strokeRect(4, 4, 504, 168);

      ctx.fillStyle = borderHex; ctx.fillRect(4, 4, 504, 40);
      ctx.fillStyle = '#050811'; ctx.font = 'bold 20px monospace';
      const label = medal ? `★ ${medal.toUpperCase()} MASTERED` : (item.badge || wing.shortName.toUpperCase());
      ctx.fillText(label, 18, 31);
      if (item.xp) ctx.fillText(`+${item.xp} XP`, 392, 31);

      ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 25px sans-serif';
      const words = item.title.split(' ');
      let line = ''; let y = 84;
      for (const word of words) {
        const test = line ? `${line} ${word}` : word;
        if (ctx.measureText(test).width > 470) { ctx.fillText(line, 18, y); line = word; y += 30; }
        else line = test;
      }
      if (line) ctx.fillText(line, 18, y);

      ctx.fillStyle = borderHex; ctx.font = 'bold 17px monospace';
      ctx.fillText(medal ? 'WALK IN TO REPLAY FOR GOLD MASTERY' : 'WALK THROUGH PORTAL TO ENTER CHAMBER', 18, 156);
      return new THREE.CanvasTexture(c);
    }

    buildAllHallways() {
      // 3D ROM Studio Hallway Architecture (One-Sided FrontSide Walls = Zero Camera Blocking!) + RHEL 10 Color Scheme
      const hallWallTex = this.createWallPanelTexture();
      hallWallTex.repeat.set(8, 1);
      const wallMat = new THREE.MeshStandardMaterial({
        map: this._getArtDecoWallTexture(), roughness: 0.45, metalness: 0.22, side: THREE.FrontSide
      });
      const ceilMat = new THREE.MeshStandardMaterial({
        map: this._getCeilingCofferTexture(), roughness: 0.6, metalness: 0.28, side: THREE.FrontSide
      });
      const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.25, metalness: 0.9 });
      const walnutTex = this._getWalnutWoodTexture();
      const hallLen = 38;
      const hallW = 10.6;
      const hallH = 6.2;

      this.wings.forEach((wing) => {
        const layout = this.hallwayLayout[wing.id];
        if (!layout) return;

        const hall = new THREE.Group();
        hall.rotation.y = layout.rotY;
        const midZ = -(9.5 + hallLen / 2);

        // 1. High-Gloss Obsidian Floor + Art Deco Woven Carpet Runner + Glowing Neon Rails (3D ROM Studio style)
        const obsFloor = new THREE.Mesh(
          new THREE.PlaneGeometry(hallW, hallLen),
          new THREE.MeshStandardMaterial({ color: 0x080c16, roughness: 0.15, metalness: 0.85 })
        );
        obsFloor.rotation.x = -Math.PI / 2;
        obsFloor.position.set(0, 0.01, midZ);
        obsFloor.receiveShadow = true;
        hall.add(obsFloor);

        const carpetHex = '#' + layout.carpetColor.toString(16).padStart(6, '0');
        const carpet = new THREE.Mesh(
          new THREE.PlaneGeometry(3.4, hallLen - 1.5),
          new THREE.MeshStandardMaterial({ map: this._getCarpetTexture(carpetHex, wing.accentHex), roughness: 0.82, metalness: 0.08 })
        );
        carpet.rotation.x = -Math.PI / 2;
        carpet.position.set(0, 0.025, midZ);
        carpet.receiveShadow = true;
        hall.add(carpet);

        const trimMat = new THREE.MeshBasicMaterial({ color: layout.trimColor });
        [-1.78, 1.78].forEach((xOff) => {
          const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.08, hallLen - 1.5), trimMat);
          strip.rotation.x = -Math.PI / 2;
          strip.position.set(xOff, 0.032, midZ);
          hall.add(strip);
        });

        // 2. One-Sided Inward-Facing Walls & Ceiling (Transparent from outside so camera NEVER gets occluded!)
        const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(hallLen, hallH), wallMat);
        leftWall.rotation.y = Math.PI / 2;
        leftWall.position.set(-hallW / 2, hallH / 2, midZ);

        const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(hallLen, hallH), wallMat);
        rightWall.rotation.y = -Math.PI / 2;
        rightWall.position.set(hallW / 2, hallH / 2, midZ);

        const backWall = new THREE.Mesh(new THREE.PlaneGeometry(hallW, hallH), wallMat);
        backWall.position.set(0, hallH / 2, -(9.5 + hallLen));

        const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(hallW, hallLen), ceilMat);
        ceiling.rotation.x = Math.PI / 2;
        ceiling.position.set(0, hallH, midZ);

        hall.add(leftWall, rightWall, backWall, ceiling);

        // 3. 3D ROM Studio Theater Luxury Decor (Walnut Wainscot + Brass Rail + Aisle Step Lights + Velvet Drapes + Brass Sconces + End Marquee Bulbs)
        const woodMat = new THREE.MeshStandardMaterial({ map: walnutTex, roughness: 0.45, metalness: 0.22 });
        const drapeMat = new THREE.MeshStandardMaterial({ color: layout.carpetColor, roughness: 0.88, metalness: 0.05 });
        const bulbOn = new THREE.MeshBasicMaterial({ color: 0xffe9a8 });

        [-1, 1].forEach((side) => {
          const wain = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.92, hallLen - 0.5), woodMat);
          wain.position.set(side * (hallW / 2 - 0.05), 0.46, midZ);
          hall.add(wain);
          const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.07, hallLen - 0.5), brassMat);
          rail.position.set(side * (hallW / 2 - 0.07), 0.95, midZ);
          hall.add(rail);
        });

        // Warm Aisle Step Lights along carpet edges
        for (let z = -11.5; z >= -45.5; z -= 2.4) {
          [-1.88, 1.88].forEach((xStep) => {
            const step = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.22), bulbOn);
            step.position.set(xStep, 0.035, z);
            hall.add(step);
          });
        }

        // Velvet Drapes + Glowing Brass Wall Sconces between portal bays
        for (let z = -12.5; z >= -44.5; z -= 6.4) {
          [-1, 1].forEach((side) => {
            const drape = new THREE.Mesh(new THREE.BoxGeometry(0.16, hallH - 1.2, 0.85), drapeMat);
            drape.position.set(side * (hallW / 2 - 0.10), hallH / 2 + 0.3, z);
            hall.add(drape);
            const sconce = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), bulbOn);
            sconce.position.set(side * (hallW / 2 - 0.28), 3.9, z);
            hall.add(sconce);
            const sconceBase = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.22, 10), brassMat);
            sconceBase.position.set(side * (hallW / 2 - 0.28), 3.74, z);
            hall.add(sconceBase);
          });
        }

        // End-Wall Wing Showcase Banner + 28 Glowing Theater Marquee Bulbs + Flanking Curtains
        const endZ = -(9.5 + hallLen) + 0.12;
        const endBanner = new THREE.Mesh(
          new THREE.PlaneGeometry(5.8, 3.0),
          new THREE.MeshBasicMaterial({ map: this.createArchwayTexture(wing) })
        );
        endBanner.position.set(0, hallH / 2, endZ);
        hall.add(endBanner);

        const bulbCount = 28;
        for (let i = 0; i < bulbCount; i++) {
          const p = (i / bulbCount) * 4;
          const bw = 6.2, bh = 3.3;
          let bx, by;
          if (p < 1) { bx = -bw / 2 + p * bw; by = hallH / 2 - bh / 2; }
          else if (p < 2) { bx = bw / 2; by = hallH / 2 - bh / 2 + (p - 1) * bh; }
          else if (p < 3) { bx = bw / 2 - (p - 2) * bw; by = hallH / 2 + bh / 2; }
          else { bx = -bw / 2; by = hallH / 2 + bh / 2 - (p - 3) * bh; }
          const b = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), bulbOn);
          b.position.set(bx, by, endZ + 0.06);
          hall.add(b);
        }
        [-3.45, 3.45].forEach((cx) => {
          const curtain = new THREE.Mesh(new THREE.BoxGeometry(0.95, hallH, 0.28), drapeMat);
          curtain.position.set(cx, hallH / 2, endZ + 0.08);
          hall.add(curtain);
        });

        // 4. Fill Hallway Space: Wing NPC Guide + Server Racks + Cheat-Sheet Wall Plaques (Zero Walk Occlusion!)
        const npcMeta = {
          beginner:   { label: 'BEGINNER GUIDE', anim: 'Wave',     lines: ['pwd / ls -la / cd', 'mkdir -p / cp / mv', 'vim: i -> Esc -> :wq', 'dnf install / systemctl'] },
          adept:      { label: 'STORAGE ENGINEER', anim: 'ThumbsUp', lines: ['vgcreate -s 8M myvol', 'lvcreate -l 50 -n db', 'lvresize -r -L 152M', 'chmod 2770 / mkswap'] },
          expert:     { label: 'SELINUX GUARDIAN', anim: 'Idle',     lines: ['semanage port -a -t', 'firewall-cmd --reload', 'setfacl -m u:user:rw', 'flatpak --user / rd.break'] },
          'exam-sim': { label: 'EX200 PROCTOR',    anim: 'Yes',      lines: ['3 Hours · 210/300 Pass', 'Reboot & Verify All!', 'mount -a / swapon -a', 'getenforce = Enforcing'] }
        }[wing.id];

        if (npcMeta) {
          this.spawnCharacterNPC(hall, -3.1, -11.8, Math.PI / 3, wing.accentColor, npcMeta.label, npcMeta.anim, null);
          [-3.8, 3.8].forEach((rx) => {
            const rack = this.createServerRackProp(wing.accentColor);
            rack.position.set(rx, 0, -(9.5 + hallLen - 2.6));
            hall.add(rack);
          });
          // Flush Wall Command Plaques along the far half of each hallway
          const plaqueTex = this.createLobbyPlaqueTexture(wing.shortName.toUpperCase() + ' CHEAT SHEET', npcMeta.lines, wing.accentHex);
          [-1, 1].forEach((side) => {
            const plaque = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.0), new THREE.MeshBasicMaterial({ map: plaqueTex }));
            plaque.position.set(side * (hallW / 2 - 0.14), 2.55, -(9.5 + hallLen - 7.5));
            plaque.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;
            hall.add(plaque);
          });
        }

        // Overhead Entrance Archway Sign (mounted cleanly above the ROM Studio lintel)
        const arch = new THREE.Mesh(
          new THREE.PlaneGeometry(7.2, 1.25),
          new THREE.MeshBasicMaterial({ map: this.createArchwayTexture(wing), side: THREE.DoubleSide })
        );
        arch.position.set(0, 6.45, -9.6);
        hall.add(arch);

        [-16, -28, -41].forEach((zPos) => {
          const light = new THREE.PointLight(wing.accentColor, 1.5, 18);
          light.position.set(0, 5.4, zPos);
          hall.add(light);
        });

        // Build clean, spacious 3D SUBJECT ROOM PORTALS along each hallway
        const rooms = (window.RHEL10_SUBJECT_ROOMS || []).filter((r) => r.wingId === wing.id);
        const items = wing.id === 'exam-sim'
          ? [
              { id: 'exam-node1', title: 'Node 1 EX200 Exam Arena', badge: 'NODE 1 · 172.25.250.10', isExam: true, node: 'node1' },
              { id: 'exam-node2', title: 'Node 2 EX200 Exam Arena', badge: 'NODE 2 · 172.25.250.11', isExam: true, node: 'node2' }
            ]
          : rooms.map((r) => ({
              id: r.id,
              roomId: r.id,
              title: r.title,
              badge: r.badge,
              questIds: r.questIds
            }));

        const pairCount = Math.ceil(items.length / 2);
        const stepZ = Math.min(11.0, 26 / Math.max(1, pairCount));

        items.forEach((item, idx) => {
          const isLeft = idx % 2 === 0;
          const row = Math.floor(idx / 2);
          const zPos = -(15.5 + row * stepZ);
          const xPos = isLeft ? -(hallW / 2 - 1.55) : (hallW / 2 - 1.55);

          const stargate = this.models
            ? this.models.createStargatePortal(wing.accentColor, wing.accentHex)
            : null;
          const portalGroup = stargate ? stargate.group : new THREE.Group();
          portalGroup.position.set(xPos, 0, zPos);
          portalGroup.rotation.y = isLeft ? Math.PI / 2 : -Math.PI / 2;

          if (stargate) {
            this.animatedMeshes.push({ mesh: stargate.outerGyro, type: 'gyro', speed: 0.7, shaderMat: stargate.shaderMat });
            this.animatedMeshes.push({ mesh: stargate.innerGyro, type: 'gyro', speed: -1.1 });
          }

          // Floating Subject Room Title Sign cleanly mounted high above the Stargate Ring
          const sign = new THREE.Mesh(
            new THREE.PlaneGeometry(3.1, 0.98),
            new THREE.MeshBasicMaterial({ map: this.createPortalSignTexture(item, wing, null), transparent: true })
          );
          sign.position.set(0, 5.05, 0.05);
          portalGroup.add(sign);

          // Clickable + Walk-Through Trigger Hitbox
          const hit = new THREE.Mesh(
            new THREE.CylinderGeometry(1.75, 1.75, 3.8, 16),
            new THREE.MeshBasicMaterial({ visible: false })
          );
          hit.position.y = 1.9;
          hit.userData = {
            type: item.isExam ? 'exam' : 'room',
            wingId: wing.id,
            roomId: item.roomId || null,
            node: item.node || 'node1',
            title: item.title,
            order: item.badge || wing.shortName,
            badge: wing.levelTag || 'PORTAL',
            color: wing.accentHex,
            whatItDoes: item.isExam
              ? 'Walk straight through this Stargate portal to launch the 3-Hour Timed EX200 Practice Exam Simulator.'
              : 'Walk straight through this Stargate portal to enter the 2-Story 3D Subject Room with 11 Giant Learning Terminals.',
            whenToUse: 'Walk into the swirling GLSL vortex, click it, or press [E] to warp inside.',
            accentColor: wing.accentColor,
            accentHex: wing.accentHex
          };
          portalGroup.add(hit);

          hall.add(portalGroup);
          this.interactiveTargets.push(hit);
          this.portalRecords.push({
            item, wing, portalGroup, hit,
            ringMat: stargate?.glowMat,
            shaderMat: stargate?.shaderMat,
            sign, mastered: false
          });
        });

        this.palaceGroup.add(hall);
      });
    }

    // --- 2-STORY 3D SUBJECT CATHEDRAL (7 GIANT FLOOR-1 TERMINALS + WALKABLE STAIRS + 4 UPPER MEZZANINE TERMINALS) ---
    buildTrialChamber() {
      const ch = new THREE.Group();
      ch.position.set(0, 0, -120);

      // Ground Floor (Radius 16m)
      const floor = new THREE.Mesh(
        new THREE.CylinderGeometry(16, 16.5, 0.4, 48),
        new THREE.MeshStandardMaterial({ color: 0x0b101d, roughness: 0.16, metalness: 0.85 })
      );
      floor.position.y = -0.2;
      ch.add(floor);

      const arenaRingMat = new THREE.MeshStandardMaterial({
        color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 0.9, roughness: 0.2
      });
      const arenaRing = new THREE.Mesh(new THREE.TorusGeometry(15.2, 0.14, 14, 64), arenaRingMat);
      arenaRing.rotation.x = Math.PI / 2;
      arenaRing.position.y = 0.08;
      ch.add(arenaRing);

      // 8 Tall Architectural Columns rising to 11.5m (offset by PI/8 so every bay at 0, ±PI/4, ±PI/2, ±3PI/4, PI sits cleanly BETWEEN flanking columns!)
      const pilMat = new THREE.MeshStandardMaterial({ color: 0x161f33, roughness: 0.32, metalness: 0.85 });
      const goldTrimMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, emissive: 0x4d3a08, roughness: 0.22, metalness: 0.92 });
      for (let i = 0; i < 8; i++) {
        const a = ((i + 0.5) / 8) * Math.PI * 2;
        const cx = Math.sin(a) * 14.8;
        const cz = -Math.cos(a) * 14.8;
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 11.4, 16), pilMat);
        p.position.set(cx, 5.7, cz);
        ch.add(p);
        const collar = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.08, 10, 24), goldTrimMat);
        collar.rotation.x = Math.PI / 2;
        collar.position.set(cx, 5.4, cz);
        ch.add(collar);
      }

      // UPPER MEZZANINE BALCONY DECK (Floor 2 at y = 5.4m, inner radius 10.2m -> outer 15.2m)
      const mezShape = new THREE.Shape();
      mezShape.absarc(0, 0, 15.2, 0, Math.PI * 2, false);
      const hole = new THREE.Path();
      hole.absarc(0, 0, 10.1, 0, Math.PI * 2, true);
      mezShape.holes.push(hole);
      const mezGeo = new THREE.ExtrudeGeometry(mezShape, { depth: 0.28, bevelEnabled: false });
      const mezDeck = new THREE.Mesh(
        mezGeo,
        new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.25, metalness: 0.82 })
      );
      mezDeck.rotation.x = -Math.PI / 2;
      mezDeck.position.y = 5.12;
      ch.add(mezDeck);

      // Glowing Mezzanine Balcony Guardrail (leaves opening at stair landing!)
      const railRing = new THREE.Mesh(
        new THREE.TorusGeometry(10.25, 0.07, 10, 64, Math.PI * 1.72),
        goldTrimMat
      );
      railRing.rotation.x = Math.PI / 2;
      railRing.rotation.z = 0.65;
      railRing.position.y = 6.35;
      ch.add(railRing);

      // WALKABLE CURVED GRAND STAIRCASE (24 illuminated steps rising from y=0 to y=5.4m)
      // Sweeps along radius 8.4m..10.1m from angle 2.55 rad (bottom near back-left) to 1.05 rad (top landing)
      this.stairConfig = {
        steps: 24,
        startAngle: 2.55,
        endAngle: 1.05,
        innerR: 8.1,
        outerR: 10.2,
        topY: 5.4
      };
      const stepMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3, metalness: 0.85 });
      const riserGlowMat = new THREE.MeshBasicMaterial({ color: 0xd4af37 });
      const handrailPts = [];
      for (let s = 0; s < this.stairConfig.steps; s++) {
        const t = s / (this.stairConfig.steps - 1);
        const ang = this.stairConfig.startAngle + (this.stairConfig.endAngle - this.stairConfig.startAngle) * t;
        const y = t * this.stairConfig.topY;
        const midR = (this.stairConfig.innerR + this.stairConfig.outerR) / 2;
        const sx = Math.sin(ang) * midR;
        const sz = -Math.cos(ang) * midR;

        const step = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.22, 0.72), stepMat);
        step.position.set(sx, y + 0.11, sz);
        step.rotation.y = -ang + Math.PI / 2;
        ch.add(step);

        const glow = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.04, 0.05), riserGlowMat);
        glow.position.set(sx, y + 0.22, sz);
        glow.rotation.y = -ang + Math.PI / 2;
        ch.add(glow);

        handrailPts.push(new THREE.Vector3(Math.sin(ang) * (this.stairConfig.innerR + 0.1), y + 1.15, -Math.cos(ang) * (this.stairConfig.innerR + 0.1)));
      }
      const railCurve = new THREE.CatmullRomCurve3(handrailPts);
      ch.add(new THREE.Mesh(new THREE.TubeGeometry(railCurve, 32, 0.055, 8, false), goldTrimMat));

      // Overhead Room Title Banner (high above center so both floors see it!)
      const bCanvas = document.createElement('canvas');
      bCanvas.width = 1024; bCanvas.height = 192;
      const bTex = new THREE.CanvasTexture(bCanvas);
      const roomBanner = new THREE.Mesh(
        new THREE.PlaneGeometry(11.5, 2.15),
        new THREE.MeshBasicMaterial({ map: bTex, transparent: true })
      );
      roomBanner.position.set(0, 10.6, -10.5);
      ch.add(roomBanner);

      // Central Sculpted Lathe Pedestal
      const dais = this.models
        ? this.models.createSculptedPedestal(2.1, 0.75, 0xd4af37)
        : new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.9, 0.55, 32), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
      ch.add(dais);

      const crystalMat = new THREE.MeshStandardMaterial({
        color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 0.55, roughness: 0.15, metalness: 0.9
      });
      const crystal = new THREE.Group();
      crystal.position.set(0, 2.35, 0);
      ch.add(crystal);

      // Physical Walk-Through Stargate Return Portal in Bay 7 (South, z = +13.0)
      const exitGate = this.models ? this.models.createStargatePortal(0x38bdf8, '#38bdf8') : null;
      const exitGroup = exitGate ? exitGate.group : new THREE.Group();
      exitGroup.position.set(0, 0, 13.0);
      exitGroup.rotation.y = Math.PI;
      if (exitGate) {
        this.animatedMeshes.push({ mesh: exitGate.outerGyro, type: 'gyro', speed: 0.75, shaderMat: exitGate.shaderMat });
        this.animatedMeshes.push({ mesh: exitGate.innerGyro, type: 'gyro', speed: -1.1 });
      }

      const exitSignC = document.createElement('canvas');
      exitSignC.width = 512; exitSignC.height = 110;
      const ectx = exitSignC.getContext('2d');
      ectx.fillStyle = 'rgba(7,11,20,0.95)'; ectx.fillRect(0, 0, 512, 110);
      ectx.strokeStyle = '#38bdf8'; ectx.lineWidth = 6; ectx.strokeRect(3, 3, 506, 104);
      ectx.fillStyle = '#38bdf8'; ectx.font = 'bold 28px monospace'; ectx.textAlign = 'center';
      ectx.fillText('RETURN TO HALLWAY', 256, 52);
      ectx.fillStyle = '#cbd5e1'; ectx.font = '18px monospace';
      ectx.fillText('Walk through Stargate to exit room', 256, 86);
      const exitSign = new THREE.Mesh(
        new THREE.PlaneGeometry(3.8, 0.82),
        new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(exitSignC), transparent: true, side: THREE.DoubleSide })
      );
      exitSign.position.set(0, 4.55, 0);

      const exitHit = new THREE.Mesh(
        new THREE.CylinderGeometry(1.75, 1.75, 3.8, 16),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      exitHit.position.y = 1.9;
      exitHit.userData = {
        type: 'exit_room',
        title: 'Return to Hallway Stargate',
        order: 'EXIT PORTAL',
        badge: 'STARGATE RETURN',
        color: '#38bdf8',
        whatItDoes: 'Warps your character cleanly back to the main Skill Wing Hallway.',
        whenToUse: 'Walk straight into the blue vortex or press [E] when ready to explore another room.'
      };
      exitGroup.add(exitSign, exitHit);
      ch.add(exitGroup);

      const terminalsGroup = new THREE.Group();
      const biomeGroup = new THREE.Group();
      ch.add(terminalsGroup, biomeGroup);

      // Atmospheric Geodesic Dome Canopy
      const domeMat = new THREE.MeshBasicMaterial({ color: 0x10b981, wireframe: true, transparent: true, opacity: 0.14 });
      const dome = new THREE.Mesh(new THREE.SphereGeometry(18.5, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.52), domeMat);
      dome.position.y = 2.0;
      ch.add(dome);

      const beamMat = new THREE.MeshBasicMaterial({
        color: 0x10b981, transparent: true, opacity: 0.11, side: THREE.DoubleSide, depthWrite: false
      });
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 1.85, 15.5, 24, 1, true), beamMat);
      beam.position.y = 7.75;
      ch.add(beam);

      const skyRingMat = new THREE.MeshBasicMaterial({ color: 0xd4af37, transparent: true, opacity: 0.45 });
      const skyRing1 = new THREE.Mesh(new THREE.TorusGeometry(6.8, 0.06, 10, 64), skyRingMat);
      skyRing1.rotation.x = Math.PI / 2;
      skyRing1.position.y = 10.4;
      const skyRing2 = new THREE.Mesh(new THREE.TorusGeometry(9.2, 0.05, 10, 64), domeMat);
      skyRing2.rotation.x = Math.PI / 2;
      skyRing2.position.y = 11.8;
      ch.add(skyRing1, skyRing2);

      // Rising Living Firefly / Ember Orbs (soft radial circle texture — ZERO flat squares!)
      const orbTex = this.createSoftOrbTexture();
      const moteCount = 120;
      const motePos = new Float32Array(moteCount * 3);
      for (let i = 0; i < moteCount; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = 1.5 + Math.random() * 13.5;
        motePos[i * 3] = Math.cos(a) * r;
        motePos[i * 3 + 1] = Math.random() * 12;
        motePos[i * 3 + 2] = Math.sin(a) * r;
      }
      const moteGeo = new THREE.BufferGeometry();
      moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
      const moteMat = new THREE.PointsMaterial({
        color: 0x10b981,
        map: orbTex,
        size: 0.14,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const chamberMotes = new THREE.Points(moteGeo, moteMat);
      ch.add(chamberMotes);

      const chamberLight = new THREE.PointLight(0x10b981, 3.6, 40);
      chamberLight.position.set(0, 8.8, -1.0);
      const rimLightL = new THREE.PointLight(0x06b6d4, 2.0, 30);
      rimLightL.position.set(-11, 7.2, -5);
      const rimLightR = new THREE.PointLight(0xd4af37, 2.0, 30);
      rimLightR.position.set(11, 7.2, -5);
      ch.add(chamberLight, rimLightL, rimLightR);

      this.scene.add(ch);
      this.chamber = {
        group: ch, arenaRingMat, crystalMat, chamberLight, rimLightL, rimLightR, crystal,
        terminalsGroup, biomeGroup, exitHit, domeMat, beamMat, skyRing1, skyRing2,
        chamberMotes, moteMat, biomeAnimItems: [],
        bannerCanvas: bCanvas, bannerCtx: bCanvas.getContext('2d'), bannerTex: bTex
      };
    }

    createGiantStationScreenTexture(station, room) {
      const c = document.createElement('canvas');
      c.width = 1024; c.height = 640;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#050912'; ctx.fillRect(0, 0, 1024, 640);
      ctx.strokeStyle = station.color; ctx.lineWidth = 14; ctx.strokeRect(7, 7, 1010, 626);

      // Top Step Order + Bay Header
      ctx.fillStyle = station.color; ctx.fillRect(7, 7, 1010, 74);
      ctx.fillStyle = '#050811'; ctx.font = 'bold 30px monospace';
      ctx.fillText(station.order || station.badge, 32, 54);
      ctx.textAlign = 'right';
      ctx.fillText(station.badge, 992, 54);
      ctx.textAlign = 'left';

      // Giant Title
      ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 54px sans-serif';
      ctx.fillText(station.title.toUpperCase(), 34, 156);

      ctx.fillStyle = '#94a3b8'; ctx.font = 'bold 24px monospace';
      ctx.fillText(`SUBJECT: ${room.title.toUpperCase()}`, 34, 200);

      const wrapText = (label, text, startY, labelColor) => {
        ctx.fillStyle = labelColor; ctx.font = 'bold 22px monospace';
        ctx.fillText(label, 34, startY);
        ctx.fillStyle = '#e2e8f0'; ctx.font = '25px sans-serif';
        const words = (text || '').split(' ');
        let line = ''; let y = startY + 34;
        for (const w of words) {
          const test = line ? `${line} ${w}` : w;
          if (ctx.measureText(test).width > 940) { ctx.fillText(line, 34, y); line = w; y += 32; }
          else line = test;
        }
        if (line) ctx.fillText(line, 34, y);
        return y + 40;
      };

      let nextY = wrapText('WHAT THIS TERMINAL DOES:', station.whatItDoes || station.sub, 254, station.color);
      nextY = wrapText('WHEN TO USE IT:', station.whenToUse || 'Use anytime to build mastery.', nextY, '#d4af37');
      wrapText('WHY IT MATTERS ON EX200:', station.whyItMatters || '', nextY, '#34d399');

      // Bottom Action Strip
      ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.fillRect(24, 552, 976, 62);
      ctx.fillStyle = station.color; ctx.font = 'bold 28px monospace';
      ctx.fillText('>> WALK UP & CLICK THIS MONITOR OR PRESS [E] TO OPEN', 44, 593);
      return new THREE.CanvasTexture(c);
    }

    getChamberFloorY(x, z) {
      if (!this.inChamber || !this.stairConfig) return 0;
      const lx = x;
      const lz = z + 120;
      const r = Math.hypot(lx, lz);
      let ang = Math.atan2(lx, -lz); // 0 = North (-Z), +PI/2 = East, PI = South
      if (ang < 0) ang += Math.PI * 2;

      // Check if on the curved Grand Staircase
      const st = this.stairConfig;
      if (r >= st.innerR - 0.5 && r <= st.outerR + 0.5 && ang >= st.endAngle - 0.12 && ang <= st.startAngle + 0.12) {
        const t = Math.max(0, Math.min(1, (st.startAngle - ang) / (st.startAngle - st.endAngle)));
        return t * st.topY;
      }

      // If already upstairs on the Mezzanine Balcony Ring (r >= 9.6)
      if (this.player.pos.y >= 3.6 && r >= 9.6) {
        return st.topY;
      }
      return 0;
    }

    populateRoomBiome(wing) {
      if (!this.chamber?.biomeGroup || !this.models) return;
      while (this.chamber.biomeGroup.children.length > 0) {
        this.chamber.biomeGroup.remove(this.chamber.biomeGroup.children[0]);
      }
      this.biomeMixers.forEach((m) => this.models.unregisterMixer(m));
      this.biomeMixers = [];
      this.flyingCreatures = [];
      this.chamber.biomeAnimItems = [];

      const g = this.chamber.biomeGroup;
      const accent = wing.accentColor;
      this.chamber.domeMat.color.setHex(accent);
      this.chamber.beamMat.color.setHex(accent);
      this.chamber.moteMat.color.setHex(accent);

      if (wing.id === 'beginner') {
        // BIOME 1: EMERALD LIVING CONSERVATORY
        // 6 Sculpted Botanical Trees tucked into the between-bay column alcoves (±PI/8, ±3PI/8, ±5PI/8) — zero screen blocking!
        const treeAngles = [-Math.PI * 0.625, -Math.PI * 0.375, -Math.PI * 0.125, Math.PI * 0.125, Math.PI * 0.375, Math.PI * 0.625];
        treeAngles.forEach((a) => {
          const tx = Math.sin(a) * 12.9;
          const tz = -Math.cos(a) * 12.9;
          const tree = this.models.createSculptedTree(0x10b981);
          tree.scale.setScalar(0.78);
          tree.position.set(tx, 0, tz);
          tree.rotation.y = a;
          g.add(tree);
        });

        // Real Animated GLB Birds (Flamingo.glb & Parrot.glb) soaring through the conservatory dome!
        const spawnBird = (url, radius, height, speed, phase, scale) => {
          this.models.loadGLB(url).then((gltf) => {
            if (!this.inChamber || this.activeRoom?.wing?.id !== 'beginner') return;
            const bird = gltf.scene.clone(true);
            bird.scale.setScalar(scale);
            g.add(bird);
            if (gltf.animations?.length) {
              const mixer = this.models.registerMixer(new THREE.AnimationMixer(bird));
              mixer.clipAction(gltf.animations[0]).play();
              this.biomeMixers.push(mixer);
            }
            this.flyingCreatures.push({ mesh: bird, radius, height, speed, phase });
          }).catch(() => {});
        };
        spawnBird('assets/models/Flamingo.glb', 7.2, 6.2, 0.45, 0, 0.022);
        spawnBird('assets/models/Parrot.glb', 5.6, 7.6, -0.6, 2.2, 0.025);
        spawnBird('assets/models/Parrot.glb', 8.4, 5.4, 0.38, 4.1, 0.022);

        // Central Animated PrimaryIonDrive (Emerald Conservatory Core)
        this.models.loadGLB('assets/models/PrimaryIonDrive.glb').then((gltf) => {
          if (!this.inChamber || this.activeRoom?.wing?.id !== 'beginner') return;
          const core = gltf.scene.clone(true);
          core.scale.setScalar(1.05);
          core.position.set(0, 2.4, 0);
          g.add(core);
          if (gltf.animations?.length) {
            const mixer = this.models.registerMixer(new THREE.AnimationMixer(core));
            gltf.animations.forEach((c) => mixer.clipAction(c).play());
            this.biomeMixers.push(mixer);
          }
          this.chamber.biomeAnimItems.push({ mesh: core, kind: 'spinY', speed: 0.4 });
        }).catch(() => {});

      } else if (wing.id === 'adept') {
        // BIOME 2: AMBER ION SERVER FOUNDRY
        // 6 Enterprise RHEL 10 Server Racks tucked into the between-bay column alcoves (±PI/8, ±3PI/8, ±5PI/8) — zero screen blocking!
        const rackAngles = [-Math.PI * 0.625, -Math.PI * 0.375, -Math.PI * 0.125, Math.PI * 0.125, Math.PI * 0.375, Math.PI * 0.625];
        rackAngles.forEach((a) => {
          const rx = Math.sin(a) * 12.9;
          const rz = -Math.cos(a) * 12.9;
          const rack = this.models.createDetailedServerRack(this.chamber.biomeAnimItems);
          rack.position.set(rx, 0, rz);
          rack.rotation.y = Math.atan2(-rx, -rz);
          g.add(rack);
        });

        // Real Animated PrimaryIonDrive.glb Reactor at Centerstage
        this.models.loadGLB('assets/models/PrimaryIonDrive.glb').then((gltf) => {
          if (!this.inChamber || this.activeRoom?.wing?.id !== 'adept') return;
          const reactor = gltf.scene.clone(true);
          reactor.scale.setScalar(1.35);
          reactor.position.set(0, 2.6, 0);
          g.add(reactor);
          if (gltf.animations?.length) {
            const mixer = this.models.registerMixer(new THREE.AnimationMixer(reactor));
            gltf.animations.forEach((c) => mixer.clipAction(c).play());
            this.biomeMixers.push(mixer);
          }
          this.chamber.biomeAnimItems.push({ mesh: reactor, kind: 'spinY', speed: 0.55 });
        }).catch(() => {});

      } else {
        // BIOME 3: CRIMSON CYBER-CITADEL
        // Commercial-Safe Animated PrimaryIonDrive.glb Hero Reactor Core
        this.models.loadGLB('assets/models/PrimaryIonDrive.glb').then((gltf) => {
          if (!this.inChamber || this.activeRoom?.wing?.id !== 'expert') return;
          const core = gltf.scene.clone(true);
          core.scale.setScalar(1.25);
          core.position.set(0, 2.7, 0);
          g.add(core);
          if (gltf.animations?.length) {
            const mixer = this.models.registerMixer(new THREE.AnimationMixer(core));
            gltf.animations.forEach((clip) => mixer.clipAction(clip).play());
            this.biomeMixers.push(mixer);
          }
          this.chamber.biomeAnimItems.push({ mesh: core, kind: 'spinY', speed: 0.65 });
        }).catch(() => {});

        // 4 Enterprise Server Racks tucked into between-bay column alcoves (±PI/8, ±5PI/8) + Curved Overhead Conduits
        const expertRackAngles = [-Math.PI * 0.625, -Math.PI * 0.125, Math.PI * 0.125, Math.PI * 0.625];
        expertRackAngles.forEach((a) => {
          const rx = Math.sin(a) * 12.9;
          const rz = -Math.cos(a) * 12.9;
          const rack = this.models.createDetailedServerRack(this.chamber.biomeAnimItems);
          rack.position.set(rx, 0, rz);
          rack.rotation.y = Math.atan2(-rx, -rz);
          g.add(rack);
          g.add(this.models.createCurvedCable(
            new THREE.Vector3(rx * 0.9, 5.2, rz * 0.9),
            new THREE.Vector3(0, 8.2, 0),
            0xee0000,
            0.06
          ));
        });
      }
    }

    getParSeconds(quest) {
      return Math.max(30, (quest.steps?.length || 3) * 18);
    }

    createTerminalScreenTexture(quest, index, wing, medal = null, unlocked = true, mode = 'practice', ttRecord = null) {
      const c = document.createElement('canvas');
      c.width = 512; c.height = 320;
      const ctx = c.getContext('2d');
      const isTT = mode === 'timetrial';
      const parSec = this.getParSeconds(quest);

      let accent = wing.accentHex;
      if (!unlocked) accent = '#64748b';
      else if (isTT) accent = ttRecord?.rank === 'S' ? '#d4af37' : '#06b6d4';
      else if (medal) accent = '#d4af37';

      ctx.fillStyle = isTT ? '#040b14' : '#050912';
      ctx.fillRect(0, 0, 512, 320);
      ctx.strokeStyle = accent; ctx.lineWidth = 10; ctx.strokeRect(5, 5, 502, 310);

      // Header bar
      ctx.fillStyle = accent; ctx.fillRect(5, 5, 502, 50);
      ctx.fillStyle = '#050811'; ctx.font = 'bold 21px monospace';
      if (isTT) {
        const hdr = ttRecord ? `TIME TRIAL ${index + 1} · ${ttRecord.rank}-RANK` : `TIME TRIAL ${index + 1} · PAR ${parSec}s`;
        ctx.fillText(hdr, 20, 38);
      } else {
        ctx.fillText(medal ? `★ PRACTICE ${index + 1} · ${medal.toUpperCase()}` : `>_ PRACTICE ${index + 1} · ${unlocked ? 'LEARN' : 'PRO'}`, 20, 38);
      }

      // Prompt line
      ctx.fillStyle = isTT ? '#22d3ee' : '#10b981';
      ctx.font = 'bold 17px monospace';
      ctx.fillText(isTT ? `[CHRONO@${quest.node}]# --no-hints --speed-run` : `[root@${quest.node} ~]# ./practice_lab_${index + 1}.sh`, 22, 90);

      // Title
      ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 26px sans-serif';
      const words = quest.title.split(' ');
      let line = ''; let y = 138;
      for (const word of words) {
        const test = line ? `${line} ${word}` : word;
        if (ctx.measureText(test).width > 460) { ctx.fillText(line, 22, y); line = word; y += 32; }
        else line = test;
      }
      if (line) ctx.fillText(line, 22, y);

      // Telemetry / PB line
      if (isTT) {
        ctx.fillStyle = ttRecord ? '#fbbf24' : '#94a3b8';
        ctx.font = 'bold 19px monospace';
        ctx.fillText(
          ttRecord ? `PB: ${ttRecord.bestTimeSec.toFixed(1)}s  ·  ACC: ${ttRecord.bestAccuracy}%  ·  ${ttRecord.rank}-RANK` : `SPEED & ACCURACY TRIAL · PAR ${parSec}s`,
          22, 248
        );
      } else {
        ctx.fillStyle = '#94a3b8'; ctx.font = '19px monospace';
        ctx.fillText(`${quest.steps.length} Objectives · Hints Allowed · +${quest.xp} XP`, 22, 248);
      }

      ctx.fillStyle = accent; ctx.font = 'bold 19px monospace';
      ctx.fillText(
        unlocked
          ? (isTT ? 'CLICK OR [E] TO START STOPWATCH' : 'CLICK OR [E] TO PRACTICE LAB')
          : 'CLICK TO UNLOCK PRO TERMINAL',
        22, 290
      );

      return new THREE.CanvasTexture(c);
    }

    updateRoomBanner(room, wing, masteryMap = {}) {
      if (!this.chamber || !room) return;
      const { bannerCanvas, bannerCtx: ctx, bannerTex } = this.chamber;
      const total = room.questIds.length;
      const done = room.questIds.filter((id) => Boolean(masteryMap[id])).length;

      ctx.fillStyle = 'rgba(7, 11, 20, 0.94)'; ctx.fillRect(0, 0, bannerCanvas.width, bannerCanvas.height);
      ctx.strokeStyle = done === total ? '#d4af37' : wing.accentHex;
      ctx.lineWidth = 8; ctx.strokeRect(4, 4, bannerCanvas.width - 8, bannerCanvas.height - 8);

      ctx.fillStyle = done === total ? '#d4af37' : wing.accentHex;
      ctx.font = 'bold 26px monospace'; ctx.textAlign = 'center';
      ctx.fillText(`${wing.shortName.toUpperCase()}  ·  ${done}/${total} LABS MASTERED`, 512, 54);

      ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 44px sans-serif';
      ctx.fillText(room.title.toUpperCase(), 512, 116);

      ctx.fillStyle = '#cbd5e1'; ctx.font = '20px monospace';
      ctx.fillText('LEFT: PRACTICE TERMINAL (HINTS)   ·   RIGHT: CYAN TIME TRIAL (SPEED + ACCURACY)', 512, 164);
      bannerTex.needsUpdate = true;
    }

    buildSingleKiosk(quest, idx, wing, mode, x, z, medal, ttRecord, unlocked) {
      const isTT = mode === 'timetrial';
      let colHex = wing.accentColor;
      if (!unlocked) colHex = 0x64748b;
      else if (isTT) colHex = ttRecord?.rank === 'S' ? 0xd4af37 : 0x06b6d4;
      else if (medal) colHex = 0xd4af37;

      const built = this.models.createSculptedTerminalDesk(colHex, isTT);
      const kiosk = built.group;
      kiosk.position.set(x, 0, z);
      kiosk.rotation.y = Math.atan2(-x, -z);

      const screenTex = this.createTerminalScreenTexture(quest, idx, wing, medal, unlocked, mode, ttRecord);
      const screen = new THREE.Mesh(
        new THREE.PlaneGeometry(2.14, 1.34),
        new THREE.MeshBasicMaterial({ map: screenTex })
      );
      screen.position.z = 0.14;
      built.bezel.add(screen);

      // Hitbox
      const hit = new THREE.Mesh(
        new THREE.CylinderGeometry(1.25, 1.25, 3.0, 14),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hit.position.y = 1.5;
      hit.userData = {
        type: 'terminal',
        mode,
        questId: quest.id,
        wingId: wing.id,
        title: isTT ? `Time Trial ${idx + 1}: ${quest.title}` : `Practice ${idx + 1}: ${quest.title}`
      };
      kiosk.add(hit);

      this.chamber.terminalsGroup.add(kiosk);
      this.chamberTargets.push(hit);
      this.chamberTerminalRecords.push({
        quest, idx, wing, mode,
        bezelMat: built.bezelMat, padMat: built.padMat, screen, medal,
        ttKey: ttRecord ? `${ttRecord.bestTimeSec}-${ttRecord.bestAccuracy}` : null
      });
    }

    enterSubjectRoom(room, wing, masteryMap = {}, timeTrials = {}, isUnlockedFn = () => true) {
      if (!this.inChamber) {
        this.savedReturnPos.copy(this.player.pos);
        this.savedReturnYaw = this.player.yaw;
      }
      this.inChamber = true;
      if (this.palaceGroup) this.palaceGroup.visible = false;
      if (this.chamber?.group) this.chamber.group.visible = true;
      this.activeRoom = { room, wing };
      this.autoPan = false;
      this.viewMode = 'third';
      if (this.avatar) this.avatar.group.visible = true;

      while (this.chamber.terminalsGroup.children.length > 0) {
        this.chamber.terminalsGroup.remove(this.chamber.terminalsGroup.children[0]);
      }
      this.chamberTargets = [this.chamber.exitHit];
      this.chamberTerminalRecords = [];

      const accent = wing.accentColor;
      this.chamber.arenaRingMat.color.setHex(accent);
      this.chamber.arenaRingMat.emissive.setHex(accent);
      this.chamber.crystalMat.color.setHex(accent);
      this.chamber.crystalMat.emissive.setHex(accent);
      this.chamber.chamberLight.color.setHex(accent);

      this.updateRoomBanner(room, wing, masteryMap);
      this.populateRoomBiome(wing);

      const meta = window.ROOM_STATION_META || { floor1: [], floor2: [] };
      const bayAngles = [
        -Math.PI * 0.75, // Bay 0 (SW-W)
        -Math.PI * 0.5,  // Bay 1 (West)
        -Math.PI * 0.25, // Bay 2 (NW)
        0,               // Bay 3 (North)
        Math.PI * 0.25,  // Bay 4 (NE)
        Math.PI * 0.5,   // Bay 5 (East)
        Math.PI * 0.75,  // Bay 6 (SE)
        Math.PI          // Bay 7 (South - Return Portal on Floor 1, Boss on Floor 2!)
      ];

      const spawnGiantBay = (station, floorY) => {
        const ang = bayAngles[station.bay % 8];
        const r = 13.4;
        const bx = Math.sin(ang) * r;
        const bz = -Math.cos(ang) * r;

        const built = this.models.createGiantBetweenColumnTerminal(station.hex);
        const monolith = built.group;
        monolith.position.set(bx, floorY, bz);
        monolith.rotation.y = Math.atan2(-bx, -bz);

        const screenTex = this.createGiantStationScreenTexture(station, room);
        const screen = new THREE.Mesh(
          new THREE.PlaneGeometry(4.15, 2.48),
          new THREE.MeshBasicMaterial({ map: screenTex })
        );
        screen.position.set(0, 2.38, 0.06);
        monolith.add(screen);

        const hit = new THREE.Mesh(
          new THREE.BoxGeometry(4.5, 4.0, 2.2),
          new THREE.MeshBasicMaterial({ visible: false })
        );
        hit.position.set(0, 2.0, 0.5);
        hit.userData = {
          type: 'station',
          stationId: station.id,
          roomId: room.id,
          wingId: wing.id,
          title: station.title,
          order: station.order || station.badge,
          badge: station.badge,
          color: station.color,
          whatItDoes: station.whatItDoes || station.sub,
          whenToUse: station.whenToUse || '',
          whyItMatters: station.whyItMatters || ''
        };
        monolith.add(hit);

        this.chamber.terminalsGroup.add(monolith);
        this.chamberTargets.push(hit);

        // Floor 1 curved 3D fiber-optic power cable from central reactor to each Giant Terminal
        if (floorY === 0 && this.models) {
          const len = Math.hypot(bx, bz);
          const start = new THREE.Vector3((bx / len) * 2.1, 0.14, (bz / len) * 2.1);
          const end = new THREE.Vector3((bx / len) * (len - 1.2), 0.14, (bz / len) * (len - 1.2));
          this.chamber.terminalsGroup.add(this.models.createCurvedCable(start, end, station.hex, 0.055));
        }
      };

      // Spawn all 7 Giant Between-Column Terminals on Ground Floor (y = 0)
      meta.floor1.forEach((st) => spawnGiantBay(st, 0));
      // Spawn all 4 Giant Between-Column Terminals on Upper Mezzanine Floor 2 (y = 5.4m)
      meta.floor2.forEach((st) => spawnGiantBay(st, 5.4));

      this.portalCooldownUntil = performance.now() + 1800;
      this.player.pos.set(0, 0, -112.5);
      this.player.yaw = 0;
      this.player.facingYaw = 0;
      this.playWarpWhoosh();
      this.spawnDustRing(0, -112.5);
    }

    celebrateChamberMastery() {
      if (!this.chamber) return;
      this.chamber.arenaRingMat.color.setHex(0xd4af37);
      this.chamber.arenaRingMat.emissive.setHex(0xd4af37);
      this.chamber.crystalMat.color.setHex(0xd4af37);
      this.chamber.crystalMat.emissive.setHex(0xd4af37);
      this.chamber.chamberLight.color.setHex(0xd4af37);
      this.spawnDustRing(0, -120);
      this.avatar?.playAnim('ThumbsUp', 0.15);
      this.playQuestCompleteChime();
    }

    exitTrialChamber() {
      if (!this.inChamber) return;
      this.inChamber = false;
      if (this.chamber?.group) this.chamber.group.visible = false;
      if (this.palaceGroup) this.palaceGroup.visible = true;
      this.activeRoom = null;
      this.portalCooldownUntil = performance.now() + 2200;
      this.player.pos.copy(this.savedReturnPos);
      if (Math.abs(this.player.pos.x) > 9.5) this.player.pos.z *= 0.2;
      else if (Math.abs(this.player.pos.z) > 9.5) this.player.pos.x *= 0.2;
      this.player.yaw = this.savedReturnYaw;
      this.playWarpWhoosh();
      this.spawnDustRing(this.player.pos.x, this.player.pos.z);
    }

    updateMasteryVisuals(masteryMap, wingMastered, isUnlockedFn = () => true, timeTrials = {}) {
      // 1. Update Hallway Subject Stargates (turn Radiant Gold once all terminals in that room are mastered)
      this.portalRecords.forEach((rec) => {
        if (!rec.item.questIds) return;
        const allDone = rec.item.questIds.every((id) => Boolean(masteryMap[id]));
        if (allDone && !rec.mastered) {
          rec.mastered = true;
          if (rec.ringMat) {
            rec.ringMat.color.setHex(0xd4af37);
            rec.ringMat.emissive.setHex(0xd4af37);
          }
          if (rec.shaderMat?.uniforms?.uColor) {
            rec.shaderMat.uniforms.uColor.value.setHex(0xd4af37);
          }
          rec.sign.material.map = this.createPortalSignTexture(rec.item, rec.wing, 'ROOM');
          rec.sign.material.needsUpdate = true;
        }
      });

      // 2. Update Physical 3D Practice & Time Trial Monitors inside the active Subject Room
      if (this.inChamber && this.activeRoom) {
        this.updateRoomBanner(this.activeRoom.room, this.activeRoom.wing, masteryMap);
        this.chamberTerminalRecords.forEach((rec) => {
          const medal = masteryMap[rec.quest.id] || null;
          const ttRec = timeTrials[rec.quest.id] || null;
          const ttKey = ttRec ? `${ttRec.bestTimeSec}-${ttRec.bestAccuracy}` : null;
          if (medal !== rec.medal || ttKey !== rec.ttKey) {
            rec.medal = medal;
            rec.ttKey = ttKey;
            const isTT = rec.mode === 'timetrial';
            const colHex = isTT
              ? (ttRec?.rank === 'S' ? 0xd4af37 : 0x06b6d4)
              : (medal ? 0xd4af37 : rec.wing.accentColor);
            rec.bezelMat.color.setHex(colHex);
            rec.bezelMat.emissive.setHex(colHex);
            rec.padMat.color.setHex(colHex);
            rec.screen.material.map = this.createTerminalScreenTexture(
              rec.quest, rec.idx, rec.wing, medal, isUnlockedFn(rec.quest.id), rec.mode, ttRec
            );
            rec.screen.material.needsUpdate = true;
          }
        });
      }

      // 3. Unlock visible 3D Mastery Auras on your character!
      if (this.avatar?.masteryAuras) {
        this.avatar.masteryAuras.beginnerRing.visible = Boolean(wingMastered.beginner);
        this.avatar.masteryAuras.adeptCrown.visible = Boolean(wingMastered.adept);
        this.avatar.masteryAuras.expertOrbit.visible = Boolean(wingMastered.expert);
      }
    }

    buildAvatar() {
      const av = new THREE.Group();
      const bodyPivot = new THREE.Group();
      av.add(bodyPivot);

      const shadow = new THREE.Mesh(
        new THREE.CircleGeometry(0.65, 24),
        new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.48, depthWrite: false })
      );
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.y = 0.04;
      av.add(shadow);

      // Visible 3D Character Mastery Unlocks
      const beginnerRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.92, 0.04, 10, 36),
        new THREE.MeshBasicMaterial({ color: 0x10b981 })
      );
      beginnerRing.rotation.x = Math.PI / 2;
      beginnerRing.position.y = 0.12;
      beginnerRing.visible = false;
      av.add(beginnerRing);

      const adeptCrown = new THREE.Mesh(
        new THREE.TorusGeometry(0.42, 0.045, 10, 32),
        new THREE.MeshStandardMaterial({ color: 0xd4af37, emissive: 0xd4af37, emissiveIntensity: 0.9 })
      );
      adeptCrown.rotation.x = Math.PI / 2;
      adeptCrown.position.y = 2.65;
      adeptCrown.visible = false;
      bodyPivot.add(adeptCrown);

      const expertOrbit = new THREE.Mesh(
        new THREE.TorusGeometry(1.15, 0.04, 10, 36),
        new THREE.MeshStandardMaterial({ color: 0xee0000, emissive: 0xee0000, emissiveIntensity: 0.95 })
      );
      expertOrbit.rotation.x = Math.PI / 3;
      expertOrbit.position.y = 1.45;
      expertOrbit.visible = false;
      bodyPivot.add(expertOrbit);

      // Floating Overhead Rank Nameplate
      const npCanvas = document.createElement('canvas');
      npCanvas.width = 384; npCanvas.height = 80;
      const npCtx = npCanvas.getContext('2d');
      const npTex = new THREE.CanvasTexture(npCanvas);
      const nameplate = new THREE.Sprite(new THREE.SpriteMaterial({ map: npTex, transparent: true }));
      nameplate.position.set(0, 2.95, 0);
      nameplate.scale.set(2.3, 0.48, 1);
      av.add(nameplate);

      const updateNameplate = (rankTitle = 'Linux Newcomer', xp = 0) => {
        npCtx.clearRect(0, 0, 384, 80);
        npCtx.fillStyle = 'rgba(7, 11, 20, 0.85)';
        npCtx.fillRect(4, 8, 376, 64);
        npCtx.strokeStyle = '#10b981'; npCtx.lineWidth = 3; npCtx.strokeRect(4, 8, 376, 64);
        npCtx.fillStyle = '#f8fafc'; npCtx.font = 'bold 22px monospace'; npCtx.textAlign = 'center';
        npCtx.fillText(rankTitle.toUpperCase(), 192, 37);
        npCtx.fillStyle = '#d4af37'; npCtx.font = 'bold 18px monospace';
        npCtx.fillText(`${xp} XP  ·  RHEL 10 ARCHITECT`, 192, 62);
        npTex.needsUpdate = true;
      };
      updateNameplate('Linux Newcomer', 0);

      av.position.copy(this.player.pos);
      av.visible = true;
      this.scene.add(av);

      const avatarObj = {
        group: av, bodyPivot, shadow, updateNameplate,
        masteryAuras: { beginnerRing, adeptCrown, expertOrbit },
        actions: {}, activeAction: null, currentAnim: 'Idle',
        playAnim: (name, fade = 0.2) => {
          if (!avatarObj.actions[name] || avatarObj.currentAnim === name) return;
          const next = avatarObj.actions[name];
          if (avatarObj.activeAction) avatarObj.activeAction.fadeOut(fade);
          next.reset().fadeIn(fade).play();
          avatarObj.activeAction = next;
          avatarObj.currentAnim = name;
        }
      };
      this.avatar = avatarObj;

      // Load Real Skeletal Animated GLB Character (RobotExpressive.glb)!
      if (this.models) {
        this.models.loadGLB('assets/models/RobotExpressive.glb').then((gltf) => {
          const model = gltf.scene;
          model.scale.setScalar(0.5);
          model.rotation.y = Math.PI; // Model faces +Z by default, our character faces -Z
          model.traverse((n) => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } });
          bodyPivot.add(model);

          if (gltf.animations?.length) {
            const mixer = this.models.registerMixer(new THREE.AnimationMixer(model));
            gltf.animations.forEach((clip) => {
              const action = mixer.clipAction(clip);
              if (['Jump', 'ThumbsUp', 'Wave'].includes(clip.name)) {
                action.clampWhenFinished = true;
                action.loop = THREE.LoopOnce;
              }
              avatarObj.actions[clip.name] = action;
            });
            avatarObj.playAnim('Idle', 0);
          }
        }).catch((err) => console.warn('RobotExpressive load error:', err));
      }
    }

    setAvatarSkin(hexColor) {
      if (!this.avatar?.bodyPivot) return;
      this.avatar.bodyPivot.traverse((n) => {
        if (n.isMesh && n.material && n.material.color) {
          if (!n.userData._origColor) n.userData._origColor = n.material.color.clone();
          n.material = n.material.clone();
          if (!hexColor) {
            n.material.color.copy(n.userData._origColor);
          } else {
            n.material.color.copy(n.userData._origColor).lerp(new THREE.Color(hexColor), 0.42);
          }
        }
      });
    }

    spawnDustRing(x, z) {
      const mesh = new THREE.Mesh(
        new THREE.RingGeometry(0.22, 0.42, 24),
        new THREE.MeshBasicMaterial({ color: 0xd4af37, transparent: true, opacity: 0.65, side: THREE.DoubleSide })
      );
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(x, 0.05, z);
      this.scene.add(mesh);
      this.dustRings.push({ mesh, age: 0 });
    }

    clampToHallways(x, z) {
      if (this.inArcade) {
        const cz = window.ARCADE_CENTER_Z || -240;
        const dx = x; const dz = z - cz;
        const r = Math.hypot(dx, dz);
        // Central arcade pedestal collider at (0, cz - 1.5)
        const pdx = x; const pdz = z - (cz - 1.5);
        const pr = Math.hypot(pdx, pdz);
        if (pr < 2.1 && pr > 0.001) {
          return { x: (pdx / pr) * 2.1, z: (cz - 1.5) + (pdz / pr) * 2.1 };
        }
        if (r <= 13.8) return { x, z };
        return { x: (dx / r) * 13.8, z: cz + (dz / r) * 13.8 };
      }
      if (this.inChamber) {
        const dx = x; const dz = z + 120;
        const r = Math.hypot(dx, dz);
        // Explicit center pedestal collider (r = 2.3m on Ground Floor)
        if (this.player.pos.y < 2.2 && r < 2.35 && r > 0.001) {
          return { x: (dx / r) * 2.35, z: -120 + (dz / r) * 2.35 };
        }
        if (r <= 13.4) return { x, z };
        return { x: (dx / r) * 13.4, z: -120 + (dz / r) * 13.4 };
      }
      // Explicit Rotunda center pedestal collider (r = 2.8m)
      const rRot = Math.hypot(x, z);
      if (rRot < 2.85 && rRot > 0.001) {
        return { x: (x / rRot) * 2.85, z: (z / rRot) * 2.85 };
      }
      const inRotunda = rRot <= 9.0;
      const inNS = Math.abs(x) <= 4.5 && Math.abs(z) <= 45.2;
      const inEW = Math.abs(z) <= 4.5 && Math.abs(x) <= 45.2;
      if (inRotunda || inNS || inEW) return { x, z };
      if (Math.abs(x) > Math.abs(z)) {
        return { x: Math.max(-45.2, Math.min(45.2, x)), z: Math.max(-4.5, Math.min(4.5, z)) };
      }
      return { x: Math.max(-4.5, Math.min(4.5, x)), z: Math.max(-45.2, Math.min(45.2, z)) };
    }

    createSoftOrbTexture() {
      if (this._orbTex) return this._orbTex;
      const c = document.createElement('canvas');
      c.width = 64; c.height = 64;
      const ctx = c.getContext('2d');
      const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.35, 'rgba(255,255,255,0.65)');
      g.addColorStop(0.75, 'rgba(255,255,255,0.12)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 64, 64);
      this._orbTex = new THREE.CanvasTexture(c);
      return this._orbTex;
    }

    buildAmbientParticles() {
      const count = 180;
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 90;
        pos[i * 3 + 1] = 0.6 + Math.random() * 12;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 90;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      this.particles = new THREE.Points(geo, new THREE.PointsMaterial({
        color: 0xd4af37,
        map: this.createSoftOrbTexture(),
        size: 0.14,
        transparent: true,
        opacity: 0.5,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      }));
      this.scene.add(this.particles);
    }

    setupGamepadAndWebXR() {
      if (typeof window.StudiosInput === 'undefined') return;
      try {
        this.xboxController = new window.StudiosInput.XboxController({
          deadzone: 0.18, enableHaptics: true, showHud: false, studioName: 'RHEL 10 Portal Vault'
        });
      } catch (_) {}
    }

    pollXboxController(dt) {
      if (!this.xboxController) return;
      this.xboxController.poll();
      if (!this.xboxController.isConnected) return;

      // Left Stick: Hallway & Arcade Movement
      const lx = this.xboxController.axes.leftStickX;
      const ly = this.xboxController.axes.leftStickY;
      this.keys.KeyA = lx < -0.15; this.keys.KeyD = lx > 0.15;
      this.keys.KeyW = ly < -0.15; this.keys.KeyS = ly > 0.15;
      if (Math.abs(lx) > 0.15 || Math.abs(ly) > 0.15) {
        if (this.viewMode === 'director') {
          this.viewMode = 'third';
          if (this.avatar) this.avatar.group.visible = true;
        }
        this.autoPan = false;
        this.camLerp.active = false;
      }

      // Right Stick: Camera Look Yaw & Pitch (3D ROM Studio parity)
      const rx = this.xboxController.axes.rightStickX;
      const ry = this.xboxController.axes.rightStickY;
      if (Math.abs(rx) > 0.10) { this.player.yaw -= rx * 1.8 * dt; this.autoPan = false; }
      if (Math.abs(ry) > 0.10) {
        this.player.pitch = Math.max(-0.6, Math.min(0.6, this.player.pitch - ry * 1.2 * dt));
        this.autoPan = false;
      }

      // Triggers: LT = Sprint, RT = Jump
      this.keys.ShiftLeft = this.xboxController.btnLT > 0.2;
      if (this.xboxController.justRT) { this.triggerJump(); this.xboxController.pulseHaptic(0.3, 0.4, 100); }

      // A: Interact / Open Nearest Portal or Arcade Cabinet
      if (this.xboxController.justA && this.nearTarget) {
        this.playSelectChime();
        this.onSelect(this.nearTarget);
        this.xboxController.pulseHaptic(0.35, 0.5, 120);
      }

      // B: Close Arcade Modal, Exit Wing/Chamber, or Return to Rotunda
      if (this.xboxController.justB) {
        if (window.rhcsaArcadeWing?.activeId) {
          window.rhcsaArcadeWing.closeCabinet();
        } else if (this.inArcade) {
          this.exitArcadeWing();
        } else if (this.inChamber) {
          this.exitTrialChamber();
        } else {
          this.focusPreset('rotunda');
        }
        this.xboxController.pulseHaptic(0.25, 0.3, 90);
      }

      // X: Toggle Auto-Pan | Y: Toggle Grand Tour
      if (this.xboxController.justX) {
        this.toggleAutoPan();
        this.xboxController.pulseHaptic(0.2, 0.3, 80);
      }
      if (this.xboxController.justY) {
        this.toggleGrandTour();
        this.xboxController.pulseHaptic(0.25, 0.3, 100);
      }

      // LB / RB: Cycle Previous / Next Wing
      if (this.xboxController.justLB) {
        this.panPrevRoom();
        this.xboxController.pulseHaptic(0.2, 0.2, 80);
      }
      if (this.xboxController.justRB) {
        this.panNextRoom();
        this.xboxController.pulseHaptic(0.2, 0.2, 80);
      }

      // D-Pad: Quick Jump to Wings (Up=Beginner, Right=Adept, Down=Expert, Left=Exam)
      if (this.xboxController.justDpadUp) {
        this.focusPreset('beginner');
        this.xboxController.pulseHaptic(0.3, 0.4, 100);
      } else if (this.xboxController.justDpadRight) {
        this.focusPreset('adept');
        this.xboxController.pulseHaptic(0.3, 0.4, 100);
      } else if (this.xboxController.justDpadDown) {
        this.focusPreset('expert');
        this.xboxController.pulseHaptic(0.3, 0.4, 100);
      } else if (this.xboxController.justDpadLeft) {
        this.focusPreset('exam-sim');
        this.xboxController.pulseHaptic(0.3, 0.4, 100);
      }

      // Back / View: Reset to Rotunda
      if (this.xboxController.justBack) {
        this.focusPreset('rotunda');
      }
    }

    initAudio() {
      if (this.audioCtx) return;
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) this.audioCtx = new Ctx();
    }

    toggleAudio() {
      this.audioEnabled = !this.audioEnabled;
      if (this.audioEnabled) {
        this.initAudio();
        if (this.audioCtx?.state === 'suspended') this.audioCtx.resume().catch(() => {});
        this.playSelectChime();
      }
      return this.audioEnabled;
    }

    playTone(f1, f2, dur, vol = 0.06, type = 'sine') {
      if (!this.audioEnabled || !this.audioCtx) return;
      try {
        if (this.audioCtx.state === 'suspended') this.audioCtx.resume();
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(f1, this.audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(f2, this.audioCtx.currentTime + dur);
        gain.gain.setValueAtTime(vol, this.audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + dur);
        osc.connect(gain); gain.connect(this.audioCtx.destination);
        osc.start(); osc.stop(this.audioCtx.currentTime + dur + 0.01);
      } catch (_) {}
    }

    playSelectChime() { this.playTone(660, 1180, 0.14, 0.05, 'triangle'); }
    playWarpWhoosh() { this.playTone(160, 620, 0.28, 0.05, 'sine'); }
    playQuestCompleteChime() {
      this.playTone(587.33, 880, 0.24, 0.08);
      setTimeout(() => this.playTone(880, 1174.66, 0.3, 0.07), 120);
    }

    panPrevRoom() {
      const idx = this.roomKeys.indexOf(this.currentRoomKey);
      const nextKey = this.roomKeys[(idx - 1 + this.roomKeys.length) % this.roomKeys.length];
      this.focusPreset(nextKey);
      return nextKey;
    }

    panNextRoom() {
      const idx = this.roomKeys.indexOf(this.currentRoomKey);
      const nextKey = this.roomKeys[(idx + 1) % this.roomKeys.length];
      this.focusPreset(nextKey);
      return nextKey;
    }

    enterArcadeWing() {
      if (!window.rhcsaArcadeWing) return;
      window.rhcsaArcadeWing.buildArcadeRoom(this);
      if (!this.inArcade && !this.inChamber) {
        this.savedReturnPos.copy(this.player.pos);
        this.savedReturnYaw = this.player.yaw;
      }
      this.inChamber = false;
      this.inArcade = true;
      this.currentRoomKey = 'arcade';
      if (this.palaceGroup) this.palaceGroup.visible = false;
      if (this.chamber?.group) this.chamber.group.visible = false;
      if (window.rhcsaArcadeWing.group) window.rhcsaArcadeWing.group.visible = true;

      const cz = window.ARCADE_CENTER_Z || -240;
      this.portalCooldownUntil = performance.now() + 2200;
      this.player.pos.set(0, 0, cz + 7.2);
      this.player.yaw = 0;
      this.player.facingYaw = 0;
      this.viewMode = 'third';
      this.camLerp.active = false;
      this.autoPan = false;
      if (this.avatar) this.avatar.group.visible = true;
      this.playWarpWhoosh();
      this.onRoomChange('arcade');
      this.onToast('Welcome to Wing 5: Linux Arcade! Walk up to any cabinet & press [E] or click to play.');
    }

    exitArcadeWing() {
      this.inArcade = false;
      if (window.rhcsaArcadeWing?.group) window.rhcsaArcadeWing.group.visible = false;
      if (this.palaceGroup) this.palaceGroup.visible = true;
      this.currentRoomKey = 'rotunda';
      this.portalCooldownUntil = performance.now() + 2200;
      this.player.pos.set(0, 0, 5.5);
      this.player.yaw = 0;
      this.player.facingYaw = 0;
      this.viewMode = 'third';
      this.camLerp.active = false;
      this.playWarpWhoosh();
      this.onRoomChange('rotunda');
      this.onToast('Returned to Central Rotunda.');
    }

    focusPreset(key) {
      if (key === 'arcade') {
        this.enterArcadeWing();
        return;
      }
      if (this.inArcade) {
        this.inArcade = false;
        if (window.rhcsaArcadeWing?.group) window.rhcsaArcadeWing.group.visible = false;
        if (this.palaceGroup) this.palaceGroup.visible = true;
      }
      if (this.inChamber) {
        this.inChamber = false;
        if (this.chamber?.group) this.chamber.group.visible = false;
        if (this.palaceGroup) this.palaceGroup.visible = true;
      }
      const resolved = this.cameraPresets[key]
        ? key
        : (this.wings.find((w) => w.key === key)?.id || 'rotunda');
      const preset = this.cameraPresets[resolved];
      if (!preset) return;

      this.currentRoomKey = resolved;
      this.autoPan = false;

      const spawnMap = {
        rotunda:    { pos: [0, 0, 5.5],   yaw: 0 },
        beginner:   { pos: [0, 0, -11.5], yaw: 0 },
        adept:      { pos: [11.5, 0, 0],  yaw: -Math.PI / 2 },
        expert:     { pos: [0, 0, 11.5],  yaw: Math.PI },
        'exam-sim': { pos: [-11.5, 0, 0], yaw: Math.PI / 2 }
      };

      if (resolved === 'drone') {
        this.viewMode = 'director';
        this.camLerp.active = true;
        this.camLerp.pos.copy(preset.pos);
        this.camLerp.target.copy(preset.target);
        this.camLerp.fov = preset.fov;
      } else if (spawnMap[resolved]) {
        const sp = spawnMap[resolved];
        this.portalCooldownUntil = performance.now() + 1200;
        this.player.pos.set(sp.pos[0], sp.pos[1], sp.pos[2]);
        this.player.yaw = sp.yaw;
        this.player.facingYaw = sp.yaw;
        this.viewMode = 'third';
        this.camLerp.active = false;
        if (this.avatar) this.avatar.group.visible = true;
        this.spawnDustRing(sp.pos[0], sp.pos[2]);
      }

      this.playWarpWhoosh();
      this.onRoomChange(resolved);
      const wing = this.wings.find((w) => w.id === resolved);
      if (wing) this.onToast(`Teleported to ${wing.title} — walk into any portal!`);
    }

    toggleAutoPan() {
      this.autoPan = !this.autoPan;
      if (this.autoPan) this.viewMode = 'director';
      else this.viewMode = 'third';
      return this.autoPan;
    }

    toggleGrandTour() {
      this.tourActive = !this.tourActive;
      if (this.tourTimer) clearInterval(this.tourTimer);
      if (this.tourActive) {
        this.tourIdx = 0;
        const step = () => { this.focusPreset(this.roomKeys[this.tourIdx % this.roomKeys.length]); this.tourIdx++; };
        step();
        this.tourTimer = setInterval(step, 4800);
      }
      return this.tourActive;
    }

    toggleViewMode() {
      this.autoPan = false;
      this.camLerp.active = false;
      if (this.viewMode === 'third') {
        this.viewMode = 'first';
        if (this.avatar) this.avatar.group.visible = false;
      } else {
        this.viewMode = 'third';
        if (this.avatar) this.avatar.group.visible = true;
      }
      return this.viewMode;
    }

    triggerJump() {
      if (!this.player.onGround) return;
      this.player.vel.y = 6.8;
      this.player.onGround = false;
      this.player.jumpSquash = 1.24;
      this.playTone(220, 480, 0.14, 0.05, 'triangle');
    }

    setPaused(isPaused) { this.paused = isPaused; }

    bindEvents() {
      const dom = this.renderer.domElement;
      window.addEventListener('resize', () => {
        const w = this.container.clientWidth || window.innerWidth;
        const h = this.container.clientHeight || window.innerHeight;
        this.camera.aspect = w / h;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(w, h);
      });

      window.addEventListener('keydown', (e) => {
        if (document.activeElement && ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
        this.keys[e.code] = true;
        if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
          if (this.viewMode === 'director') {
            this.viewMode = 'third';
            if (this.avatar) this.avatar.group.visible = true;
          }
          this.autoPan = false;
          this.camLerp.active = false;
        }
        if (e.code === 'Space' && !this.paused) { e.preventDefault(); this.triggerJump(); }
        if (e.code === 'KeyE' && this.nearTarget && !this.paused) { this.playSelectChime(); this.onSelect(this.nearTarget); }
        if (e.code === 'KeyV' && !this.paused) { this.toggleViewMode(); }
        if (e.code === 'KeyP' && !this.paused) { this.toggleAutoPan(); }
        if (e.code === 'KeyT' && !this.paused) { this.toggleGrandTour(); }
        if (e.key === '[') this.panPrevRoom();
        if (e.key === ']') this.panNextRoom();
        if (!this.paused) {
          switch (e.code) {
            case 'Digit0': this.focusPreset('rotunda'); break;
            case 'Digit1': this.focusPreset('beginner'); break;
            case 'Digit2': this.focusPreset('adept'); break;
            case 'Digit3': this.focusPreset('expert'); break;
            case 'Digit4': this.focusPreset('exam-sim'); break;
            case 'Digit5': this.focusPreset('arcade'); break;
            case 'Digit9': this.focusPreset('drone'); break;
          }
        }
      });

      // Scroll-Wheel FOV Zoom (3D ROM Studio parity: 30-75 deg)
      dom.addEventListener('wheel', (e) => {
        if (this.paused) return;
        this.camera.fov = Math.max(30, Math.min(75, this.camera.fov + (e.deltaY > 0 ? 3 : -3)));
        this.camera.updateProjectionMatrix();
        this.onToast(`FOV ${Math.round(this.camera.fov)}`);
      }, { passive: true });

      window.addEventListener('keyup', (e) => { this.keys[e.code] = false; });

      dom.addEventListener('mousedown', (e) => {
        this.drag = { active: true, x: e.clientX, y: e.clientY, moved: false };
      });

      // Touch drag-to-look on 3D canvas for mobile phones & tablets
      let touchLook = null;
      dom.addEventListener('touchstart', (e) => {
        if (this.paused || e.touches.length !== 1) return;
        const t = e.touches[0];
        touchLook = { id: t.identifier, x: t.clientX, y: t.clientY };
      }, { passive: true });
      dom.addEventListener('touchmove', (e) => {
        if (!touchLook || this.paused) return;
        for (let i = 0; i < e.touches.length; i++) {
          const t = e.touches[i];
          if (t.identifier === touchLook.id) {
            const dx = t.clientX - touchLook.x;
            const dy = t.clientY - touchLook.y;
            touchLook.x = t.clientX;
            touchLook.y = t.clientY;
            this.player.yaw -= dx * 0.0055;
            this.player.pitch = Math.max(-0.55, Math.min(0.45, this.player.pitch - dy * 0.004));
            if (this.viewMode === 'director') {
              this.autoPan = false; this.camLerp.active = false; this.viewMode = 'third';
              if (this.avatar) this.avatar.group.visible = true;
            }
            break;
          }
        }
      }, { passive: true });
      dom.addEventListener('touchend', () => { touchLook = null; }, { passive: true });

      window.addEventListener('mousemove', (e) => {
        const rect = dom.getBoundingClientRect();
        this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

        if (this.drag.active) {
          const dx = e.clientX - this.drag.x;
          const dy = e.clientY - this.drag.y;
          if (Math.abs(dx) + Math.abs(dy) > 4) this.drag.moved = true;
          this.drag.x = e.clientX; this.drag.y = e.clientY;
          this.lastDragAt = performance.now();
          this.player.yaw -= dx * 0.0045;
          this.player.pitch = Math.max(-0.55, Math.min(0.45, this.player.pitch - dy * 0.0035));
          if (this.viewMode === 'director') {
            this.autoPan = false; this.camLerp.active = false; this.viewMode = 'third';
            if (this.avatar) this.avatar.group.visible = true;
          }
        } else if (!this.paused) {
          const activeList = this.inArcade ? (window.rhcsaArcadeWing?.targets || []) : (this.inChamber ? this.chamberTargets : this.interactiveTargets);
          this.raycaster.setFromCamera(this.mouse, this.camera);
          const hits = this.raycaster.intersectObjects(activeList, true);
          dom.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
        }
      });

      window.addEventListener('mouseup', () => {
        if (this.drag.active && !this.drag.moved && !this.paused) {
          const activeList = this.inArcade ? (window.rhcsaArcadeWing?.targets || []) : (this.inChamber ? this.chamberTargets : this.interactiveTargets);
          this.raycaster.setFromCamera(this.mouse, this.camera);
          const hits = this.raycaster.intersectObjects(activeList, true);
          if (hits.length > 0 && hits[0].object?.userData?.type) {
            this.playSelectChime();
            this.onSelect(hits[0].object.userData);
          }
        }
        this.drag.active = false;
      });
    }

    updateMovement(dt) {
      if (this.viewMode === 'director') {
        if (this.autoPan) {
          const t = performance.now() * 0.0002;
          this.camera.position.set(Math.sin(t) * 14, 5.4 + Math.sin(t * 2) * 0.35, Math.cos(t) * 14);
          this.camera.lookAt(0, 2.3, 0);
        } else if (this.camLerp.active) {
          this.camera.position.lerp(this.camLerp.pos, Math.min(1, dt * 4.5));
          this.camLerp.currentLook.lerp(this.camLerp.target, Math.min(1, dt * 5.0));
          this.camera.lookAt(this.camLerp.currentLook);
        }
        return;
      }

      const sprint = this.keys.ShiftLeft || this.keys.ShiftRight;
      const speed = sprint ? 15.0 : 8.8;

      // Pure WASD / Arrow directional movement (camera stays steady unless you drag the mouse)
      const forward = new THREE.Vector3(-Math.sin(this.player.yaw), 0, -Math.cos(this.player.yaw));
      const right = new THREE.Vector3(Math.cos(this.player.yaw), 0, -Math.sin(this.player.yaw));
      let mx = 0; let mz = 0;
      if (this.keys.KeyW || this.keys.ArrowUp) { mx += forward.x; mz += forward.z; }
      if (this.keys.KeyS || this.keys.ArrowDown) { mx -= forward.x; mz -= forward.z; }
      if (this.keys.KeyD || this.keys.ArrowRight) { mx += right.x; mz += right.z; }
      if (this.keys.KeyA || this.keys.ArrowLeft) { mx -= right.x; mz -= right.z; }

      const len = Math.hypot(mx, mz);
      if (len > 0.01) {
        const nextPos = this.clampToHallways(
          this.player.pos.x + (mx / len) * speed * dt,
          this.player.pos.z + (mz / len) * speed * dt
        );
        this.player.pos.x = nextPos.x;
        this.player.pos.z = nextPos.z;
        this.player.stridePhase += dt * (sprint ? 15 : 10);

        const targetFacing = Math.atan2(-mx, -mz);
        let diff = targetFacing - this.player.facingYaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.player.facingYaw += diff * Math.min(1, dt * 12);
        this.player.bankAngle += (Math.max(-0.14, Math.min(0.14, -diff * 0.2)) - this.player.bankAngle) * Math.min(1, dt * 10);

        const now = performance.now();
        if (this.player.onGround && now - this.lastStepAt > (sprint ? 250 : 390)) {
          this.lastStepAt = now;
          this.playTone(95, 45, 0.07, 0.04);
        }
      } else {
        this.player.bankAngle += (0 - this.player.bankAngle) * Math.min(1, dt * 8);
      }

      const groundY = this.getChamberFloorY(this.player.pos.x, this.player.pos.z);
      if (this.player.onGround) {
        // Smoothly climb/descend stairs or stay on Mezzanine Balcony
        this.player.pos.y += (groundY - this.player.pos.y) * Math.min(1, dt * 16);
      } else {
        this.player.vel.y -= 19.0 * dt;
        this.player.pos.y += this.player.vel.y * dt;
        if (this.player.pos.y <= groundY) {
          this.player.pos.y = groundY; this.player.vel.y = 0; this.player.onGround = true;
          this.player.jumpSquash = 0.82;
          this.spawnDustRing(this.player.pos.x, this.player.pos.z);
        }
      }
      this.player.jumpSquash += (1 - this.player.jumpSquash) * Math.min(1, dt * 10);

      for (let i = this.dustRings.length - 1; i >= 0; i--) {
        const d = this.dustRings[i];
        d.age += dt;
        const s = 1 + d.age * 4.5;
        d.mesh.scale.set(s, s, 1);
        d.mesh.material.opacity = Math.max(0, 0.65 - d.age * 1.4);
        if (d.age > 0.5) { this.scene.remove(d.mesh); this.dustRings.splice(i, 1); }
      }

      if (this.avatar) {
        this.avatar.group.position.copy(this.player.pos);
        this.avatar.bodyPivot.rotation.y = this.player.facingYaw;
        this.avatar.bodyPivot.rotation.z = this.player.bankAngle;
        this.avatar.bodyPivot.scale.set(1, this.player.jumpSquash, 1);

        // Drive Real Skeletal GLB Animations (Jump / Running / Walking / Idle)
        if (!this.player.onGround) {
          this.avatar.playAnim('Jump', 0.12);
        } else if (len > 0.01) {
          this.avatar.playAnim(sprint ? 'Running' : 'Walking', 0.18);
        } else {
          this.avatar.playAnim('Idle', 0.22);
        }

        this.avatar.shadow.position.y = -this.player.pos.y + 0.04;
        if (this.avatar.masteryAuras.expertOrbit.visible) {
          this.avatar.masteryAuras.expertOrbit.rotation.z += dt * 1.6;
        }
      }

      const targetFov = sprint && len > 0.01 ? 68 : 62;
      this.camera.fov += (targetFov - this.camera.fov) * Math.min(1, dt * 6);
      this.camera.updateProjectionMatrix();

      if (this.viewMode === 'third') {
        // Spring-arm wall-safe 3rd-person camera (zoomed out slightly for broader character + room framing)
        const maxCamDist = (this.inChamber || this.inArcade) ? 4.45 : 3.45;
        const dirX = Math.sin(this.player.yaw);
        const dirZ = Math.cos(this.player.yaw);
        let safeDist = maxCamDist;

        // Step along camera ray to find furthest wall-safe distance with 0.85m wall clearance
        for (let d = 0.6; d <= maxCamDist; d += 0.25) {
          const tx = this.player.pos.x + dirX * d;
          const tz = this.player.pos.z + dirZ * d;
          let inside = false;
          if (this.inArcade) {
            const cz = window.ARCADE_CENTER_Z || -240;
            inside = Math.hypot(tx, tz - cz) <= 13.0;
          } else if (this.inChamber) {
            inside = Math.hypot(tx, tz + 120) <= 12.6;
          } else {
            const rRot = Math.hypot(tx, tz);
            inside = (rRot <= 8.5) || (Math.abs(tx) <= 3.7 && Math.abs(tz) <= 44.2) || (Math.abs(tz) <= 3.7 && Math.abs(tx) <= 44.2);
          }
          if (!inside) {
            safeDist = Math.max(0.55, d - 0.35);
            break;
          }
        }

        const rawCam = new THREE.Vector3(
          this.player.pos.x + dirX * safeDist,
          Math.max(1.45, Math.min((this.inChamber || this.inArcade) ? 10.8 : 4.8, this.player.pos.y + 2.38 - this.player.pitch * 1.4)),
          this.player.pos.z + dirZ * safeDist
        );
        this.camera.position.lerp(rawCam, Math.min(1, dt * 16));
        const lookAhead = (this.inChamber || this.inArcade) ? 3.0 : 4.2;
        this.camera.lookAt(
          this.player.pos.x - dirX * lookAhead,
          this.player.pos.y + 1.65 + Math.sin(this.player.pitch) * 2.4,
          this.player.pos.z - dirZ * lookAhead
        );
      } else {
        this.camera.position.set(this.player.pos.x, this.player.pos.y + 2.05, this.player.pos.z);
        this.camera.lookAt(
          this.player.pos.x - Math.sin(this.player.yaw) * 10,
          this.player.pos.y + 2.05 + Math.sin(this.player.pitch) * 10,
          this.player.pos.z - Math.cos(this.player.yaw) * 10
        );
      }

      // Floor-Safe 3D Proximity Check (3D_PORTAL_ARCHITECTURE.md: Math.abs(playerY - targetY) < 2.6 + 2.4s cooldown)
      const activeList = this.inArcade ? (window.rhcsaArcadeWing?.targets || []) : (this.inChamber ? this.chamberTargets : this.interactiveTargets);
      let closest = null;
      let minDist = 6.2;
      const wp = new THREE.Vector3();
      const now = performance.now();

      for (const obj of activeList) {
        obj.getWorldPosition(wp);
        const targetBaseY = Math.max(0, wp.y - 1.9);
        if (Math.abs(this.player.pos.y - targetBaseY) > 2.6) continue;
        const dXZ = Math.hypot(this.player.pos.x - wp.x, this.player.pos.z - wp.z);
        const isWalkThrough = ['room', 'exam', 'exit_room', 'arcade_portal', 'exit_arcade'].includes(obj.userData?.type);
        if (isWalkThrough && dXZ < 1.85 && now > this.portalCooldownUntil) {
          this.portalCooldownUntil = now + 2400;
          this.onSelect(obj.userData);
          return;
        }
        if (dXZ < minDist) { minDist = dXZ; closest = obj.userData; }
      }
      if ((closest?.title || null) !== (this.nearTarget?.title || null)) {
        this.nearTarget = closest;
        this.onNearChange(closest);
      }
    }

    animate() {
      requestAnimationFrame(() => this.animate());
      if (this.paused) return;

      const dt = Math.min(0.05, this.clock.getDelta());
      const elapsed = this.clock.elapsedTime;

      this.animatedMeshes.forEach((item, idx) => {
        if (item.type === 'vortex') {
          item.mesh.rotation.z -= dt * 1.45;
        } else if (item.type === 'gyro') {
          item.mesh.rotation.z += dt * (item.speed || 0.7);
          if (item.shaderMat?.uniforms?.uTime) {
            item.shaderMat.uniforms.uTime.value = elapsed;
          }
        } else {
          item.mesh.rotation.y += dt * 0.55;
          item.mesh.position.y = item.baseY + Math.sin(elapsed * 1.7 + idx) * 0.14;
        }
      });
      if (this.telemetryBoard?.mesh) this.telemetryBoard.mesh.rotation.y += dt * 0.08;
      if (this.particles) this.particles.rotation.y += dt * 0.02;

      // Animate Living Subject Room Atmosphere & Biomes
      if (this.inChamber && this.chamber) {
        if (this.chamber.skyRing1) this.chamber.skyRing1.rotation.z += dt * 0.35;
        if (this.chamber.skyRing2) this.chamber.skyRing2.rotation.z -= dt * 0.25;
        if (this.chamber.chamberMotes) {
          const posArr = this.chamber.chamberMotes.geometry.attributes.position.array;
          for (let i = 1; i < posArr.length; i += 3) {
            posArr[i] += dt * 1.15;
            if (posArr[i] > 11.2) posArr[i] = 0.2;
          }
          this.chamber.chamberMotes.geometry.attributes.position.needsUpdate = true;
          this.chamber.chamberMotes.rotation.y += dt * 0.08;
        }
        (this.chamber.biomeAnimItems || []).forEach((b) => {
          if (b.kind === 'spinY') b.mesh.rotation.y += dt * b.speed;
          else if (b.kind === 'tumble') { b.mesh.rotation.x += dt * b.speed; b.mesh.rotation.y += dt * b.speed * 0.7; }
          else if (b.kind === 'blink') b.mesh.visible = Math.sin(elapsed * 4.5 + b.phase) > -0.35;
        });
      }

      if (this.inArcade && window.rhcsaArcadeWing) {
        window.rhcsaArcadeWing.updateAnim(dt, elapsed);
      }

      if (this.models) this.models.updateMixers(dt);

      // Animate Soaring GLB Creatures in the Beginner Conservatory
      if (this.flyingCreatures.length) {
        this.flyingCreatures.forEach((fc) => {
          const a = elapsed * fc.speed + fc.phase;
          const x = Math.cos(a) * fc.radius;
          const z = Math.sin(a) * fc.radius;
          fc.mesh.position.set(x, fc.height + Math.sin(elapsed * 1.8 + fc.phase) * 0.45, z);
          fc.mesh.rotation.y = -a + (fc.speed > 0 ? 0 : Math.PI);
        });
      }

      this.pollXboxController(dt);
      this.updateMovement(dt);
      this.renderer.render(this.scene, this.camera);
    }
  }

  window.Rhel10StudioScene = Rhel10StudioScene;
})();
