/**
 * 🎮 STUDIOS INPUT: META QUEST 3 (WebXR) & XBOX CONTROLLER ENGINE
 * ============================================================================
 * Unified Next-Gen Input and WebXR VR Subsystem for Antigravity Studios:
 * - Meta Quest 3 & WebXR Touch Plus Controllers (6DoF Headset, Laser Pointers,
 *   Thumbstick Locomotion, Snap-Turn, Haptic Pulses)
 * - Xbox One / Series X|S / Elite & Standard Gamepads (Left/Right Analog Sticks,
 *   Analog Deadzones, D-Pad, Face Buttons, Bumpers, Triggers, Dual-Rumble Haptics)
 * - Onscreen High-Gloss Obsidian Controller & VR Status HUD with Live Input Feedback
 * ============================================================================
 */

(function (root, factory) {
  if (typeof define === 'function' && define.amd) {
    define([], factory);
  } else if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.StudiosInput = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {

  /* =========================================================================
     1. XBOX CONTROLLER MANAGER
     ========================================================================= */

  class StudiosXboxController {
    constructor(options = {}) {
      this.options = Object.assign({
        deadzone: 0.18,
        enableHaptics: true,
        showHud: true,
        onButtonPress: null,
        onAxisChange: null,
        studioName: 'Studio'
      }, options);

      this.gamepadIndex = null;
      this.isConnected = false;
      this.gamepadId = '';
      
      // Button states: index -> { pressed: bool, justPressed: bool, justReleased: bool, value: float }
      this.buttons = [];
      for (let i = 0; i < 20; i++) {
        this.buttons.push({ pressed: false, justPressed: false, justReleased: false, value: 0 });
      }

      // Stick Axes (after deadzone normalization)
      this.axes = {
        leftStickX: 0,
        leftStickY: 0,
        rightStickX: 0,
        rightStickY: 0
      };

      // Raw axes
      this.rawAxes = [0, 0, 0, 0];

      // HUD element
      this.hudElement = null;

      this.initEvents();
      if (this.options.showHud) {
        this.createHud();
      }
    }

    initEvents() {
      window.addEventListener('gamepadconnected', (e) => {
        const gp = e.gamepad;
        if (this.isXboxOrStandardGamepad(gp)) {
          this.gamepadIndex = gp.index;
          this.isConnected = true;
          this.gamepadId = gp.id;
          console.log(`[StudiosInput] 🎮 Gamepad connected at index ${gp.index}: ${gp.id}`);
          this.updateHudState(true);
          this.pulseHaptic(0.2, 0.4, 150);
        }
      });

      window.addEventListener('gamepaddisconnected', (e) => {
        if (e.gamepad.index === this.gamepadIndex) {
          console.log(`[StudiosInput] 🎮 Gamepad disconnected at index ${this.gamepadIndex}`);
          this.isConnected = false;
          this.gamepadIndex = null;
          this.updateHudState(false);
        }
      });
    }

    isXboxOrStandardGamepad(gp) {
      if (!gp) return false;
      const id = (gp.id || '').toLowerCase();
      // True if standard mapping or typical Xbox / generic controller
      return gp.mapping === 'standard' || 
             id.includes('xbox') || 
             id.includes('x-box') || 
             id.includes('045e') || 
             id.includes('controller') || 
             id.includes('gamepad');
    }

    poll() {
      if (typeof navigator.getGamepads !== 'function') return false;

      const gamepads = navigator.getGamepads();
      let activeGp = null;

      // Check current assigned index or find first active gamepad
      if (this.gamepadIndex !== null && gamepads[this.gamepadIndex]) {
        activeGp = gamepads[this.gamepadIndex];
      } else {
        for (let i = 0; i < gamepads.length; i++) {
          const gp = gamepads[i];
          if (gp && gp.connected && this.isXboxOrStandardGamepad(gp)) {
            this.gamepadIndex = i;
            this.isConnected = true;
            this.gamepadId = gp.id;
            activeGp = gp;
            this.updateHudState(true);
            break;
          }
        }
      }

      if (!activeGp || !activeGp.connected) {
        if (this.isConnected) {
          this.isConnected = false;
          this.updateHudState(false);
        }
        return false;
      }

      // Update Buttons
      for (let i = 0; i < activeGp.buttons.length && i < this.buttons.length; i++) {
        const btn = activeGp.buttons[i];
        const isPressed = typeof btn === 'object' ? btn.pressed : btn > 0.5;
        const val = typeof btn === 'object' ? btn.value : (btn ? 1.0 : 0.0);

        const prevPressed = this.buttons[i].pressed;
        this.buttons[i].justPressed = isPressed && !prevPressed;
        this.buttons[i].justReleased = !isPressed && prevPressed;
        this.buttons[i].pressed = isPressed;
        this.buttons[i].value = val;

        if (this.buttons[i].justPressed && typeof this.options.onButtonPress === 'function') {
          this.options.onButtonPress(i, this.getButtonName(i));
        }

        // Update live HUD highlight if button pressed
        if (this.hudElement) {
          const badge = this.hudElement.querySelector(`[data-btn="${i}"]`);
          if (badge) {
            if (isPressed) {
              badge.classList.add('btn-active');
            } else {
              badge.classList.remove('btn-active');
            }
          }
        }
      }

      // Update Axes with Deadzone
      const deadzone = this.options.deadzone;
      const rawLx = activeGp.axes[0] || 0;
      const rawLy = activeGp.axes[1] || 0;
      const rawRx = activeGp.axes[2] || 0;
      const rawRy = activeGp.axes[3] || 0;

      this.rawAxes = [rawLx, rawLy, rawRx, rawRy];

      this.axes.leftStickX = this.applyDeadzone(rawLx, deadzone);
      this.axes.leftStickY = this.applyDeadzone(rawLy, deadzone);
      this.axes.rightStickX = this.applyDeadzone(rawRx, deadzone);
      this.axes.rightStickY = this.applyDeadzone(rawRy, deadzone);

      if (typeof this.options.onAxisChange === 'function') {
        this.options.onAxisChange(this.axes);
      }

      return true;
    }

    applyDeadzone(val, deadzone) {
      if (Math.abs(val) < deadzone) return 0;
      const sign = Math.sign(val);
      // Remap from (deadzone -> 1) to (0 -> 1) with smooth quadratic scaling
      const normalized = (Math.abs(val) - deadzone) / (1 - deadzone);
      return sign * (normalized * normalized);
    }

    getButtonName(index) {
      const names = [
        'A', 'B', 'X', 'Y',
        'LB', 'RB', 'LT', 'RT',
        'Back/View', 'Start/Menu',
        'LS_Click', 'RS_Click',
        'DPad_Up', 'DPad_Down', 'DPad_Left', 'DPad_Right',
        'Guide'
      ];
      return names[index] || `Btn_${index}`;
    }

    isPressed(index) {
      return this.buttons[index] ? this.buttons[index].pressed : false;
    }

    isJustPressed(index) {
      return this.buttons[index] ? this.buttons[index].justPressed : false;
    }

    isJustReleased(index) {
      return this.buttons[index] ? this.buttons[index].justReleased : false;
    }

    // Standard Xbox button helpers
    get btnA() { return this.isPressed(0); }
    get btnB() { return this.isPressed(1); }
    get btnX() { return this.isPressed(2); }
    get btnY() { return this.isPressed(3); }
    get btnLB() { return this.isPressed(4); }
    get btnRB() { return this.isPressed(5); }
    get btnLT() { return this.buttons[6] ? this.buttons[6].value : 0; }
    get btnRT() { return this.buttons[7] ? this.buttons[7].value : 0; }
    get btnBack() { return this.isPressed(8); }
    get btnStart() { return this.isPressed(9); }
    get btnLS() { return this.isPressed(10); }
    get btnRS() { return this.isPressed(11); }
    get dpadUp() { return this.isPressed(12); }
    get dpadDown() { return this.isPressed(13); }
    get dpadLeft() { return this.isPressed(14); }
    get dpadRight() { return this.isPressed(15); }

    get justA() { return this.isJustPressed(0); }
    get justB() { return this.isJustPressed(1); }
    get justX() { return this.isJustPressed(2); }
    get justY() { return this.isJustPressed(3); }
    get justLB() { return this.isJustPressed(4); }
    get justRB() { return this.isJustPressed(5); }
    get justLT() { return this.isJustPressed(6); }
    get justRT() { return this.isJustPressed(7); }
    get justBack() { return this.isJustPressed(8); }
    get justStart() { return this.isJustPressed(9); }
    get justLS() { return this.isJustPressed(10); }
    get justRS() { return this.isJustPressed(11); }
    get justDpadUp() { return this.isJustPressed(12); }
    get justDpadDown() { return this.isJustPressed(13); }
    get justDpadLeft() { return this.isJustPressed(14); }
    get justDpadRight() { return this.isJustPressed(15); }

    // Dual-Rumble Haptics
    pulseHaptic(weak = 0.2, strong = 0.4, durationMs = 150) {
      if (!this.options.enableHaptics || !this.isConnected || this.gamepadIndex === null) return;
      try {
        const gamepads = navigator.getGamepads();
        const gp = gamepads[this.gamepadIndex];
        if (gp && gp.vibrationActuator && typeof gp.vibrationActuator.playEffect === 'function') {
          gp.vibrationActuator.playEffect('dual-rumble', {
            startDelay: 0,
            duration: durationMs,
            weakMagnitude: Math.min(1.0, Math.max(0.0, weak)),
            strongMagnitude: Math.min(1.0, Math.max(0.0, strong))
          }).catch(() => {});
        }
      } catch (err) {}
    }

    createHud() {
      if (document.getElementById('studios-xbox-hud')) return;

      const hud = document.createElement('div');
      hud.id = 'studios-xbox-hud';
      hud.innerHTML = `
        <div class="hud-pill" id="xbox-pill">
          <div class="hud-indicator" id="xbox-status-dot"></div>
          <span class="hud-title" id="xbox-status-text">Xbox Controller Standby</span>
          <div class="hud-btn-hints" id="xbox-hints">
            <span class="hint-badge" data-btn="0">A: Select</span>
            <span class="hint-badge" data-btn="1">B: Back</span>
            <span class="hint-badge" data-btn="2">X: Mode</span>
            <span class="hint-badge" data-btn="3">Y: Presets</span>
            <span class="hint-badge" data-btn="4">LB</span>
            <span class="hint-badge" data-btn="5">RB</span>
            <span class="hint-badge" data-stick="ls">LS: Move</span>
            <span class="hint-badge" data-stick="rs">RS: Look</span>
          </div>
        </div>
      `;

      // Inject Styles for High-Gloss Obsidian HUD
      const style = document.createElement('style');
      style.textContent = `
        #studios-xbox-hud {
          position: fixed;
          bottom: 18px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 9999;
          pointer-events: none;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }
        #studios-xbox-hud .hud-pill {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 6px 16px;
          background: rgba(10, 14, 24, 0.88);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border: 1px solid rgba(212, 175, 55, 0.28);
          border-radius: 9999px;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.12);
        }
        #studios-xbox-hud .hud-indicator {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #64748b;
          box-shadow: 0 0 8px #64748b;
          transition: all 0.3s ease;
        }
        #studios-xbox-hud .hud-indicator.active {
          background: #10b981;
          box-shadow: 0 0 12px #10b981, 0 0 20px rgba(16, 185, 129, 0.6);
        }
        #studios-xbox-hud .hud-title {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: #cbd5e1;
        }
        #studios-xbox-hud .hud-btn-hints {
          display: flex;
          align-items: center;
          gap: 6px;
        }
        #studios-xbox-hud .hint-badge {
          font-size: 10px;
          font-weight: 600;
          padding: 2px 7px;
          border-radius: 6px;
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.1);
          color: #94a3b8;
          transition: all 0.1s ease;
        }
        #studios-xbox-hud .hint-badge.btn-active {
          background: #d4af37;
          color: #06080e;
          border-color: #f5dc84;
          box-shadow: 0 0 10px rgba(212, 175, 55, 0.8);
          transform: scale(1.08);
        }
        @media (max-width: 768px) {
          #studios-xbox-hud .hud-btn-hints { display: none; }
        }
      `;

      document.head.appendChild(style);
      document.body.appendChild(hud);
      this.hudElement = hud;
    }

    updateHudState(active) {
      if (!this.hudElement) return;
      const dot = this.hudElement.querySelector('#xbox-status-dot');
      const text = this.hudElement.querySelector('#xbox-status-text');
      if (active) {
        if (dot) dot.classList.add('active');
        if (text) {
          text.textContent = 'Xbox Controller Connected';
          text.style.color = '#10b981';
        }
      } else {
        if (dot) dot.classList.remove('active');
        if (text) {
          text.textContent = 'Xbox Controller Standby';
          text.style.color = '#94a3b8';
        }
      }
    }
  }

  /* =========================================================================
     2. META QUEST 3 (WebXR) ENGINE
     ========================================================================= */

  class StudiosWebXREngine {
    constructor(sceneManager, options = {}) {
      this.sm = sceneManager;
      this.renderer = sceneManager.renderer;
      this.scene = sceneManager.scene;
      this.camera = sceneManager.camera;

      this.options = Object.assign({
        enableLocomotion: true,
        walkSpeed: 4.8,
        snapTurnAngle: Math.PI / 6, // 30 degrees
        onSelect: null,
        onSqueeze: null,
        interactiveObjects: []
      }, options);

      this.xrSession = null;
      this.isXRPresenting = false;
      this.controllers = [];
      this.controllerGrips = [];
      this.laserBeams = [];
      this.reticles = [];

      // XR Camera Rig / Dolly (allows smooth movement in VR without fighting head tracking)
      this.dolly = null;
      this.setupCameraRig();

      // Locomotion & Turning Debounce
      this.lastSnapTurnTime = 0;
      this.raycaster = new (THREE.Raycaster || window.THREE.Raycaster)();
      this.tempMatrix = new (THREE.Matrix4 || window.THREE.Matrix4)();

      this.checkWebXRSupport();
    }

    setupCameraRig() {
      const THREE = window.THREE;
      if (!THREE || !this.scene || !this.camera) return;

      this.dolly = new THREE.Group();
      this.dolly.name = 'StudiosWebXR_Dolly';
      this.dolly.position.copy(this.camera.position);
      this.scene.add(this.dolly);

      this.dolly.add(this.camera);

      // Enable Three.js WebXR
      if (this.renderer && this.renderer.xr) {
        this.renderer.xr.enabled = true;
      }
    }

    async checkWebXRSupport() {
      const hasXR = typeof navigator !== 'undefined' && 'xr' in navigator;
      let vrSupported = false;

      if (hasXR && typeof navigator.xr.isSessionSupported === 'function') {
        try {
          vrSupported = await navigator.xr.isSessionSupported('immersive-vr');
        } catch (err) {
          vrSupported = false;
        }
      }

      this.createVRButton(vrSupported);
    }

    createVRButton(supported) {
      if (document.getElementById('studios-vr-btn')) return;

      const btn = document.createElement('button');
      btn.id = 'studios-vr-btn';
      btn.className = 'studios-enter-vr-btn';
      btn.innerHTML = `
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M4 6h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"></path>
          <circle cx="8" cy="12" r="2"></circle>
          <circle cx="16" cy="12" r="2"></circle>
        </svg>
        <span>${supported ? 'ENTER VR (QUEST 3)' : 'QUEST 3 VR'}</span>
      `;

      // High-Gloss Obsidian + Titanium Cyan styling
      const style = document.createElement('style');
      style.textContent = `
        .studios-enter-vr-btn {
          position: fixed;
          top: 14px;
          right: 20px;
          z-index: 9998;
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          background: linear-gradient(135deg, rgba(14, 20, 36, 0.95), rgba(6, 9, 18, 0.95));
          border: 1px solid rgba(0, 243, 255, 0.4);
          border-radius: 9999px;
          color: #f8fafc;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          cursor: pointer;
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.6), 0 0 15px rgba(0, 243, 255, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.2);
          transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .studios-enter-vr-btn:hover {
          transform: translateY(-2px);
          border-color: #00f3ff;
          box-shadow: 0 6px 25px rgba(0, 243, 255, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.3);
          color: #00f3ff;
        }
        .studios-enter-vr-btn.in-vr {
          background: linear-gradient(135deg, rgba(220, 38, 38, 0.9), rgba(153, 27, 27, 0.9));
          border-color: #f87171;
          color: #fff;
          box-shadow: 0 0 20px rgba(220, 38, 38, 0.5);
        }
      `;
      document.head.appendChild(style);

      btn.addEventListener('click', () => {
        if (!this.isXRPresenting) {
          this.startVRSession();
        } else {
          this.endVRSession();
        }
      });

      document.body.appendChild(btn);
      this.vrButton = btn;
    }

    async startVRSession() {
      if (!navigator.xr) {
        alert("WebXR is not supported in this browser. To use Meta Quest 3, open this page inside the Meta Quest Browser or a WebXR-compatible browser!");
        return;
      }

      try {
        const sessionInit = {
          optionalFeatures: ['local-floor', 'bounded-floor', 'hand-tracking']
        };
        const session = await navigator.xr.requestSession('immersive-vr', sessionInit);
        this.xrSession = session;
        this.isXRPresenting = true;

        if (this.vrButton) {
          this.vrButton.classList.add('in-vr');
          this.vrButton.querySelector('span').textContent = 'EXIT VR';
        }

        await this.renderer.xr.setSession(session);
        this.setupControllers();

        session.addEventListener('end', () => {
          this.onSessionEnded();
        });

        console.log("[StudiosInput] 🥽 Meta Quest 3 WebXR VR Session Started!");
      } catch (err) {
        console.error("[StudiosInput] Failed to start WebXR session:", err);
        alert(`Could not start VR session: ${err.message}. If on Quest 3, ensure you are in the Meta Quest Browser.`);
      }
    }

    endVRSession() {
      if (this.xrSession) {
        this.xrSession.end();
      }
    }

    onSessionEnded() {
      this.isXRPresenting = false;
      this.xrSession = null;
      if (this.vrButton) {
        this.vrButton.classList.remove('in-vr');
        this.vrButton.querySelector('span').textContent = 'ENTER VR (QUEST 3)';
      }
      console.log("[StudiosInput] 🥽 WebXR VR Session Ended.");
    }

    setupControllers() {
      const THREE = window.THREE;
      if (!THREE || !this.renderer || !this.renderer.xr) return;

      // Clean existing
      this.controllers.forEach(c => { if (c.parent) c.parent.remove(c); });
      this.controllers = [];
      this.laserBeams = [];
      this.reticles = [];

      for (let i = 0; i < 2; i++) {
        const controller = this.renderer.xr.getController(i);
        controller.name = `Quest3_Controller_${i}`;

        // Laser Beam geometry
        const laserGeo = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(0, 0, -5)
        ]);
        const laserMat = new THREE.LineBasicMaterial({
          color: i === 0 ? 0x00f3ff : 0xd4af37,
          transparent: true,
          opacity: 0.65,
          linewidth: 2
        });
        const laser = new THREE.Line(laserGeo, laserMat);
        laser.name = 'laser';
        controller.add(laser);
        this.laserBeams.push(laser);

        // Reticle Sphere
        const reticleGeo = new THREE.SphereGeometry(0.04, 16, 16);
        const reticleMat = new THREE.MeshBasicMaterial({
          color: i === 0 ? 0x00f3ff : 0xd4af37,
          transparent: true,
          opacity: 0.8
        });
        const reticle = new THREE.Mesh(reticleGeo, reticleMat);
        reticle.position.set(0, 0, -5);
        controller.add(reticle);
        this.reticles.push(reticle);

        // Event hooks
        controller.addEventListener('selectstart', (e) => this.onControllerSelectStart(e, i));
        controller.addEventListener('select', (e) => this.onControllerSelect(e, i));
        controller.addEventListener('squeezestart', (e) => this.onControllerSqueezeStart(e, i));

        if (this.dolly) {
          this.dolly.add(controller);
        } else {
          this.scene.add(controller);
        }
        this.controllers.push(controller);
      }
    }

    onControllerSelectStart(e, index) {
      this.pulseControllerHaptic(index, 0.5, 60);
    }

    onControllerSelect(e, index) {
      const controller = this.controllers[index];
      if (!controller) return;

      this.tempMatrix.identity().extractRotation(controller.matrixWorld);
      this.raycaster.ray.origin.setFromMatrixPosition(controller.matrixWorld);
      this.raycaster.ray.direction.set(0, 0, -1).applyMatrix4(this.tempMatrix);

      // Raycast against targets
      const targets = this.options.interactiveObjects || (this.sm && this.sm.interactivePods) || [];
      if (targets.length > 0) {
        const intersects = this.raycaster.intersectObjects(targets, true);
        if (intersects.length > 0) {
          const hit = intersects[0];
          console.log("[StudiosInput] 🎯 Quest 3 Laser Hit:", hit.object.name);
          this.pulseControllerHaptic(index, 0.8, 120);

          if (typeof this.options.onSelect === 'function') {
            this.options.onSelect(hit, index);
          }
        }
      }
    }

    onControllerSqueezeStart(e, index) {
      this.pulseControllerHaptic(index, 0.4, 80);
      if (typeof this.options.onSqueeze === 'function') {
        this.options.onSqueeze(index);
      }
    }

    pulseControllerHaptic(index, intensity = 0.5, durationMs = 80) {
      if (!this.xrSession) return;
      const inputSources = Array.from(this.xrSession.inputSources || []);
      const source = inputSources[index];
      if (source && source.gamepad && source.gamepad.hapticActuators && source.gamepad.hapticActuators[0]) {
        try {
          source.gamepad.hapticActuators[0].pulse(intensity, durationMs);
        } catch (err) {}
      }
    }

    // Per-frame locomotion & raycast update in VR loop
    update(delta) {
      if (!this.isXRPresenting || !this.xrSession || !this.dolly) return;

      const inputSources = Array.from(this.xrSession.inputSources || []);
      const now = performance.now();

      inputSources.forEach((source) => {
        if (!source.gamepad) return;

        const handedness = source.handedness;
        const axes = source.gamepad.axes;
        if (!axes || axes.length < 2) return;

        // Thumbstick axes: typically index 2 and 3 for WebXR gamepads
        const stickX = axes.length >= 4 ? axes[2] : axes[0];
        const stickY = axes.length >= 4 ? axes[3] : axes[1];
        const deadzone = 0.18;

        // LEFT CONTROLLER: Smooth Locomotion
        if (handedness === 'left') {
          if (Math.abs(stickX) > deadzone || Math.abs(stickY) > deadzone) {
            // Get Headset Yaw to walk in direction facing
            const headRot = new (window.THREE.Euler)().setFromQuaternion(this.camera.quaternion, 'YXZ');
            const yaw = headRot.y;

            const speed = this.options.walkSpeed * delta;
            const forward = -stickY;
            const strafe = stickX;

            const moveX = (Math.sin(yaw) * forward + Math.cos(yaw) * strafe) * speed;
            const moveZ = (-Math.cos(yaw) * forward + Math.sin(yaw) * strafe) * speed;

            this.dolly.position.x += moveX;
            this.dolly.position.z += moveZ;
          }
        }

        // RIGHT CONTROLLER: Snap Turn
        if (handedness === 'right') {
          if (Math.abs(stickX) > 0.55 && (now - this.lastSnapTurnTime > 320)) {
            const snapDir = Math.sign(stickX);
            // Snap rotate the dolly around Y
            this.dolly.rotation.y -= snapDir * this.options.snapTurnAngle;
            this.lastSnapTurnTime = now;
            this.pulseControllerHaptic(1, 0.3, 40);
          }
        }
      });
    }
  }

  /* =========================================================================
     3. EXPORT MODULE
     ========================================================================= */

  return {
    XboxController: StudiosXboxController,
    WebXREngine: StudiosWebXREngine
  };
});
