/**
 * RHEL 10 RHCSA (EX200) 3D Quest Studio — v2.0 Interactive App Engine
 * Features:
 *   - First-time Skill-Level Onboarding (Beginner / Adept / Expert / Practice Exam)
 *   - 4 Skill-Tiered Wings with Beginner Guided Command Chips & Plain-English Tips
 *   - Prominent, Large RHEL 10 Terminal + 1-Click Expand Terminal & 2D Focus Mode
 *   - Dedicated EX200 Practice Exam Simulator Wing (Node1/Node2, Flagging, 3h Timer, 300-pt Grader)
 *   - Freemium Paywall & License Key Unlock
 */

(function () {
  'use strict';

  const STORAGE_KEY = 'rhel10_3d_studio_state_v2';

  class Rhel10QuestApp {
    constructor() {
      this.config = window.STUDIO_CONFIG;
      this.wings = window.RHEL10_WINGS || [];
      this.quests = window.RHEL10_QUESTS || [];
      this.guides = window.RHEL10_STUDY_GUIDES || [];

      this.state = this.loadState();
      this.activeWingId = 'beginner';
      this.activeQuest = null;
      this.activeMode = 'practice'; // 'practice' | 'timetrial'
      this.executedCommands = [];
      this.ttRun = { active: false, startMs: 0, timer: null, totalCmds: 0, validCmds: 0, parSec: 45 };
      this.cmdHistory = [];
      this.historyIdx = -1;
      this.focusMode2D = false;
      this.terminalExpanded = false;
      this.vimTargetFile = null;

      // Practice Exam Simulator state
      this.examTasks = this.quests.filter((q) => typeof q.examTaskNum === 'number')
        .sort((a, b) => a.examTaskNum - b.examTaskNum);
      this.examState = {
        open: false,
        running: false,
        secondsLeft: 3 * 3600,
        interval: null,
        activeNode: 'node1',
        activeTaskId: null,
        flaggedIds: [],
        completedIds: [],
        commandsByTask: {}
      };

      this.scene = null;
      this.init();
    }

    loadState() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          return Object.assign({ xp: 0, completedQuests: [], masteryMap: {}, timeTrials: {}, streak: 0, isPro: false, licenseKey: '', onboarded: false }, parsed);
        }
      } catch (_) {}
      return { xp: 0, completedQuests: [], masteryMap: {}, timeTrials: {}, streak: 0, isPro: false, licenseKey: '', onboarded: false };
    }

    saveState() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
      } catch (_) {}
      this.refreshTelemetry();
    }

    isQuestUnlocked(questId) {
      if (this.config?.openAccessPortfolio || this.state.isPro) return true;
      return (this.config.freeQuestIds || []).includes(questId);
    }

    getCurrentRank() {
      const ranks = this.config.ranks || [];
      let current = ranks[0] || { title: 'Linux Newcomer', badge: 'LVL 1' };
      for (const r of ranks) {
        if (this.state.xp >= r.minXp) current = r;
      }
      return current;
    }

    init() {
      const canvasHost = document.getElementById('studio-canvas');
      if (canvasHost && window.Rhel10StudioScene) {
        this.scene = new window.Rhel10StudioScene(canvasHost, {
          onSelect: (target) => this.handle3DSelect(target),
          onNearChange: (target) => this.updateProximityPrompt(target),
          onToast: (msg) => this.showToast(msg),
          onRoomChange: (roomKey) => this.syncActiveRoomPill(roomKey)
        });
      }

      this.renderTopWingPills();
      this.renderStudyGuides();
      this.stationManager = window.RoomStationManager ? new window.RoomStationManager(this) : null;

      // Initialize state-of-the-art xterm.js shells (Main Practice/Time Trial + EX200 Exam)
      if (window.Rhel10XtermShell) {
        this.mainTerm = new window.Rhel10XtermShell(document.getElementById('xterm-host'), {
          decoderEl: document.getElementById('flag-decoder-ribbon'),
          isExam: false,
          onExecute: (cmd, shell) => this.executeCommand(cmd, false, shell)
        });
        this.examTerm = new window.Rhel10XtermShell(document.getElementById('exam-xterm-host'), {
          isExam: true,
          onExecute: (cmd, shell) => this.executeCommand(cmd, true, shell)
        });
      }

      this.bindUIEvents();
      this.refreshTelemetry();

      // Default to first Beginner quest so terminal is immediately ready
      this.selectQuest(this.quests[0]?.id, false);

      // Show Welcome & Feature Overview on login unless user checked "Always skip"
      const skipChk = document.getElementById('chk-skip-welcome');
      if (skipChk) {
        skipChk.checked = Boolean(this.state.onboarded);
        skipChk.addEventListener('change', () => {
          this.state.onboarded = skipChk.checked;
          this.saveState();
        });
      }
      if (!this.state.onboarded) {
        document.getElementById('onboarding-modal')?.classList.remove('hidden');
      }
    }

    showToast(msg) {
      const el = document.getElementById('studio-toast');
      if (!el) return;
      el.textContent = msg;
      el.classList.remove('hidden');
      clearTimeout(this.toastTimer);
      this.toastTimer = setTimeout(() => el.classList.add('hidden'), 2600);
    }

    syncActiveRoomPill(roomKey) {
      document.querySelectorAll('.cam-pill').forEach((b) => {
        b.classList.toggle('active', b.dataset.wing === roomKey);
      });
    }

    handle3DSelect(target) {
      if (!target) return;
      if (target.type === 'room' && target.roomId) {
        const room = (window.RHEL10_SUBJECT_ROOMS || []).find((r) => r.id === target.roomId);
        const wing = this.wings.find((w) => w.id === target.wingId);
        if (!room || !wing) return;
        document.getElementById('quest-workbench')?.classList.remove('open');
        this.triggerPortalWarpFlash(`ENTERING -> ${room.title.toUpperCase()}`);
        this.scene?.enterSubjectRoom(room, wing, this.state.masteryMap || {}, this.state.timeTrials || {}, (id) => this.isQuestUnlocked(id));
        this.showToast(`${room.title} — 7 Giant Terminals downstairs + Walk up the Grand Stairs to Floor 2!`);
      } else if (target.type === 'station' && target.stationId) {
        const room = (window.RHEL10_SUBJECT_ROOMS || []).find((r) => r.id === target.roomId);
        const wing = this.wings.find((w) => w.id === target.wingId);
        this.stationManager?.openStation(target.stationId, room, wing);
      } else if (target.type === 'terminal' && target.questId) {
        if (!this.isQuestUnlocked(target.questId)) {
          this.openUpgradeModal(target.title);
          return;
        }
        const wb = document.getElementById('quest-workbench');
        if (wb) {
          wb.classList.add('single-terminal');
          wb.classList.add('open');
        }
        this.selectQuest(target.questId, false, target.mode || 'practice');
      } else if (target.type === 'exit_room') {
        document.getElementById('quest-workbench')?.classList.remove('open');
        this.triggerPortalWarpFlash('RETURNING TO HALLWAY...');
        this.scene?.exitTrialChamber();
      } else if (target.type === 'arcade_portal') {
        document.getElementById('quest-workbench')?.classList.remove('open');
        this.triggerPortalWarpFlash('ENTERING WING 5 -> LINUX ARCADE ROOM');
        this.scene?.enterArcadeWing();
        this.syncActiveRoomPill('arcade');
      } else if (target.type === 'arcade_cabinet' && target.cabinetId) {
        window.rhcsaArcadeWing?.openCabinet(target.cabinetId, this);
      } else if (target.type === 'exit_arcade') {
        this.triggerPortalWarpFlash('RETURNING TO CENTRAL ROTUNDA...');
        this.scene?.exitArcadeWing();
        this.syncActiveRoomPill('rotunda');
      } else if (target.type === 'open_lecture_hall') {
        window.rhcsaLectureHall?.open(0);
      } else if (target.type === 'open_start_guide') {
        document.getElementById('onboarding-modal')?.classList.remove('hidden');
      } else if (target.type === 'open_codex') {
        this.openCodexModal?.();
      } else if (target.type === 'exam') {
        this.triggerPortalWarpFlash('WARPING -> EX200 PRACTICE EXAM ARENA');
        if (target.node) this.examState.activeNode = target.node;
        this.openExamSimulator();
      } else if (target.wingId) {
        this.enterWing(target.wingId);
      }
    }

    refreshTelemetry() {
      const rank = this.getCurrentRank();
      const total = this.quests.length;
      const done = this.state.completedQuests.length;

      const xpBadge = document.getElementById('hud-xp-badge');
      if (xpBadge) xpBadge.textContent = `${this.state.xp} XP · ${done}/${total} QUESTS · ${rank.title}`;

      const tierBtn = document.getElementById('hud-upgrade-btn');
      if (tierBtn) {
        if (this.config?.openAccessPortfolio) {
          tierBtn.style.display = 'none';
        } else if (this.state.isPro) {
          tierBtn.textContent = 'PRO UNLOCKED';
          tierBtn.classList.add('pro-active');
        } else {
          tierBtn.textContent = `Unlock Pro (${this.config.pricing.lifetimePrice})`;
          tierBtn.classList.remove('pro-active');
        }
      }

      if (this.scene) {
        const wingMastered = {
          beginner: this.isWingMastered('beginner'),
          adept: this.isWingMastered('adept'),
          expert: this.isWingMastered('expert')
        };
        this.scene.updateTelemetryWall({
          xp: this.state.xp,
          completedCount: done,
          totalQuests: total,
          rankTitle: rank.title,
          streak: this.state.streak || 0,
          isPro: this.state.isPro
        });
        this.scene.updateMasteryVisuals(this.state.masteryMap || {}, wingMastered, (id) => this.isQuestUnlocked(id), this.state.timeTrials || {});
      }

      this.renderQuestList();
    }

    isWingMastered(wingId) {
      const wq = this.quests.filter((q) => q.wingId === wingId);
      return wq.length > 0 && wq.every((q) => this.state.completedQuests.includes(q.id));
    }

    triggerPortalWarpFlash(label = 'WARPING TO QUEST CHAMBER...') {
      const el = document.getElementById('portal-warp-flash');
      const txt = document.getElementById('portal-warp-label');
      if (!el) return;
      if (txt) txt.textContent = label;
      el.classList.remove('hidden');
      el.style.animation = 'none';
      void el.offsetWidth;
      el.style.animation = '';
      clearTimeout(this.warpTimer);
      this.warpTimer = setTimeout(() => el.classList.add('hidden'), 500);
    }

    renderTopWingPills() {
      const bar = document.getElementById('domain-cam-pills');
      if (!bar) return;
      bar.innerHTML = `
        <button class="cam-pill" id="btn-prev-room" title="Previous Hallway ([)">Prev</button>
        <button class="cam-pill active" data-wing="rotunda">Rotunda [0]</button>
        ${this.wings.map((w) => `<button class="cam-pill wing-pill-${w.id}" data-wing="${w.id}">${w.shortName}</button>`).join('')}
        <button class="cam-pill" data-wing="drone">Drone [9]</button>
        <button class="cam-pill" id="btn-next-room" title="Next Hallway (])">Next</button>
      `;
      document.getElementById('btn-prev-room')?.addEventListener('click', () => this.scene?.panPrevRoom());
      document.getElementById('btn-next-room')?.addEventListener('click', () => this.scene?.panNextRoom());
      bar.querySelectorAll('.cam-pill[data-wing]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.wing;
          this.syncActiveRoomPill(id);
          if (id === 'rotunda' || id === 'drone') {
            this.scene?.focusPreset(id);
            this.closeWorkbench();
          } else {
            this.enterWing(id);
          }
        });
      });
    }

    enterWing(wingId) {
      if (wingId === 'arcade') {
        this.activeWingId = 'arcade';
        document.getElementById('quest-workbench')?.classList.remove('open');
        this.triggerPortalWarpFlash('ENTERING WING 5 -> LINUX ARCADE ROOM');
        this.scene?.enterArcadeWing();
        this.syncActiveRoomPill('arcade');
        return;
      }
      this.activeWingId = wingId;
      document.getElementById('quest-workbench')?.classList.remove('open');
      this.scene?.focusPreset(wingId);
      this.syncActiveRoomPill(wingId);

      const filter = document.getElementById('wing-filter');
      if (filter && wingId !== 'exam-sim' && wingId !== 'arcade') filter.value = wingId;
      this.renderQuestList();
    }

    updateProximityPrompt(target) {
      const el = document.getElementById('proximity-prompt');
      if (!el) return;
      this.currentNearTarget = target || null;
      if (target && target.title) {
        const accent = target.color || '#10b981';
        el.style.borderColor = accent;
        el.style.borderLeftColor = accent;
        el.innerHTML = `
          <div class="prox-head">
            <span class="prox-order" style="background:${accent};color:#050811;">${target.order || 'TERMINAL'}</span>
            ${target.badge ? `<span class="prox-badge">${target.badge}</span>` : ''}
            <span class="prox-cta">Press <kbd>E</kbd> or Click to Open</span>
          </div>
          <div class="prox-title">${target.title}</div>
          ${target.whatItDoes ? `<div class="prox-desc">${target.whatItDoes}</div>` : ''}
          ${target.whenToUse ? `<div class="prox-sub"><strong>Tip:</strong> ${target.whenToUse}</div>` : ''}
        `;
        el.onclick = () => { if (this.currentNearTarget) this.handle3DSelect(this.currentNearTarget); };
        el.classList.remove('hidden');
      } else {
        el.onclick = null;
        el.classList.add('hidden');
      }
    }

    renderRoomQuestTabs(room, mode = 'practice') {
      const bar = document.getElementById('room-quest-tabs');
      if (!bar || !room) return;
      const roomQuests = room.questIds.map((id) => this.quests.find((q) => q.id === id)).filter(Boolean);
      bar.innerHTML = roomQuests.map((q, idx) => `
        <button class="rq-tab ${this.activeQuest?.id === q.id ? 'active' : ''}" data-qid="${q.id}">
          Q${idx + 1}: ${q.title}
        </button>
      `).join('');
      bar.classList.remove('hidden');
      bar.querySelectorAll('.rq-tab').forEach((btn) => {
        btn.addEventListener('click', () => {
          bar.querySelectorAll('.rq-tab').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          this.selectQuest(btn.dataset.qid, true, mode);
        });
      });
    }

    closeWorkbench() {
      if (this.focusMode2D) return;
      this.stopTimeTrialTimer();
      document.getElementById('room-quest-tabs')?.classList.add('hidden');
      const wb = document.getElementById('quest-workbench');
      if (wb) {
        wb.classList.remove('open');
        wb.classList.remove('single-terminal');
        wb.classList.remove('timetrial-mode');
      }
    }

    toggle2DFocusMode() {
      this.focusMode2D = !this.focusMode2D;
      document.body.classList.toggle('focus-2d', this.focusMode2D);
      const panel = document.getElementById('quest-workbench');
      if (panel) {
        panel.classList.remove('single-terminal');
        panel.classList.toggle('open', this.focusMode2D);
      }
      const btn = document.getElementById('btn-focus-2d');
      if (btn) btn.textContent = this.focusMode2D ? '3D Vault [F]' : '2D Focus [F]';
      this.scene?.setPaused(this.focusMode2D || this.examState.open);
      setTimeout(() => this.mainTerm?.fit(), 120);
    }

    toggleExpandTerminal() {
      this.terminalExpanded = !this.terminalExpanded;
      document.getElementById('quest-workbench')?.classList.toggle('term-expanded', this.terminalExpanded);
      const btn = document.getElementById('btn-expand-term');
      if (btn) btn.textContent = this.terminalExpanded ? 'Show Quest Brief' : 'Expand Terminal';
      setTimeout(() => {
        this.mainTerm?.fit();
        this.mainTerm?.focus();
      }, 60);
    }

    renderQuestList() {
      const list = document.getElementById('quest-list');
      if (!list) return;
      const filterWing = document.getElementById('wing-filter')?.value || 'all';
      const filtered = filterWing === 'all' ? this.quests : this.quests.filter((q) => q.wingId === filterWing);

      list.innerHTML = filtered.map((q) => {
        const done = this.state.completedQuests.includes(q.id);
        const unlocked = this.isQuestUnlocked(q.id);
        const active = this.activeQuest && this.activeQuest.id === q.id;
        return `
          <button class="quest-item wing-${q.wingId} ${active ? 'active' : ''} ${done ? 'done' : ''} ${!unlocked ? 'locked' : ''}" data-qid="${q.id}">
            <div class="qi-top">
              <span class="qi-badge">${q.difficulty.toUpperCase()}</span>
              ${q.rhel10New ? '<span class="qi-new">RHEL 10</span>' : ''}
              <span class="qi-xp">${done ? 'CLEARED' : unlocked ? `+${q.xp} XP` : 'PRO'}</span>
            </div>
            <div class="qi-title">${q.title}</div>
          </button>
        `;
      }).join('');

      list.querySelectorAll('.quest-item').forEach((btn) => {
        btn.addEventListener('click', () => this.selectQuest(btn.dataset.qid, true));
      });
    }

    stopTimeTrialTimer() {
      if (this.ttRun?.timer) clearInterval(this.ttRun.timer);
      if (this.ttRun) { this.ttRun.active = false; this.ttRun.timer = null; }
    }

    prepareTimeTrialRun(quest) {
      this.stopTimeTrialTimer();
      const parSec = Math.max(30, (quest.steps?.length || 3) * 18);
      this.ttRun = { active: false, armed: true, startMs: 0, timer: null, totalCmds: 0, validCmds: 0, parSec };

      const bar = document.getElementById('tt-telemetry-bar');
      bar?.classList.remove('hidden');
      document.getElementById('tt-clock').textContent = '00:00.0';
      document.getElementById('tt-par').textContent = `${parSec.toFixed(1)}s`;
      document.getElementById('tt-acc').textContent = '100%';
      const pb = (this.state.timeTrials || {})[quest.id];
      document.getElementById('tt-pb').textContent = pb ? `${pb.bestTimeSec.toFixed(1)}s (${pb.rank})` : '--';

      document.getElementById('btn-tt-start')?.classList.remove('hidden');
      document.getElementById('btn-tt-restart')?.classList.add('hidden');

      this.mainTerm?.setLocked(true, 'Read the objective above, then click "Start Time Trial" to begin stopwatch.');
      this.mainTerm?.setDecoderHidden(true);
      const badge = document.getElementById('term-live-badge');
      if (badge) badge.textContent = 'LOCKED — CLICK START';
    }

    beginTimeTrialClock() {
      if (!this.activeQuest || this.activeMode !== 'timetrial') return;
      this.stopTimeTrialTimer();
      this.executedCommands = [];
      this.renderChecklist();

      this.ttRun.active = true;
      this.ttRun.armed = false;
      this.ttRun.startMs = performance.now();
      this.ttRun.totalCmds = 0;
      this.ttRun.validCmds = 0;

      document.getElementById('btn-tt-start')?.classList.add('hidden');
      document.getElementById('btn-tt-restart')?.classList.remove('hidden');
      document.getElementById('q-mastery-banner')?.classList.add('hidden');

      const badge = document.getElementById('term-live-badge');
      if (badge) badge.textContent = 'TIME TRIAL LIVE';
      this.mainTerm?.setLocked(false);
      this.mainTerm?.printSystemNote('>>> STOPWATCH STARTED! Execute objectives cleanly for S-RANK <<<', 'ok');
      this.mainTerm?.focus();
      this.scene?.playSelectChime();

      this.ttRun.timer = setInterval(() => {
        if (!this.ttRun.active) return;
        const sec = (performance.now() - this.ttRun.startMs) / 1000;
        const mins = String(Math.floor(sec / 60)).padStart(2, '0');
        const rem = (sec % 60).toFixed(1).padStart(4, '0');
        const clockEl = document.getElementById('tt-clock');
        if (clockEl) clockEl.textContent = `${mins}:${rem}`;
      }, 100);
    }

    selectQuest(questId, promptUpgradeIfLocked = true, mode = 'practice') {
      const quest = this.quests.find((q) => q.id === questId);
      if (!quest) return;
      if (!this.isQuestUnlocked(quest.id)) {
        if (promptUpgradeIfLocked) this.openUpgradeModal(quest.title);
        return;
      }

      this.activeQuest = quest;
      this.activeMode = mode;
      this.executedCommands = [];
      this.attemptFlags = { usedHint: false, usedSolution: false };
      document.getElementById('q-mastery-banner')?.classList.add('hidden');

      const wb = document.getElementById('quest-workbench');
      const isTT = mode === 'timetrial';
      wb?.classList.toggle('timetrial-mode', isTT);

      if (isTT) {
        this.prepareTimeTrialRun(quest);
      } else {
        this.stopTimeTrialTimer();
        document.getElementById('tt-telemetry-bar')?.classList.add('hidden');
        this.mainTerm?.setLocked(false);
        this.mainTerm?.setDecoderHidden(false);
        const badge = document.getElementById('term-live-badge');
        if (badge) badge.textContent = 'XTERM READY';
      }

      this.renderQuestList();
      this.renderActiveQuestHeader();
      this.renderChecklist();

      const user = quest.id.includes('podman') ? 'devops' : 'root';
      const bannerLines = [];
      if (isTT) {
        bannerLines.push({ text: `>>> TIME TRIAL READY — Par: ${this.ttRun.parSec}s | Click "Start Time Trial" when ready <<<`, kind: 'gold' });
      }
      (quest.initialLogs || []).forEach((line) => bannerLines.push({ text: line, kind: 'dim' }));
      this.mainTerm?.resetSession(quest.node, user, bannerLines);
      setTimeout(() => {
        this.mainTerm?.fit();
        if (!isTT) this.mainTerm?.focus();
      }, 60);
    }

    renderActiveQuestHeader() {
      const q = this.activeQuest;
      if (!q) return;
      document.getElementById('q-title').textContent = q.title;
      document.getElementById('q-meta').textContent = `${q.difficulty.toUpperCase()} WING · ${q.node}.domain.example.com · +${q.xp} XP`;
      // Clean 1-line Target Header (eliminates duplicate wall-of-text so your eye locks onto the active Step card)
      const descEl = document.getElementById('q-desc');
      if (descEl) {
        descEl.innerHTML = `<div style="font:600 12px var(--font-mono);color:#94a3b8;">TARGET HOST: <span style="color:#f5dc84;">${q.node}.domain.example.com</span> · ${q.steps.length} Steps</div>`;
      }
      document.getElementById('q-hint-box').classList.add('hidden');
      document.getElementById('q-solution-box').classList.add('hidden');

      // Detailed "How This Terminal Works" guide (auto-shown for Beginner Wing & Time Trial!)
      const howBox = document.getElementById('term-how-guide');
      if (howBox) {
        if (this.activeMode === 'timetrial') {
          howBox.innerHTML = `
            <strong>HOW TIME TRIAL MODE WORKS (SPEED + ACCURACY):</strong>
            <ol>
              <li>Read the task and checklist below while the clock is paused at <code>00:00.0</code>.</li>
              <li>Click <strong>Start Time Trial</strong> when your fingers are ready — Hints &amp; Solutions are disabled.</li>
              <li>Every command you type counts toward <strong>Accuracy %</strong>. Finish under <strong>Par Time</strong> with <strong>&gt;=90% Accuracy</strong> for <strong>S-RANK</strong>!</li>
            </ol>
          `;
          howBox.classList.remove('hidden');
        } else {
          howBox.innerHTML = `
            <strong>HOW THIS PRACTICE TERMINAL WORKS:</strong>
            <ol>
              <li>The green prompt (<code>[root@node1 ~]#</code>) means you are logged in as Linux administrator (<code>root</code>).</li>
              <li>Type a command in the bottom bar and press <strong>Enter</strong> (or click any blue <strong>Command Chip</strong> to insert it).</li>
              <li>Each objective in the checklist turns green automatically when verified. Clear without Hints for <strong>GOLD Mastery (+50% XP)</strong>!</li>
            </ol>
          `;
          howBox.classList.toggle('hidden', q.wingId !== 'beginner');
        }
      }

      // Beginner plain-English tip
      const tipBox = document.getElementById('q-beginner-tip');
      if (tipBox) {
        if (q.beginnerTip) {
          tipBox.innerHTML = `<strong>NEW TO LINUX?</strong> ${q.beginnerTip}`;
          tipBox.classList.remove('hidden');
        } else {
          tipBox.classList.add('hidden');
        }
      }

      // Clickable Guided Command Chips (works for ALL quests: falls back to q.solution if quickChips missing!)
      const chipBar = document.getElementById('quick-command-chips');
      if (chipBar) {
        const chips = this.activeMode === 'timetrial' ? [] : ((q.quickChips && q.quickChips.length) ? q.quickChips : (q.solution || []));
        if (chips.length > 0) {
          chipBar.innerHTML = `<span class="chip-label">1-Click Insert:</span>` +
            chips.map((c) => `<button type="button" class="cmd-chip" data-cmd="${c.replace(/"/g, '&quot;')}">${c}</button>`).join('');
          chipBar.classList.remove('hidden');
          chipBar.querySelectorAll('.cmd-chip').forEach((btn) => {
            btn.addEventListener('click', () => {
              this.mainTerm?.insertCommand(btn.dataset.cmd);
            });
          });
        } else {
          chipBar.classList.add('hidden');
        }
      }
    }

    renderChecklist() {
      const q = this.activeQuest;
      const box = document.getElementById('q-checklist');
      if (!q || !box) return;

      const matched = q.steps.map((step) =>
        this.executedCommands.some((cmd) => step.pattern.test(cmd))
      );

      const nextIdx = matched.findIndex((m) => !m);
      let nextCardHtml = '';
      if (nextIdx !== -1 && this.activeMode !== 'timetrial') {
        const nextStep = q.steps[nextIdx];
        // Find matching solution command for this exact step
        const stepCmd = (q.solution || []).find((c) => nextStep.pattern.test(c)) || (q.solution || [])[nextIdx] || '';
        const stepHint = (q.hints || [])[nextIdx] || '';
        const safeCmd = stepCmd.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
        nextCardHtml = `
          <div style="margin-bottom:14px;padding:14px 15px;border-radius:10px;background:rgba(16,185,129,0.12);border:1.5px solid rgba(16,185,129,0.7);box-shadow:0 4px 18px rgba(0,0,0,0.35);">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
              <span style="font:700 12px var(--font-mono);color:#34d399;letter-spacing:0.6px;">STEP ${nextIdx + 1} OF ${q.steps.length} — DO THIS NOW</span>
              <div style="display:flex;gap:6px;">
                ${stepCmd ? `<button type="button" id="btn-step-insert" style="padding:5px 10px;border-radius:6px;background:#0f172a;border:1px solid #38bdf8;color:#7dd3fc;font:600 11.5px var(--font-mono);cursor:pointer;">Insert</button>` : ''}
                ${stepCmd ? `<button type="button" id="btn-step-autorun" style="padding:5px 10px;border-radius:6px;background:rgba(212,175,55,0.22);border:1px solid #d4af37;color:#f5dc84;font:600 11.5px var(--font-mono);cursor:pointer;">Do It For Me</button>` : ''}
              </div>
            </div>
            <div style="color:#f8fafc;font-size:15px;font-weight:700;line-height:1.45;margin-top:8px;">${nextStep.label}</div>
            ${stepCmd ? `<div style="margin-top:9px;padding:9px 11px;border-radius:7px;background:#04070e;border:1px solid rgba(56,189,248,0.45);font:700 14px var(--font-mono);color:#ffffff;letter-spacing:0.2px;word-break:break-word;">${safeCmd}</div>` : ''}
            ${stepHint ? `<div style="color:#cbd5e1;font-size:12.5px;line-height:1.5;margin-top:7px;">${stepHint}</div>` : ''}
          </div>
        `;
      }

      box.innerHTML = nextCardHtml + q.steps.map((step, i) => `
        <div class="check-row ${matched[i] ? 'pass' : ''}">
          <span class="check-dot">${matched[i] ? 'OK' : i + 1}</span>
          <span>${step.label}</span>
        </div>
      `).join('');

      if (nextIdx !== -1 && this.activeMode !== 'timetrial') {
        const nextStep = q.steps[nextIdx];
        if (document.getElementById('quest-workbench')?.classList.contains('open')) {
          window.studioVoice?.speakQuestion(nextStep.label);
        }
        const stepCmd = (q.solution || []).find((c) => nextStep.pattern.test(c)) || (q.solution || [])[nextIdx] || '';
        document.getElementById('btn-step-insert')?.addEventListener('click', () => {
          this.mainTerm?.insertCommand(stepCmd);
        });
        document.getElementById('btn-step-autorun')?.addEventListener('click', () => {
          if (!stepCmd) return;
          this.mainTerm?.insertCommand(stepCmd);
          this.executeCommand(stepCmd, false, this.mainTerm);
        });
      }

      if (matched.every(Boolean)) {
        window.studioVoice?.playComplete();
        this.completeActiveQuest();
      }
    }

    completeActiveQuest() {
      const q = this.activeQuest;
      if (!q) return;

      // Dedicated Time Trial Completion & S/A/B Speed+Accuracy Grader
      if (this.activeMode === 'timetrial') {
        if (!this.ttRun.active) return;
        const elapsedSec = Math.max(0.1, (performance.now() - this.ttRun.startMs) / 1000);
        this.stopTimeTrialTimer();

        const acc = Math.round((this.ttRun.validCmds / Math.max(1, this.ttRun.totalCmds)) * 100);
        const par = this.ttRun.parSec;
        const rank = (elapsedSec <= par && acc >= 90) ? 'S' : (elapsedSec <= par * 1.4 && acc >= 75) ? 'A' : 'B';

        if (!this.state.timeTrials) this.state.timeTrials = {};
        const prev = this.state.timeTrials[q.id];
        const isNewPB = !prev || elapsedSec < prev.bestTimeSec;
        const rankVal = { B: 1, A: 2, S: 3 };
        this.state.timeTrials[q.id] = {
          bestTimeSec: isNewPB ? elapsedSec : prev.bestTimeSec,
          bestAccuracy: prev ? Math.max(prev.bestAccuracy, acc) : acc,
          rank: !prev || rankVal[rank] > rankVal[prev.rank] ? rank : prev.rank,
          attempts: (prev?.attempts || 0) + 1
        };

        const bonusXp = (rank === 'S' ? 120 : rank === 'A' ? 75 : 40) + (isNewPB ? 35 : 0);
        this.state.xp += bonusXp;
        this.saveState();
        this.scene?.celebrateChamberMastery();

        this.mainTerm?.writeln(`\n[TIME TRIAL COMPLETE] ${elapsedSec.toFixed(1)}s · ${acc}% ACCURACY · ${rank}-RANK ${isNewPB ? '(NEW PERSONAL BEST!)' : ''} (+${bonusXp} XP)`, 'ok');

        const banner = document.getElementById('q-mastery-banner');
        if (banner) {
          banner.innerHTML = `
            <div class="mb-left">
              <strong>TIME TRIAL ${rank}-RANK · ${elapsedSec.toFixed(1)}s · ${acc}% ACCURACY ${isNewPB ? '· NEW PB!' : ''}</strong>
              <span>Par Time: ${par.toFixed(1)}s · Best: ${this.state.timeTrials[q.id].bestTimeSec.toFixed(1)}s · +${bonusXp} XP awarded</span>
            </div>
            <div class="mb-actions">
              <button id="btn-tt-again" class="btn btn-emerald">Run Again (Beat PB)</button>
              <button id="btn-banner-return" class="btn btn-ghost">Step Back to 3D Room</button>
            </div>
          `;
          banner.classList.remove('hidden');
          document.getElementById('btn-tt-again')?.addEventListener('click', () => this.selectQuest(q.id, false, 'timetrial'));
          document.getElementById('btn-banner-return')?.addEventListener('click', () => this.closeWorkbench());
        }
        return;
      }

      const flags = this.attemptFlags || { usedHint: false, usedSolution: false };
      const medal = flags.usedSolution ? 'Bronze' : flags.usedHint ? 'Silver' : 'Gold';
      const mult = medal === 'Gold' ? 1.5 : medal === 'Silver' ? 1.2 : 1.0;

      const firstClear = !this.state.completedQuests.includes(q.id);
      if (firstClear) {
        this.state.completedQuests.push(q.id);
        this.state.streak = (this.state.streak || 0) + 1;
      }

      if (!this.state.masteryMap) this.state.masteryMap = {};
      const rankOrder = { Bronze: 1, Silver: 2, Gold: 3 };
      const prevMedal = this.state.masteryMap[q.id];
      const upgraded = !prevMedal || rankOrder[medal] > rankOrder[prevMedal];
      if (upgraded) this.state.masteryMap[q.id] = medal;

      const streakBonus = firstClear ? this.state.streak * 25 : 0;
      const earnedXp = firstClear ? Math.round(q.xp * mult) + streakBonus : (upgraded ? 50 : 0);
      if (earnedXp > 0) this.state.xp += earnedXp;

      const wingTotal = this.quests.filter((x) => x.wingId === q.wingId).length;
      const wingDone = this.quests.filter((x) => x.wingId === q.wingId && this.state.completedQuests.includes(x.id)).length;
      const rewardName = q.wingId === 'beginner'
        ? 'Emerald Character Aura'
        : q.wingId === 'adept' ? 'Golden Character Crown' : 'Crimson Orbital Core';

      this.saveState();
      this.scene?.celebrateChamberMastery();

      this.mainTerm?.writeln(`\n[PORTAL MASTERED] ${medal.toUpperCase()} MEDAL! (+${earnedXp} XP · Streak ${this.state.streak}x)`, 'ok');
      this.mainTerm?.writeln(`[WING RELICS] ${wingDone}/${wingTotal} ${q.wingId.toUpperCase()} Portals Mastered (Unlock: ${rewardName})`, 'gold');

      const banner = document.getElementById('q-mastery-banner');
      if (banner) {
        banner.innerHTML = `
          <div class="mb-left">
            <strong>${medal.toUpperCase()} MASTERY EARNED (+${earnedXp} XP · ${this.state.streak}x Streak)</strong>
            <span>${wingDone}/${wingTotal} ${q.wingId.toUpperCase()} Relics — ${wingDone === wingTotal ? `${rewardName} UNLOCKED on your 3D Character!` : `Master all ${wingTotal} to unlock ${rewardName}`}</span>
          </div>
          <div class="mb-actions">
            <button id="btn-banner-return" class="btn btn-emerald">Step Back to 3D Room -&gt;</button>
          </div>
        `;
        banner.classList.remove('hidden');
        document.getElementById('btn-banner-return')?.addEventListener('click', () => this.closeWorkbench());
      }
    }

    appendTerminalLine(outEl, text, cls = 'term-info') {
      if (!outEl) return;
      const div = document.createElement('div');
      div.className = `term-line ${cls}`;
      div.textContent = text;
      outEl.appendChild(div);
      outEl.scrollTop = outEl.scrollHeight;
    }

    executeCommand(rawCmd, isExam = false, shellOverride = null) {
      const cmd = rawCmd.trim();
      if (!cmd) return;

      const shell = shellOverride || (isExam ? this.examTerm : this.mainTerm);

      if (cmd === 'help') {
        shell?.writeln('RHEL 10 Commands (press Tab to autocomplete):', 'gold');
        shell?.writeln('  Files & Perms : pwd, ls (-la/-Z), cd, cat, mkdir, touch, cp, chmod, echo, find, grep, tar, vim', 'dim');
        shell?.writeln('  Packages/Apps : dnf5, dnf, rpm, flatpak, podman, systemctl, loginctl, hostnamectl', 'dim');
        shell?.writeln('  Security/Net  : semanage, restorecon, firewall-cmd, nmcli, setfacl, getfacl, visudo, sshd, chronyc', 'dim');
        shell?.writeln('  Storage/Users : pvcreate, vgcreate, lvcreate, lvextend, mkfs.*, mkswap, swapon, df, useradd, groupadd', 'dim');
        return;
      }

      if (cmd === 'verify' || cmd === 'reboot-check') {
        this.runRebootPersistenceAudit(shell, isExam);
        return;
      }

      if (/^vi[m]?\s+\S+/.test(cmd)) {
        const target = cmd.split(/\s+/)[1];
        this.recordCommand(cmd, isExam);
        this.openVimModal(target, isExam);
        return;
      }

      if (/^nmtui(-edit|-hostname|-connect)?(\s|$)/.test(cmd)) {
        this.openNmtuiModal(isExam);
        return;
      }

      this.recordCommand(cmd, isExam);

      // Try stateful Virtual RHEL 10 OS filesystem first
      const fsOut = shell?.os?.executeBuiltin(cmd);
      if (fsOut !== null && fsOut !== undefined) {
        if (fsOut) shell?.writeln(fsOut, 'info');
        return;
      }

      const output = this.simulateRhel10Output(cmd);
      if (output) shell?.writeln(output, 'ok');
    }

    recordCommand(cmd, isExam) {
      if (isExam) {
        const tid = this.examState.activeTaskId;
        if (!tid) return;
        if (!this.examState.commandsByTask[tid]) this.examState.commandsByTask[tid] = [];
        this.examState.commandsByTask[tid].push(cmd);
        this.evaluateExamTask(tid);
      } else {
        this.executedCommands.push(cmd);
        if (this.activeMode === 'timetrial' && this.ttRun?.active && this.activeQuest) {
          this.ttRun.totalCmds++;
          const hitStep = this.activeQuest.steps.some((s) => s.pattern.test(cmd));
          if (hitStep) this.ttRun.validCmds++;
          const acc = Math.round((this.ttRun.validCmds / Math.max(1, this.ttRun.totalCmds)) * 100);
          const accEl = document.getElementById('tt-acc');
          if (accEl) accEl.textContent = `${acc}%`;
        }
        this.renderChecklist();
      }
    }

    simulateRhel10Output(cmd) {
      if (/^pwd(\s|$)/.test(cmd)) return '/root';
      if (/^ls\s+-[a-z]*l[a-z]*a|^ls\s+-[a-z]*a[a-z]*l/.test(cmd)) {
        return 'total 24\ndr-xr-x---. 4 root root 168 Dec  5 08:30 .\ndr-xr-xr-x. 18 root root 235 Dec  5 08:00 ..\n-rw-r--r--. 1 root root 141 Dec  5 08:00 .bashrc\n-rw-------. 1 root root 982 Dec  5 08:00 anaconda-ks.cfg';
      }
      if (/^ls\s+-l\s+\/tmp\/deploy\.sh/.test(cmd)) return '-rwxr-xr-x. 1 root root 0 Dec  5 08:35 /tmp/deploy.sh';
      if (/^ls\s+.*\/tmp\/lab1/.test(cmd)) return '-rw-r--r--. 1 root root 0 Dec  5 08:35 notes.bak\n-rw-r--r--. 1 root root 0 Dec  5 08:35 notes.txt';
      if (/^cd\s+/.test(cmd)) return 'Changed working directory.';
      if (/^cat\s+\/etc\/redhat-release/.test(cmd)) return 'Red Hat Enterprise Linux release 10.0 (Coughlan)';
      if (/^hostnamectl(\s|$)/.test(cmd) && !cmd.includes('set-hostname')) {
        return ' Static hostname: node1.domain.example.com\nOperating System: Red Hat Enterprise Linux 10.0 (Coughlan)\n          Kernel: Linux 6.12.0-55.el10.x86_64';
      }
      if (/^dnf5?\s+search/.test(cmd)) return 'httpd.x86_64 : Apache HTTP Server (AppStream)';
      if (/^dnf5?\s+install/.test(cmd)) return 'Installed:\n  httpd-2.4.62-1.el10.x86_64\nComplete!';
      if (/^rpm\s+-q/.test(cmd)) return 'httpd-2.4.62-1.el10.x86_64';
      if (/^dnf5?\s+repolist/i.test(cmd)) return 'repo id     repo name\nBaseOS      RHEL 10.0 BaseOS\nAppStream   RHEL 10.0 AppStream';
      if (/^dnf5?\s+config-manager/i.test(cmd)) return 'Repository added cleanly.';
      if (/^flatpak\s+remote-add/i.test(cmd)) return 'Added user-scoped Flatpak remote "extra".';
      if (/^flatpak\s+install/i.test(cmd)) return 'Installing codium from extra (user scope)... Complete.';
      if (/^flatpak\s+list/i.test(cmd)) return 'Codium   com.vscodium.codium   1.95.0   stable   extra';
      if (/^tuned-adm\s+recommend/.test(cmd)) return 'virtual-guest';
      if (/^tuned-adm\s+active/.test(cmd)) return 'Current active profile: virtual-guest';
      if (/^pvcreate/.test(cmd)) return '  Physical volume "/dev/vdb1" successfully created.';
      if (/^vgcreate/.test(cmd)) return '  Volume group "myvol" successfully created.';
      if (/^lvcreate/.test(cmd)) return '  Logical volume "mydatabase" created.';
      if (/^lvextend/.test(cmd)) return '  Size of logical volume myvg/home changed to 152.00 MiB. Filesystem resized online.';
      if (/^mkswap/.test(cmd)) return 'Setting up swapspace version 1, size = 250 MiB';
      if (/^swapon\s+--show/.test(cmd)) return 'NAME      TYPE      SIZE USED PRIO\n/dev/vdb2 partition 250M   0B   -2';
      if (/^df\s+-h/.test(cmd)) return '/dev/mapper/myvg-home  152M  14M  138M  10% /home';
      if (/^semanage/.test(cmd)) return 'SELinux policy updated.';
      if (/^restorecon/.test(cmd)) return 'Relabeled /var/www/html/index.html -> httpd_sys_content_t';
      if (/^firewall-cmd/.test(cmd)) return 'success';
      if (/^curl/.test(cmd)) return 'HTTP/1.1 200 OK — RHEL 10 httpd serving on port 82';
      if (/^getfacl/.test(cmd)) return 'user::rw-\nuser:natasha:rw-\nuser:harry:---\nother::r--';
      if (/^visudo\s+-cf/.test(cmd)) return '/etc/sudoers.d/elite: parsed OK';
      if (/^sshd\s+-t/.test(cmd)) return 'sshd syntax OK.';
      if (/^chronyc\s+sources/.test(cmd)) return '^* classroom.example.com  Stratum 2  Synced (+12us)';
      if (/^nmcli/.test(cmd)) return 'Connection updated and activated.';
      if (/^systemctl\s+list-timers/.test(cmd)) return 'NEXT: 42s left | UNIT: logger.timer | ACTIVATES: logger.service';
      if (/^systemctl\s+(is-active|status)/.test(cmd)) return 'active (running)';
      if (/^podman\s+ps/.test(cmd)) return 'CONTAINER ID  IMAGE               STATUS   NAMES\n9b7c12d84f01  postgres:16-alpine  Up 4s    pg-store';
      if (/^passwd/.test(cmd)) return 'passwd: all authentication tokens updated successfully.';
      return 'Command executed (exit code 0).';
    }

    // --- PRACTICE EXAM SIMULATOR WING ---
    openExamSimulator() {
      this.examState.open = true;
      this.scene?.setPaused(true);
      const modal = document.getElementById('exam-simulator-modal');
      if (modal) modal.classList.remove('hidden');

      this.renderExamTaskGrid();
      if (!this.examState.activeTaskId && this.examTasks.length > 0) {
        this.selectExamTask(this.examTasks[0].id);
      }
      if (!this.examState.running) {
        this.startExamTimer();
      }
      setTimeout(() => {
        this.examTerm?.fit();
        this.examTerm?.focus();
      }, 80);
    }

    closeExamSimulator() {
      this.examState.open = false;
      document.getElementById('exam-simulator-modal')?.classList.add('hidden');
      this.scene?.setPaused(this.focusMode2D);
    }

    startExamTimer() {
      if (this.examState.interval) clearInterval(this.examState.interval);
      this.examState.running = true;
      const updateDisplay = () => {
        const s = this.examState.secondsLeft;
        const hrs = String(Math.floor(s / 3600)).padStart(2, '0');
        const mins = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
        const secs = String(s % 60).padStart(2, '0');
        const el = document.getElementById('sim-timer-display');
        if (el) el.textContent = `${hrs}:${mins}:${secs}`;
      };
      updateDisplay();
      this.examState.interval = setInterval(() => {
        if (this.examState.secondsLeft > 0) {
          this.examState.secondsLeft--;
          updateDisplay();
        }
      }, 1000);
    }

    renderExamTaskGrid() {
      const grid = document.getElementById('exam-task-grid');
      if (!grid) return;

      const nodeFilter = this.examState.activeNode;
      const nodeTasks = this.examTasks.filter((t) => t.node === nodeFilter);

      grid.innerHTML = nodeTasks.map((t, idx) => {
        const done = this.examState.completedIds.includes(t.id);
        const flagged = this.examState.flaggedIds.includes(t.id);
        const active = this.examState.activeTaskId === t.id;
        const locked = !this.state.isPro && idx >= 3; // First 3 tasks per node free to try in Exam Simulator
        return `
          <button class="exam-tile ${active ? 'active' : ''} ${done ? 'done' : ''} ${flagged ? 'flagged' : ''} ${locked ? 'locked' : ''}" data-tid="${t.id}">
            <span class="et-num">Task ${t.examTaskNum}</span>
            <span class="et-pts">${locked ? 'PRO' : done ? 'PASS' : `${t.examPoints || 15} pts`}</span>
            <span class="et-title">${t.title}</span>
          </button>
        `;
      }).join('');

      grid.querySelectorAll('.exam-tile').forEach((btn, idx) => {
        btn.addEventListener('click', () => {
          if (!this.state.isPro && idx >= 3) {
            this.openUpgradeModal('Full 22-Task EX200 Practice Exam');
            return;
          }
          this.selectExamTask(btn.dataset.tid);
        });
      });

      const scoreSummary = document.getElementById('sim-progress-label');
      if (scoreSummary) {
        scoreSummary.textContent = `${this.examState.completedIds.length}/${this.examTasks.length} Tasks Completed`;
      }
    }

    selectExamTask(taskId) {
      const task = this.examTasks.find((t) => t.id === taskId);
      if (!task) return;
      this.examState.activeTaskId = task.id;
      this.examState.activeNode = task.node;

      document.querySelectorAll('.node-tab').forEach((b) => {
        b.classList.toggle('active', b.dataset.node === task.node);
      });

      document.getElementById('exam-task-heading').textContent = `Task ${task.examTaskNum}: ${task.title}`;
      document.getElementById('exam-task-desc').textContent = task.description;

      const user = task.id.includes('podman') ? 'devops' : 'root';
      const bannerLines = [
        { text: `Connected to ${task.node}.domain.example.com — EX200 Practice Exam Environment (xterm.js)`, kind: 'dim' }
      ];
      (task.initialLogs || []).forEach((l) => bannerLines.push({ text: l, kind: 'info' }));
      this.examTerm?.resetSession(task.node, user, bannerLines);

      this.renderExamTaskGrid();
      this.renderExamChecklist(task);
      setTimeout(() => {
        this.examTerm?.fit();
        this.examTerm?.focus();
      }, 60);
    }

    renderExamChecklist(task) {
      const box = document.getElementById('exam-checklist');
      if (!box || !task) return;
      const cmds = this.examState.commandsByTask[task.id] || [];
      box.innerHTML = task.steps.map((step, i) => {
        const pass = cmds.some((c) => step.pattern.test(c));
        return `<div class="check-row ${pass ? 'pass' : ''}"><span class="check-dot">${pass ? 'OK' : i + 1}</span><span>${step.label}</span></div>`;
      }).join('');
    }

    evaluateExamTask(taskId) {
      const task = this.examTasks.find((t) => t.id === taskId);
      if (!task) return;
      const cmds = this.examState.commandsByTask[taskId] || [];
      this.renderExamChecklist(task);
      const allPass = task.steps.every((s) => cmds.some((c) => s.pattern.test(c)));
      if (allPass && !this.examState.completedIds.includes(taskId)) {
        this.examState.completedIds.push(taskId);
        this.scene?.playQuestCompleteChime();
        this.examTerm?.writeln(`\n[EXAM GRADER] Task ${task.examTaskNum} verified (+${task.examPoints || 15} pts)!`, 'ok');
        this.renderExamTaskGrid();
      }
    }

    gradePracticeExam() {
      const totalPts = this.examTasks.reduce((sum, t) => sum + (t.examPoints || 15), 0);
      const earnedRaw = this.examTasks
        .filter((t) => this.examState.completedIds.includes(t.id))
        .reduce((sum, t) => sum + (t.examPoints || 15), 0);
      const scaledScore = totalPts ? Math.round((earnedRaw / totalPts) * 300) : 0;
      const passed = scaledScore >= 210;

      const report = document.getElementById('exam-grade-report');
      if (!report) return;
      report.innerHTML = `
        <div class="grade-banner ${passed ? 'pass' : 'fail'}">
          <div>
            <div class="grade-verdict">${passed ? 'PASS — RHCSA EX200 READY' : 'NOT YET PASSING (TARGET: 210 / 300)'}</div>
            <div class="grade-sub">${this.examState.completedIds.length} of ${this.examTasks.length} exam tasks verified</div>
          </div>
          <div class="grade-score">${scaledScore} / 300</div>
        </div>
      `;
      if (passed && !this.state.examPassed) {
        this.state.examPassed = true;
        this.saveState();
      }
      report.classList.remove('hidden');
    }

    // --- SCHOLARLY EX200 POST-REBOOT PERSISTENCE AUDITOR ---
    runRebootPersistenceAudit(shell, isExam = false) {
      const targetShell = shell || (isExam ? this.examTerm : this.mainTerm);
      const cmds = isExam
        ? (this.examState.commandsByTask[this.examState.activeTaskId] || [])
        : (this.executedCommands || []);
      const quest = isExam
        ? this.examTasks.find((t) => t.id === this.examState.activeTaskId)
        : this.activeQuest;

      targetShell?.writeln('=== EX200 POST-REBOOT PERSISTENCE AUDIT ===', 'gold');
      const warnings = [];
      const passes = [];

      if (cmds.some((c) => /systemctl\s+start\b/.test(c)) && !cmds.some((c) => /systemctl\s+enable\b/.test(c))) {
        warnings.push('TRAP: You ran "systemctl start" without "enable" — service will NOT survive Red Hat\'s grading reboot! Use: systemctl enable --now <svc>');
      } else if (cmds.some((c) => /systemctl\s+enable\b/.test(c))) {
        passes.push('OK: systemd unit enabled persistently for boot.');
      }

      if (cmds.some((c) => /firewall-cmd/.test(c))) {
        if (!cmds.some((c) => /--permanent/.test(c))) warnings.push('TRAP: firewall-cmd rule missing --permanent (vanishes after reboot!).');
        if (!cmds.some((c) => /--reload/.test(c))) warnings.push('TRAP: firewall-cmd missing --reload (permanent rules not yet active!).');
        if (cmds.some((c) => /--permanent/.test(c)) && cmds.some((c) => /--reload/.test(c))) passes.push('OK: firewalld rule is both --permanent and --reload active.');
      }

      if (cmds.some((c) => /lvextend/.test(c)) && !cmds.some((c) => /lvextend.*(-r|--resizefs)|xfs_growfs|resize2fs/.test(c))) {
        warnings.push('TRAP: lvextend ran without -r (--resizefs) — block device grew, but filesystem did NOT!');
      }

      if (cmds.some((c) => /passwd\s+root/.test(c)) && quest?.id === 'rhel10-rd-break' && !cmds.some((c) => /autorelabel/.test(c))) {
        warnings.push('TRAP: After rd.break root password reset, you MUST run "touch /.autorelabel" or SELinux locks you out!');
      }

      if (cmds.some((c) => /nmcli\s+con(nection)?\s+mod/.test(c)) && !cmds.some((c) => /nmcli\s+con(nection)?\s+up/.test(c))) {
        warnings.push('TRAP: nmcli profile modified but not activated — run "nmcli con up <name>"!');
      }

      const stepTotal = quest?.steps?.length || 0;
      const stepHit = (quest?.steps || []).filter((s) => cmds.some((c) => s.pattern.test(c))).length;
      targetShell?.writeln(`Objectives Verified: ${stepHit}/${stepTotal}`, stepHit === stepTotal && stepTotal > 0 ? 'ok' : 'cyan');
      passes.forEach((p) => targetShell?.writeln(`  + ${p}`, 'ok'));
      warnings.forEach((w) => targetShell?.writeln(`  ! ${w}`, 'err'));
      if (warnings.length === 0) {
        targetShell?.writeln('  + Zero EX200 persistence traps detected in executed commands.', 'ok');
      }
    }

    // --- GAME MASTER MASTERY CODEX & ACHIEVEMENTS ---
    getAchievements() {
      const done = this.state.completedQuests || [];
      const medals = Object.values(this.state.masteryMap || {});
      const goldCount = medals.filter((m) => m === 'Gold').length;
      const ttVals = Object.values(this.state.timeTrials || {});
      const sRankCount = ttVals.filter((t) => t.rank === 'S').length;
      const stationKeys = Object.keys(this.state.completedStations || {});
      const breakfixDone = stationKeys.some((k) => k.endsWith(':breakfix'));

      return [
        { id: 'first', title: 'First Blood', desc: 'Complete your first RHEL 10 hands-on quest.', unlocked: done.length >= 1 },
        { id: 'vim', title: 'Vim Survivor', desc: 'Complete the full cd, Vim Editor & man Pages lab.', unlocked: done.includes('beg-cd-vim-man') },
        { id: 'net', title: 'Network Architect', desc: 'Configure Static IPv4 & Hostname via nmtui or nmcli.', unlocked: done.includes('rhel10-nmcli-static') },
        { id: 'speed', title: 'Speed Demon', desc: 'Earn an S-RANK in any Time Trial run.', unlocked: sRankCount >= 1 },
        { id: 'gold', title: 'Gold Standard', desc: 'Earn 3+ Gold Mastery Medals (zero hints/solutions).', unlocked: goldCount >= 3 },
        { id: 'incident', title: 'Incident Commander', desc: 'Resolve a live Break/Fix production server incident.', unlocked: breakfixDone },
        { id: 'scholar', title: 'Scholar of the Vault', desc: 'Clear 5+ interactive station tasks across the rooms.', unlocked: stationKeys.length >= 5 },
        { id: 'ex200', title: 'RHCSA EX200 Ready', desc: 'Score >= 210 / 300 on the Practice Exam Simulator.', unlocked: Boolean(this.state.examPassed) }
      ];
    }

    openCodexModal() {
      const modal = document.getElementById('codex-modal');
      const host = document.getElementById('codex-body');
      if (!modal || !host) return;

      const totalQ = this.quests.length;
      const doneQ = (this.state.completedQuests || []).length;
      const pct = totalQ ? Math.round((doneQ / totalQ) * 100) : 0;
      const goldCount = Object.values(this.state.masteryMap || {}).filter((m) => m === 'Gold').length;
      const stationDone = Object.keys(this.state.completedStations || {}).length;
      const achs = this.getAchievements();
      const achUnlocked = achs.filter((a) => a.unlocked).length;

      const wingHtml = ['beginner', 'adept', 'expert'].map((wid) => {
        const w = this.wings.find((x) => x.id === wid);
        const wq = this.quests.filter((q) => q.wingId === wid);
        const wd = wq.filter((q) => (this.state.completedQuests || []).includes(q.id)).length;
        const wpct = wq.length ? Math.round((wd / wq.length) * 100) : 0;
        return `
          <div class="codex-wing-card">
            <div class="codex-wing-top">
              <span>${w?.shortName || wid}</span>
              <span style="color:#34d399;">${wd}/${wq.length} (${wpct}%)</span>
            </div>
            <div class="codex-bar"><div class="codex-bar-fill" style="width:${wpct}%;"></div></div>
          </div>
        `;
      }).join('');

      host.innerHTML = `
        <div class="codex-summary">
          <div class="codex-stat"><strong>${pct}%</strong><span>EX200 Lab Readiness</span></div>
          <div class="codex-stat"><strong>${this.state.xp} XP</strong><span>${this.getCurrentRank().title}</span></div>
          <div class="codex-stat"><strong>${goldCount}</strong><span>Gold Mastery Medals</span></div>
          <div class="codex-stat"><strong>${stationDone}</strong><span>Station Tasks Cleared</span></div>
          <div class="codex-stat"><strong>${achUnlocked}/${achs.length}</strong><span>GM Achievements</span></div>
        </div>
        <div class="codex-sec-title">Skill Wing Readiness</div>
        <div class="codex-wings">${wingHtml}</div>
        <div class="codex-sec-title">Game Master Achievements &amp; Relics</div>
        <div class="codex-ach-grid">
          ${achs.map((a) => `
            <div class="ach-card ${a.unlocked ? 'unlocked' : ''}">
              <span class="ach-tag">${a.unlocked ? 'UNLOCKED' : 'LOCKED'}</span>
              <h4>${a.title}</h4>
              <p>${a.desc}</p>
            </div>
          `).join('')}
        </div>
      `;
      modal.classList.remove('hidden');
    }

    exportMasteryTranscript() {
      const achs = this.getAchievements();
      const lines = [
        `# RHEL 10 RHCSA (EX200) 3D Quest Studio — Mastery Transcript`,
        `- **Rank:** ${this.getCurrentRank().title}`,
        `- **Total XP:** ${this.state.xp} XP`,
        `- **Quests Mastered:** ${(this.state.completedQuests || []).length} / ${this.quests.length}`,
        `- **Station Activities Cleared:** ${Object.keys(this.state.completedStations || {}).length}`,
        ``,
        `## Achievements`,
        ...achs.map((a) => `- [${a.unlocked ? 'x' : ' '}] **${a.title}** — ${a.desc}`),
        ``,
        `## Completed Quests`,
        ...(this.state.completedQuests || []).map((id) => {
          const q = this.quests.find((x) => x.id === id);
          const medal = (this.state.masteryMap || {})[id] || 'Cleared';
          return `- [x] ${q ? q.title : id} (${medal})`;
        })
      ];
      const blob = new Blob([lines.join('\n')], { type: 'text/markdown' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'rhcsa-rhel10-mastery-transcript.md';
      a.click();
      this.showToast('Exported rhcsa-rhel10-mastery-transcript.md!');
    }

    // --- VIM MODAL ---
    openVimModal(filePath, isExam = false) {
      this.vimTargetFile = { path: filePath, isExam };
      const modal = document.getElementById('vim-modal');
      const editor = document.getElementById('vim-textarea');
      const shell = isExam ? this.examTerm : this.mainTerm;
      const fullPath = shell?.os?.resolvePath(filePath);
      const existing = fullPath && shell?.os?.files?.[fullPath]?.content;

      document.getElementById('vim-filename').textContent = `VIM — ${filePath}`;
      if (existing) {
        editor.value = existing;
      } else if (filePath.includes('web1.container')) {
        editor.value = '[Unit]\nDescription=RHEL 10 Quadlet Web Server\n\n[Container]\nImage=docker.io/library/nginx:latest\nPublishPort=8080:80\n\n[Install]\nWantedBy=default.target\n';
      } else if (filePath.includes('logger.service')) {
        editor.value = '[Unit]\nDescription=EX200 Log Collector\n\n[Service]\nType=oneshot\nExecStart=/usr/local/bin/logger\n';
      } else if (filePath.includes('logger.timer')) {
        editor.value = '[Unit]\nDescription=Run EX200 Logger Every Minute\n\n[Timer]\nOnCalendar=*-*-* *:*:00\nPersistent=true\n\n[Install]\nWantedBy=timers.target\n';
      } else if (filePath.includes('server.conf')) {
        editor.value = '# RHEL 10 Practice Config (/tmp/vimlab/server.conf)\n# Step 1: Edit this text (INSERT mode)\n# Step 2: Press Esc -> type :wq in the bar below (or click ":wq Save & Quit")\nServerName=node1.domain.example.com\nListenPort=8080\n';
      } else {
        editor.value = `# ${filePath}\n`;
      }
      const modePill = document.getElementById('vim-mode-pill');
      const exInput = document.getElementById('vim-ex-input');
      if (modePill) { modePill.textContent = '-- INSERT --'; modePill.classList.remove('normal'); }
      if (exInput) exInput.value = '';
      modal?.classList.remove('hidden');
      editor?.focus();
    }

    runVimExCommand() {
      const exInput = document.getElementById('vim-ex-input');
      const cmd = (exInput?.value || '').trim();
      if (!cmd) return;
      if (cmd === ':wq' || cmd === ':x' || cmd === 'wq') {
        this.saveVimModal();
      } else if (cmd === ':w' || cmd === 'w') {
        const content = document.getElementById('vim-textarea')?.value || '';
        const { path, isExam } = this.vimTargetFile || { path: 'file', isExam: false };
        const shell = isExam ? this.examTerm : this.mainTerm;
        if (shell?.os) {
          const full = shell.os.resolvePath(path);
          shell.os.ensureParentDirs(full);
          shell.os.files[full] = { content, mode: '-rw-r--r--', context: 'etc_t' };
        }
        this.showToast(`"${path}" written (${content.length} bytes) — still editing in Vim`);
        if (exInput) exInput.value = '';
      } else if (cmd === ':q!' || cmd === ':q' || cmd === 'q!') {
        document.getElementById('vim-modal')?.classList.add('hidden');
        (this.vimTargetFile?.isExam ? this.examTerm : this.mainTerm)?.focus();
      } else if (cmd === ':set nu' || cmd === ':set number') {
        this.showToast('Vim :set number enabled (line numbering active)');
        if (exInput) exInput.value = '';
      } else {
        this.showToast(`Unknown Vim command "${cmd}" — try :wq, :w, :q!, or :set nu`);
      }
    }

    saveVimModal() {
      const modal = document.getElementById('vim-modal');
      const content = document.getElementById('vim-textarea')?.value || '';
      modal?.classList.add('hidden');
      const { path, isExam } = this.vimTargetFile || { path: 'file', isExam: false };
      const shell = isExam ? this.examTerm : this.mainTerm;
      if (shell?.os) {
        const full = shell.os.resolvePath(path);
        shell.os.ensureParentDirs(full);
        shell.os.files[full] = { content, mode: '-rw-r--r--', context: 'etc_t' };
      }
      shell?.printSystemNote(`"${path}" written (${content.length} bytes)`, 'ok');
      this.recordCommand(`vim ${path}`, isExam);
      shell?.focus();
    }

    // --- INTERACTIVE NMTUI MODAL ---
    openNmtuiModal(isExam = false) {
      this.nmtuiContext = { isExam };
      const modal = document.getElementById('nmtui-modal');
      const shell = isExam ? this.examTerm : this.mainTerm;
      const curHost = (shell?.os?.files?.['/etc/hostname']?.content || 'node1.domain.example.com').trim();
      const hostInput = document.getElementById('nmtui-hostname');
      if (hostInput) hostInput.value = curHost;
      modal?.classList.remove('hidden');
      hostInput?.focus();
    }

    applyNmtuiModal() {
      const modal = document.getElementById('nmtui-modal');
      modal?.classList.add('hidden');
      const isExam = Boolean(this.nmtuiContext?.isExam);
      const shell = isExam ? this.examTerm : this.mainTerm;

      const hostname = (document.getElementById('nmtui-hostname')?.value || '').trim();
      const profile = (document.getElementById('nmtui-profile')?.value || 'enp1s0').trim();
      const method = (document.getElementById('nmtui-method')?.value || 'manual').trim();
      const ip = (document.getElementById('nmtui-ip')?.value || '').trim();
      const gw = (document.getElementById('nmtui-gw')?.value || '').trim();
      const dns = (document.getElementById('nmtui-dns')?.value || '').trim();
      const activate = Boolean(document.getElementById('nmtui-autoconnect')?.checked);

      if (shell?.os) {
        if (hostname) {
          shell.os.files['/etc/hostname'] = { content: hostname + '\n', mode: '-rw-r--r--', context: 'hostname_etc_t' };
        }
        const keyfilePath = `/etc/NetworkManager/system-connections/${profile}.nmconnection`;
        shell.os.ensureParentDirs(keyfilePath);
        shell.os.files[keyfilePath] = {
          content: `[connection]\nid=${profile}\ntype=ethernet\nautoconnect=${activate}\n\n[ipv4]\nmethod=${method}\naddress1=${ip},${gw}\ndns=${dns};\n`,
          mode: '-rw-------',
          context: 'NetworkManager_etc_rw_t'
        };
      }

      if (hostname) {
        shell?.printSystemNote(`[nmtui] Set persistent hostname -> ${hostname} (/etc/hostname)`, 'ok');
        this.recordCommand(`nmtui:hostname=${hostname}`, isExam);
      }
      if (ip || gw || dns) {
        shell?.printSystemNote(`[nmtui] Saved ${profile}.nmconnection (IP=${ip || 'unset'}, GW=${gw || 'unset'}, DNS=${dns || 'unset'}, method=${method})`, 'ok');
        this.recordCommand(`nmtui:${profile}:${ip}:${gw}:${dns}:${method}`, isExam);
      }
      if (activate) {
        shell?.printSystemNote(`[nmtui] Connection '${profile}' successfully activated (equivalent: nmcli con up ${profile}).`, 'ok');
        this.recordCommand(`nmtui:activate=${profile}`, isExam);
      }
      shell?.focus();
    }

    // --- STUDY GUIDES & PAYWALL ---
    renderStudyGuides() {
      const host = document.getElementById('guide-content');
      if (!host) return;
      host.innerHTML = this.guides.map((g) => `
        <article class="guide-card">
          <div class="guide-head">
            <span class="qi-badge">${g.badge}</span>
            <h3>${g.title}</h3>
          </div>
          ${g.sections.map((s) => `<div class="guide-sec"><h4>${s.heading}</h4><p>${s.body}</p></div>`).join('')}
        </article>
      `).join('');
    }

    openUpgradeModal(lockedItemName = '') {
      const modal = document.getElementById('upgrade-modal');
      if (!modal) return;
      document.getElementById('upgrade-reason').textContent = lockedItemName
        ? `"${lockedItemName}" is part of the full RHEL 10 RHCSA Pro Vault.`
        : 'Beginner Wing is 100% free! Upgrade to unlock all Adept, Expert, and full 22-task EX200 Practice Exam labs.';
      document.getElementById('price-lifetime').textContent = this.config.pricing.lifetimePrice;
      document.getElementById('price-compare').textContent = this.config.pricing.lifetimeCompareAt;
      document.getElementById('btn-buy-lifetime').href = this.config.pricing.checkoutUrlLifetime;
      document.getElementById('license-msg').textContent = '';
      modal.classList.remove('hidden');
    }

    async activateLicenseKey() {
      const input = document.getElementById('license-key-input');
      const msg = document.getElementById('license-msg');
      const btn = document.getElementById('btn-activate-key');
      const key = (input?.value || '').trim();
      if (!key) {
        msg.textContent = 'Enter your Pro license key from Gumroad or Lemon Squeezy.';
        msg.className = 'lic-msg err';
        return;
      }

      const endpoint = this.config.licensing?.verifyEndpoint || '/api/verify-license';
      if (btn) btn.disabled = true;
      msg.textContent = 'Verifying license key with server...';
      msg.className = 'lic-msg';

      try {
        const resp = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ licenseKey: key })
        });
        const data = await resp.json().catch(() => ({}));
        if (resp.ok && data.valid) {
          this.state.isPro = true;
          this.state.licenseKey = key;
          this.saveState();
          this.renderExamTaskGrid();
          msg.textContent = 'Pro Vault unlocked! All wings and the full EX200 Practice Exam are active.';
          msg.className = 'lic-msg ok';
          setTimeout(() => document.getElementById('upgrade-modal')?.classList.add('hidden'), 900);
        } else {
          msg.textContent = data.error || 'Invalid license key. Please check your purchase email.';
          msg.className = 'lic-msg err';
        }
      } catch (_) {
        msg.textContent = 'Unable to reach license server. Run via Vercel deployment to verify live keys.';
        msg.className = 'lic-msg err';
      } finally {
        if (btn) btn.disabled = false;
      }
    }

    bindUIEvents() {
      // Onboarding level picker cards
      document.querySelectorAll('[data-start-wing]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const targetWing = btn.dataset.startWing;
          const skipChk = document.getElementById('chk-skip-welcome');
          if (skipChk) {
            this.state.onboarded = skipChk.checked;
            this.saveState();
          }
          document.getElementById('onboarding-modal')?.classList.add('hidden');
          this.stationManager?.close();
          if (targetWing === 'lecture-hall') {
            window.rhcsaLectureHall?.open(0);
          } else if (targetWing !== 'explore') {
            this.enterWing(targetWing);
          }
        });
      });

      document.getElementById('btn-start-guide')?.addEventListener('click', () => {
        document.getElementById('onboarding-modal')?.classList.remove('hidden');
      });

      // Main quest terminal input
      const input = document.getElementById('terminal-input');
      if (input) {
        input.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            this.executeCommand(input.value, false);
            input.value = '';
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (this.historyIdx > 0) { this.historyIdx--; input.value = this.cmdHistory[this.historyIdx] || ''; }
          } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (this.historyIdx < this.cmdHistory.length - 1) { this.historyIdx++; input.value = this.cmdHistory[this.historyIdx] || ''; }
            else { this.historyIdx = this.cmdHistory.length; input.value = ''; }
          }
        });
      }

      // Practice Exam terminal input
      const examInput = document.getElementById('exam-terminal-input');
      if (examInput) {
        examInput.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            this.executeCommand(examInput.value, true);
            examInput.value = '';
          }
        });
      }

      // Exam node tabs
      document.querySelectorAll('.node-tab').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.examState.activeNode = btn.dataset.node;
          document.querySelectorAll('.node-tab').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          const first = this.examTasks.find((t) => t.node === this.examState.activeNode);
          if (first) this.selectExamTask(first.id);
        });
      });

      document.getElementById('btn-flag-task')?.addEventListener('click', () => {
        const tid = this.examState.activeTaskId;
        if (!tid) return;
        const idx = this.examState.flaggedIds.indexOf(tid);
        if (idx >= 0) this.examState.flaggedIds.splice(idx, 1);
        else this.examState.flaggedIds.push(tid);
        this.renderExamTaskGrid();
      });

      document.getElementById('btn-grade-exam')?.addEventListener('click', () => this.gradePracticeExam());
      document.getElementById('btn-close-exam')?.addEventListener('click', () => this.closeExamSimulator());

      // Hero Dock + HUD buttons
      const openTerminalHandler = () => {
        document.getElementById('quest-workbench')?.classList.add('open');
        setTimeout(() => {
          this.mainTerm?.fit();
          this.mainTerm?.focus();
        }, 120);
      };
      document.getElementById('btn-open-workbench')?.addEventListener('click', openTerminalHandler);
      document.getElementById('hero-open-terminal')?.addEventListener('click', openTerminalHandler);
      document.getElementById('hero-open-exam')?.addEventListener('click', () => this.openExamSimulator());
      document.getElementById('btn-tt-start')?.addEventListener('click', () => {
        this.beginTimeTrialClock();
      });
      document.getElementById('btn-tt-restart')?.addEventListener('click', () => {
        if (this.activeQuest) this.selectQuest(this.activeQuest.id, false, 'timetrial');
      });
      document.getElementById('btn-redo-quest')?.addEventListener('click', () => {
        if (!this.activeQuest) return;
        this.selectQuest(this.activeQuest.id, false, this.activeMode || 'practice');
        this.showToast('Lab reset — ready to redo from Step 1!');
      });
      document.getElementById('btn-close-workbench')?.addEventListener('click', () => this.closeWorkbench());
      document.getElementById('btn-expand-term')?.addEventListener('click', () => this.toggleExpandTerminal());
      document.getElementById('btn-focus-2d')?.addEventListener('click', () => this.toggle2DFocusMode());
      document.getElementById('hud-upgrade-btn')?.addEventListener('click', () => this.openUpgradeModal());

      document.getElementById('btn-guides')?.addEventListener('click', () => document.getElementById('guide-modal')?.classList.remove('hidden'));
      document.getElementById('btn-close-guides')?.addEventListener('click', () => document.getElementById('guide-modal')?.classList.add('hidden'));
      document.getElementById('btn-codex')?.addEventListener('click', () => this.openCodexModal());
      document.getElementById('btn-close-codex')?.addEventListener('click', () => document.getElementById('codex-modal')?.classList.add('hidden'));
      document.getElementById('btn-export-codex')?.addEventListener('click', () => this.exportMasteryTranscript());
      document.getElementById('btn-reboot-check')?.addEventListener('click', () => this.runRebootPersistenceAudit(this.mainTerm, false));
      document.getElementById('btn-close-upgrade')?.addEventListener('click', () => document.getElementById('upgrade-modal')?.classList.add('hidden'));
      document.getElementById('btn-activate-key')?.addEventListener('click', () => this.activateLicenseKey());
      document.getElementById('btn-vim-save')?.addEventListener('click', () => this.saveVimModal());
      document.getElementById('btn-vim-cancel')?.addEventListener('click', () => document.getElementById('vim-modal')?.classList.add('hidden'));
      document.getElementById('btn-vim-ex-run')?.addEventListener('click', () => this.runVimExCommand());
      document.getElementById('vim-ex-input')?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); this.runVimExCommand(); }
      });
      document.getElementById('vim-textarea')?.addEventListener('keydown', (e) => {
        const pill = document.getElementById('vim-mode-pill');
        if (e.key === 'Escape') {
          e.preventDefault();
          if (pill) { pill.textContent = '-- NORMAL --'; pill.classList.add('normal'); }
          const ex = document.getElementById('vim-ex-input');
          if (ex) { ex.value = ':'; ex.focus(); }
        } else if (pill) {
          pill.textContent = '-- INSERT --';
          pill.classList.remove('normal');
        }
      });
      document.getElementById('btn-nmtui-apply')?.addEventListener('click', () => this.applyNmtuiModal());
      const closeNmtui = () => {
        document.getElementById('nmtui-modal')?.classList.add('hidden');
        (this.nmtuiContext?.isExam ? this.examTerm : this.mainTerm)?.focus();
      };
      document.getElementById('btn-nmtui-cancel')?.addEventListener('click', closeNmtui);
      document.getElementById('btn-nmtui-cancel-2')?.addEventListener('click', closeNmtui);
      document.getElementById('wing-filter')?.addEventListener('change', () => this.renderQuestList());

      document.getElementById('btn-how-term')?.addEventListener('click', () => {
        document.getElementById('term-how-guide')?.classList.toggle('hidden');
      });
      document.getElementById('btn-hint')?.addEventListener('click', () => {
        const box = document.getElementById('q-hint-box');
        if (!this.activeQuest || !box) return;
        if (this.attemptFlags) this.attemptFlags.usedHint = true;
        box.innerHTML = '<strong>HINTS (Silver Mastery):</strong><ul>' + this.activeQuest.hints.map((h) => `<li>${h}</li>`).join('') + '</ul>';
        box.classList.toggle('hidden');
      });

      document.getElementById('btn-solution')?.addEventListener('click', () => {
        const box = document.getElementById('q-solution-box');
        if (!this.activeQuest || !box) return;
        if (this.attemptFlags) this.attemptFlags.usedSolution = true;
        box.innerHTML = `<strong>SOLUTION COMMANDS (Bronze Mastery):</strong><pre>${this.activeQuest.solution.join('\n')}</pre><p>${this.activeQuest.explanation}</p>`;
        box.classList.toggle('hidden');
      });

      document.getElementById('btn-view-mode')?.addEventListener('click', (e) => {
        const mode = this.scene?.toggleViewMode();
        e.currentTarget.textContent = mode === 'third' ? '3rd Person [V]' : '1st Person [V]';
      });
      document.getElementById('btn-jump')?.addEventListener('click', () => this.scene?.triggerJump());
      document.getElementById('btn-autopan')?.addEventListener('click', (e) => {
        e.currentTarget.textContent = this.scene?.toggleAutoPan() ? 'Pan: ON [P]' : 'Pan: OFF [P]';
      });
      document.getElementById('btn-tour')?.addEventListener('click', (e) => {
        e.currentTarget.textContent = this.scene?.toggleGrandTour() ? 'Stop Tour [T]' : 'Grand Tour [T]';
      });
      document.getElementById('btn-audio')?.addEventListener('click', (e) => {
        e.currentTarget.textContent = this.scene?.toggleAudio() ? 'Audio: ON' : 'Audio: OFF';
      });

      window.addEventListener('keydown', (e) => {
        if (document.activeElement && ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
        if (e.key === '0') this.scene?.focusPreset('rotunda');
        if (['1', '2', '3', '4'].includes(e.key)) this.scene?.focusPreset(e.key);
        if (e.key === '9') this.scene?.focusPreset('drone');
        if (e.key === 'f' || e.key === 'F') this.toggle2DFocusMode();
        if (e.key === 'v' || e.key === 'V') document.getElementById('btn-view-mode')?.click();
        if (e.key === 'p' || e.key === 'P') document.getElementById('btn-autopan')?.click();
        if (e.key === 't' || e.key === 'T') document.getElementById('btn-tour')?.click();
        if (e.key === 'Escape') {
          document.getElementById('guide-modal')?.classList.add('hidden');
          document.getElementById('codex-modal')?.classList.add('hidden');
          document.getElementById('upgrade-modal')?.classList.add('hidden');
          document.getElementById('vim-modal')?.classList.add('hidden');
          document.getElementById('nmtui-modal')?.classList.add('hidden');
          document.getElementById('onboarding-modal')?.classList.add('hidden');
          this.stationManager?.close();
        }
      });
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    window.rhel10App = new Rhel10QuestApp();
  });
})();
