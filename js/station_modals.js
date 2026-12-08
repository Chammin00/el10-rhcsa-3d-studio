/**
 * RHEL 10 3D Quest Studio — Interactive Upskilling Activities for ALL 11 Giant Terminals
 * Every single station includes a hands-on learning & upskilling action/activity with XP rewards:
 *   1. Lecture Wall         -> Audio Slides + Per-Slide Comprehension Check (+50 XP)
 *   2. Study Notes & Traps  -> Interactive Exam Trap Blind-Drill & Command Recall (+60 XP)
 *   3. Exam Practice Lab    -> Live xterm.js RHEL 10 Shell + Flag Decoder Ribbon
 *   4. Time Trial Terminal  -> Click-to-Start Stopwatch + Live Accuracy % + S/A/B Rank
 *   5. Syntax Blitz Game    -> 3-Life Combo Arcade Quiz (+100 XP)
 *   6. Personal Notepad     -> Guided Recall Prompts + Self-Quiz Mask Mode + .md Export (+40 XP)
 *   7. Break/Fix Incident   -> Live Server Log Troubleshooting & Repair (+120 XP)
 *   8. Active-Recall Cards  -> Spaced-Repetition Deck ("Need Review" Re-queue vs "Mastered", +75 XP)
 *   9. Architecture Flow    -> Animated Pipeline Tracer + Shuffle Order Challenge (+80 XP)
 *  10. Flag & man Explorer  -> Interactive Command/Flag Sandbox + Flag Decoder Challenge (+75 XP)
 *  11. Room Boss Challenge  -> Multi-Quest Mastery Ticket (+300 XP)
 */

(function () {
  'use strict';

  class RoomStationManager {
    constructor(app) {
      this.app = app;
      this.modal = document.getElementById('station-modal');
      this.titleEl = document.getElementById('station-modal-title');
      this.badgeEl = document.getElementById('station-modal-badge');
      this.bodyEl = document.getElementById('station-modal-body');

      document.getElementById('btn-close-station')?.addEventListener('click', () => this.close());
    }

    close() {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
      this.modal?.classList.add('hidden');
    }

    getStationSkillProof(stationId, room, wing) {
      const byRoom = {
        'room-beg-files': {
          skill: 'Navigate RHEL 10 directories, inspect permissions, and edit config files safely with Vim & man pages.',
          checks: [
            { label: 'Inspect your current folder or release (pwd or cat /etc/redhat-release)', pattern: /^(pwd|cat\s+\/etc\/redhat-release)/, explain: 'Every Linux admin starts by confirming exact working directory and OS version.' },
            { label: 'Look up a manual page (man cd or man vim)', pattern: /^man\s+(1\s+)?(cd|vim|bash|man)/, explain: 'Red Hat EX200 has zero internet access — offline `man` pages are your #1 superpower.' }
          ]
        },
        'room-beg-services': {
          skill: 'Install RHEL 10 software with DNF5 and ensure systemd services survive reboots.',
          checks: [
            { label: 'Install or query httpd (dnf install -y httpd or rpm -q httpd)', pattern: /^(dnf5?\s+(search|install)|rpm\s+-q)/, explain: 'DNF resolves dependencies from BaseOS/AppStream while rpm -q verifies the local DB.' },
            { label: 'Enable & start a service (systemctl enable --now httpd)', pattern: /^systemctl\s+(enable\s+--now|is-active|status)/, explain: '`enable --now` creates the boot symlink AND starts the daemon immediately.' }
          ]
        },
        'room-adp-net': {
          skill: 'Configure persistent static IPv4 networking via nmtui or nmcli and verify NTP clock sync.',
          checks: [
            { label: 'Inspect or configure networking (nmtui, nmcli, or man nmcli)', pattern: /^(nmtui|nmcli|man\s+(nmcli|nmtui)|hostnamectl)/, explain: 'Both nmtui and nmcli write persistent keyfiles under /etc/NetworkManager/system-connections/.' },
            { label: 'Verify NTP clock sync (chronyc sources)', pattern: /^chronyc\s+sources/, explain: '`^*` in chronyc sources proves your server clock is actively synced to the stratum source.' }
          ]
        },
        'room-exp-sec': {
          skill: 'Keep SELinux Enforcing while authorizing non-standard ports, permanent firewalld rules, and ACLs.',
          checks: [
            { label: 'Authorize SELinux port or read man semanage', pattern: /^(semanage|man\s+semanage|restorecon)/, explain: 'Never disable SELinux — label non-standard ports with `semanage port -a -t http_port_t`.' },
            { label: 'Apply persistent firewall rule or ACL (firewall-cmd or setfacl)', pattern: /^(firewall-cmd|setfacl|getfacl|visudo|sshd\s+-t)/, explain: 'Always pair `--permanent` with `--reload` on firewalld so rules work now AND after reboot.' }
          ]
        },
        'room-exp-containers': {
          skill: 'Deploy RHEL 10 rootless Podman Quadlets and user-scoped Flatpak applications.',
          checks: [
            { label: 'Check Podman Quadlets or linger (loginctl, podman ps, or man podman)', pattern: /^(loginctl|podman|man\s+podman|systemctl\s+--user)/, explain: 'RHEL 10 Quadlets (.container files) + `loginctl enable-linger` survive logout & reboot.' },
            { label: 'Inspect user-scoped Flatpak (flatpak or man flatpak)', pattern: /^(flatpak|man\s+flatpak)/, explain: 'Passing `--user` isolates Flatpak remotes and apps to `~/.local/share/flatpak/`.' }
          ]
        }
      };

      if (byRoom[room.id]) return byRoom[room.id];

      // Wing-level tailored fallback for remaining Adept/Expert rooms (Storage, Users, Ops, Recovery)
      if (wing.id === 'adept') {
        return {
          skill: 'Master core RHCSA administration: LVM storage, users/SGID, archives, and tuned profiles.',
          checks: [
            { label: 'Inspect storage or manual (df -h, lvextend, or man lvextend)', pattern: /^(df|lvextend|vgcreate|pvcreate|lvcreate|swapon|man\s+(lvextend|fstab))/, explain: 'Always pass `-r` to `lvextend` so the mounted filesystem grows with the logical volume.' },
            { label: 'Check system tuning, users, or archives (tuned-adm, useradd, tar, or chmod)', pattern: /^(tuned-adm|useradd|groupadd|tar|chmod|find|grep)/, explain: 'Verifying every change immediately prevents silent exam failures after reboot.' }
          ]
        };
      }
      return {
        skill: 'Master advanced RHEL 10 troubleshooting, SELinux policy, and systemd persistence.',
        checks: [
          { label: 'Consult offline RHEL 10 documentation (man semanage, man podman, or man fstab)', pattern: /^man\s+/, explain: 'Knowing how to pull exact syntax from `man` pages offline guarantees you never blank out.' },
          { label: 'Run a live RHEL 10 diagnostic or config command (systemctl, semanage, firewall-cmd, or verify)', pattern: /^(systemctl|semanage|firewall-cmd|podman|setfacl|verify|reboot-check)/, explain: 'Hands-on execution builds lasting sysadmin muscle memory.' }
        ]
      };
    }

    getStationTaskSpec(stationId, room) {
      const map = {
        lecture:    { xp: 50,  task: `Read or listen to every slide in ${room.title} and pass each Slide Knowledge Check.` },
        notes:      { xp: 60,  task: `Click "Start Blind Trap Drill" and recall every Exam Trap command cleanly.` },
        minigame:   { xp: 100, task: `Clear all rapid-fire Syntax Blitz prompts with at least 1 life remaining.` },
        notepad:    { xp: 40,  task: `Build your ${room.title} cheat sheet (or insert the template), test yourself with Blur Mode, and click "Log Study Notes".` },
        breakfix:   { xp: 120, task: `Inspect the red production server logs, identify the root cause, and execute the exact RHEL 10 repair command.` },
        flashcards: { xp: 75,  task: `Flip every card and rate your recall until 100% of the deck is marked Mastered.` },
        visualizer: { xp: 80,  task: `Inspect or animate the RHEL 10 pipeline, then complete the Shuffled Pipeline Order Challenge.` },
        manpage:    { xp: 75,  task: `Review the flag breakdowns above and pass all rounds of the Flag Match Challenge.` }
      };
      return map[stationId] || { xp: 50, task: 'Complete the interactive activity below to master this terminal.' };
    }

    getRoomCompletedCount(room) {
      const stationIds = ['lecture', 'notes', 'minigame', 'notepad', 'breakfix', 'flashcards', 'visualizer', 'manpage'];
      let count = stationIds.filter((id) => this.isStationDone(room, id)).length;
      const roomQuests = room.questIds || [];
      if (roomQuests.some((qid) => this.app.state.completedQuests?.includes(qid))) count += 1; // practice
      if (roomQuests.some((qid) => Boolean(this.app.state.timeTrials?.[qid]))) count += 1;     // timetrial
      if (roomQuests.length > 0 && roomQuests.every((qid) => this.app.state.completedQuests?.includes(qid))) count += 1; // boss
      return count;
    }

    awardStationActivity(room, stationId, xp, label) {
      if (!this.app.state.completedStations) this.app.state.completedStations = {};
      const key = `${room.id}:${stationId}`;
      const firstTime = !this.app.state.completedStations[key];
      this.app.state.completedStations[key] = true;
      if (firstTime) {
        this.app.state.xp += xp;
        this.app.saveState();
        this.app.scene?.playQuestCompleteChime();
        this.app.showToast(`${label} Task Completed! (+${xp} XP)`);
      } else {
        this.app.scene?.playSelectChime();
        this.app.showToast(`${label} Task Completed again! (XP already claimed)`);
      }
      const taskBox = document.getElementById('st-task-banner');
      const statusBadge = document.getElementById('st-task-status');
      const roomProg = document.getElementById('st-room-prog');
      if (taskBox) taskBox.classList.add('done');
      if (statusBadge) statusBadge.textContent = `TASK COMPLETE (+${xp} XP)`;
      if (roomProg) roomProg.textContent = `Room Terminals Cleared: ${this.getRoomCompletedCount(room)} / 11`;
      return firstTime;
    }

    isStationDone(room, stationId) {
      return Boolean(this.app.state.completedStations?.[`${room.id}:${stationId}`]);
    }

    openStation(stationId, room, wing) {
      if (!room || !wing) return;

      // Practice, Time Trial & Room Boss open the focused xterm.js Terminal Workbench
      if (stationId === 'practice' || stationId === 'timetrial' || stationId === 'boss') {
        const mode = stationId === 'timetrial' ? 'timetrial' : 'practice';
        const firstId = room.questIds[0];
        if (!firstId) return;
        if (!this.app.isQuestUnlocked(firstId)) {
          this.app.openUpgradeModal(room.title);
          return;
        }
        const wb = document.getElementById('quest-workbench');
        if (wb) {
          wb.classList.add('single-terminal');
          wb.classList.add('open');
        }
        this.app.renderRoomQuestTabs(room, mode);
        this.app.selectQuest(firstId, false, mode);
        if (stationId === 'boss') {
          this.app.showToast(`ROOM BOSS: Clear all ${room.questIds.length} labs in ${room.title} for +300 Bonus XP!`);
        }
        return;
      }

      const wingContent = (window.ROOM_STATION_CONTENT?.byWing || {})[wing.id] || window.ROOM_STATION_CONTENT.byWing.beginner;
      const roomOverride = (window.ROOM_STATION_CONTENT?.byRoom || {})[room.id] || {};
      const content = Object.assign({}, wingContent, roomOverride);
      const metaList = [...(window.ROOM_STATION_META?.floor1 || []), ...(window.ROOM_STATION_META?.floor2 || [])];
      const meta = metaList.find((m) => m.id === stationId) || { title: stationId, badge: 'STATION' };
      const done = this.isStationDone(room, stationId);
      const taskSpec = this.getStationTaskSpec(stationId, room);
      const roomCount = this.getRoomCompletedCount(room);

      this.badgeEl.textContent = `${meta.order || meta.badge} · ${room.title.toUpperCase()}`;
      this.titleEl.textContent = meta.title;
      this.bodyEl.innerHTML = '';

      // Prominent BOLD TERMINAL TASK Banner so the learner immediately sees the exact task in this terminal
      const taskBanner = document.createElement('div');
      taskBanner.id = 'st-task-banner';
      taskBanner.className = `st-task-banner ${done ? 'done' : ''}`;
      taskBanner.innerHTML = `
        <div class="st-task-head">
          <span class="st-task-pill">YOUR TERMINAL TASK</span>
          <span id="st-room-prog" class="st-room-prog">Room Terminals Cleared: ${roomCount} / 11</span>
          <span id="st-task-status" class="st-task-status">${done ? `TASK COMPLETE (+${taskSpec.xp} XP)` : `IN PROGRESS · +${taskSpec.xp} XP`}</span>
        </div>
        <div class="st-task-text">${taskSpec.task}</div>
      `;

      // Detailed "How to Use This Terminal & Why It Matters" Instructional Guide
      const guideWrap = document.createElement('div');
      guideWrap.className = 'st-guide-box';
      guideWrap.innerHTML = `
        <div class="st-guide-top">
          <div><strong>WHAT THIS TERMINAL DOES:</strong> ${meta.whatItDoes || meta.sub}</div>
          <div><strong>WHY IT MATTERS:</strong> ${meta.whyItMatters || ''}</div>
        </div>
        ${meta.howToUseSteps?.length ? `
          <ol class="st-guide-steps">
            ${meta.howToUseSteps.map((st) => `<li>${st}</li>`).join('')}
          </ol>
        ` : ''}
      `;

      const contentHost = document.createElement('div');
      contentHost.className = 'st-content-host';

      // WORKING LIVE XTERM.JS TERMINAL EMBEDDED IN EVERY SINGLE STATION + PRACTICAL SKILL PROOF!
      const skillProof = this.getStationSkillProof(stationId, room, wing);
      const proofPassed = new Set();
      const termWrap = document.createElement('div');
      termWrap.className = 'st-live-term-wrap';
      termWrap.innerHTML = `
        <div class="term-bar">
          <span class="term-dot red"></span>
          <span class="term-dot amber"></span>
          <span class="term-dot green"></span>
          <span class="term-title">Hands-On Skill Lab — ${meta.title} (${room.title})</span>
          <span class="term-kbd-hint"><kbd>Tab</kbd> Autocomplete · <kbd>man</kbd> · <kbd>vim</kbd> · <kbd>nmtui</kbd></span>
          <span id="st-proof-badge" class="term-live-badge">SKILL CHECK 0/${skillProof.checks.length}</span>
        </div>
        <div class="st-skill-strip">
          <div class="st-skill-why"><strong>REAL-WORLD SKILL:</strong> ${skillProof.skill}</div>
          <div id="st-proof-list" class="st-proof-list">
            ${skillProof.checks.map((ck, i) => `
              <div class="st-proof-item" data-idx="${i}">
                <span class="st-proof-dot">${i + 1}</span>
                <span>${ck.label}</span>
              </div>
            `).join('')}
          </div>
          <div id="st-skill-insight" class="st-skill-insight hidden"></div>
        </div>
        <div id="station-flag-decoder" class="flag-decoder-ribbon"></div>
        <div id="station-xterm-host" class="xterm-stage st-xterm-stage" aria-label="Station Working RHEL 10 Terminal"></div>
      `;

      const nextFoot = document.createElement('div');
      nextFoot.className = 'st-next-foot';
      if (meta.nextStation) {
        nextFoot.innerHTML = `<strong>NEXT STEP:</strong> ${meta.nextStation}`;
      }

      this.bodyEl.appendChild(taskBanner);
      this.bodyEl.appendChild(guideWrap);
      this.bodyEl.appendChild(contentHost);
      this.bodyEl.appendChild(termWrap);
      if (meta.nextStation) this.bodyEl.appendChild(nextFoot);

      const origBody = this.bodyEl;
      this.bodyEl = contentHost;

      if (stationId === 'lecture') this.renderLecture(content.lecture, content.minigame, room);
      else if (stationId === 'notes') this.renderNotes(content.notes, room);
      else if (stationId === 'minigame') this.renderMiniGame(content.minigame, room);
      else if (stationId === 'notepad') this.renderNotepad(content.notes, room);
      else if (stationId === 'breakfix') this.renderBreakFix(content.breakfix, room);
      else if (stationId === 'flashcards') this.renderFlashcards(content.flashcards, room);
      else if (stationId === 'visualizer') this.renderVisualizer(content.visualizer, room);
      else if (stationId === 'manpage') this.renderManPage(content.manpage, room);

      this.bodyEl = origBody;
      this.modal?.classList.remove('hidden');

      // Mount working xterm.js shell inside this station
      if (window.Rhel10XtermShell) {
        const hostEl = document.getElementById('station-xterm-host');
        const decEl = document.getElementById('station-flag-decoder');
        this.stationTerm = new window.Rhel10XtermShell(hostEl, {
          decoderEl: decEl,
          isExam: false,
          onExecute: (cmd, shell) => {
            // Check Practical Skill Proof objectives & teach WHY each command matters!
            skillProof.checks.forEach((ck, idx) => {
              if (!proofPassed.has(idx) && ck.pattern.test(cmd)) {
                proofPassed.add(idx);
                const row = document.querySelector(`#st-proof-list .st-proof-item[data-idx="${idx}"]`);
                if (row) {
                  row.classList.add('pass');
                  const dot = row.querySelector('.st-proof-dot');
                  if (dot) dot.textContent = 'OK';
                }
                const insight = document.getElementById('st-skill-insight');
                if (insight) {
                  insight.innerHTML = `<strong>WHY THIS MATTERS ON THE JOB &amp; EX200:</strong> ${ck.explain}`;
                  insight.classList.remove('hidden');
                }
                const badge = document.getElementById('st-proof-badge');
                if (badge) {
                  badge.textContent = proofPassed.size === skillProof.checks.length
                    ? 'SKILL VERIFIED (+35 XP)'
                    : `SKILL CHECK ${proofPassed.size}/${skillProof.checks.length}`;
                }
                this.app.scene?.playSelectChime();
                if (proofPassed.size === skillProof.checks.length) {
                  this.awardStationActivity(room, `${stationId}_skill`, 35, `${meta.title} Hands-On Skill`);
                }
              }
            });

            if (cmd === 'help') {
              shell.writeln('Try any RHEL 10 command: man vim, man cd, man nmcli, nmtui, vim <file>, ls -la, semanage, setfacl, firewall-cmd, systemctl, dnf5, podman, flatpak', 'gold');
              return;
            }
            if (cmd === 'verify' || cmd === 'reboot-check') {
              this.app.runRebootPersistenceAudit(shell, false);
              return;
            }
            if (/^vi[m]?\s+\S+/.test(cmd)) {
              const target = cmd.split(/\s+/)[1];
              this.app.openVimModal(target, false);
              return;
            }
            if (/^nmtui(-edit|-hostname|-connect)?(\s|$)/.test(cmd)) {
              this.app.openNmtuiModal(false);
              return;
            }
            // In Break/Fix station, running the exact repair command in the working terminal resolves the incident!
            if (stationId === 'breakfix' && content.breakfix?.pattern?.test(cmd)) {
              this.awardStationActivity(room, 'breakfix', 120, 'Break/Fix Incident');
              this.app.scene?.celebrateChamberMastery();
              shell.writeln('[INCIDENT RESOLVED! +120 XP] Service verified healthy.', 'ok');
              const bfRes = document.getElementById('st-bf-result');
              if (bfRes) bfRes.innerHTML = `<strong style="color:#34d399;">INCIDENT RESOLVED! (+120 XP)</strong> Service verified healthy.`;
              return;
            }
            const fsOut = shell.os?.executeBuiltin(cmd);
            if (fsOut !== null && fsOut !== undefined) {
              if (fsOut) shell.writeln(fsOut, 'info');
              return;
            }
            const simOut = this.app.simulateRhel10Output(cmd);
            if (simOut) shell.writeln(simOut, 'ok');
          }
        });

        const banner = [
          { text: `Connected to RHEL 10.0 (Coughlan) — Live Practice Terminal for "${meta.title}"`, kind: 'gold' },
          { text: `TIP: Type commands directly (press Tab to autocomplete), run "man <cmd>", or click any command card above to test it here!`, kind: 'dim' }
        ];
        this.stationTerm.resetSession('node1', 'root', banner);
        setTimeout(() => this.stationTerm?.fit(), 90);

        // Make any <code> inside note/manpage cards click-to-insert into this working terminal!
        contentHost.addEventListener('click', (e) => {
          const codeEl = e.target.closest('.st-note-card code');
          if (!codeEl || !this.stationTerm) return;
          const raw = codeEl.textContent.trim().split('  /  ')[0].split(' / ')[0];
          if (raw && !raw.startsWith('VERIFIED:')) {
            this.stationTerm.insertCommand(raw);
          }
        });
      }
    }

    // 1. BAY 1 — INTERACTIVE LECTURE + SLIDE COMPREHENSION CHECK (+50 XP)
    renderLecture(slides, checks, room) {
      let idx = 0;
      const checkedSlides = new Set();
      let slideFeedback = '';

      const draw = () => {
        const s = slides[idx];
        const q = (checks || [])[idx % (checks?.length || 1)];
        const isChecked = checkedSlides.has(idx);

        this.bodyEl.innerHTML = `
          <div class="st-lecture">
            <div class="st-activity-bar">
              <span class="st-act-tag">INTERACTIVE LECTURE ACTIVITY</span>
              <span>Slides Mastered: <strong>${checkedSlides.size} / ${slides.length}</strong></span>
              <span class="st-xp-pill">+50 XP on Full Completion</span>
            </div>
            <div class="st-slide-meta">Slide ${idx + 1} of ${slides.length} · ${room.title}</div>
            <h3>${s.heading}</h3>
            <p class="st-lecture-text">${s.text}</p>
            <div class="st-row">
              <button id="lec-speak" class="btn btn-emerald">Play Audio Lecture</button>
              <button id="lec-stop" class="btn btn-ghost">Stop Audio</button>
              <div style="margin-left:auto;display:flex;gap:8px;">
                <button id="lec-prev" class="btn btn-ghost" ${idx === 0 ? 'disabled' : ''}>Prev Slide</button>
                <button id="lec-next" class="btn btn-crimson" ${idx === slides.length - 1 ? 'disabled' : ''}>Next Slide</button>
              </div>
            </div>
            ${q ? `
              <div class="st-check-card ${isChecked ? 'done' : ''}">
                <div class="st-check-head">
                  <strong>SLIDE ${idx + 1} KNOWLEDGE CHECK:</strong> ${isChecked ? '<span class="st-pass-tag">VERIFIED</span>' : 'Answer to lock in this concept'}
                </div>
                <div class="st-check-q">${q.prompt}</div>
                <div class="st-check-opts">
                  ${q.options.map((opt, i) => `
                    <button class="st-mini-opt ${isChecked && i === q.answer ? 'correct' : ''}" data-i="${i}" ${isChecked ? 'disabled' : ''}>
                      <code>${opt}</code>
                    </button>
                  `).join('')}
                </div>
                ${slideFeedback ? `<div class="st-feedback" style="margin-top:8px;">${slideFeedback}</div>` : ''}
              </div>
            ` : ''}
          </div>
        `;

        document.getElementById('lec-speak')?.addEventListener('click', () => {
          if (!window.speechSynthesis) return;
          window.speechSynthesis.cancel();
          const utter = new SpeechSynthesisUtterance(`${s.heading}. ${s.text}`);
          utter.rate = 1.02;
          window.speechSynthesis.speak(utter);
        });
        document.getElementById('lec-stop')?.addEventListener('click', () => window.speechSynthesis?.cancel());
        document.getElementById('lec-prev')?.addEventListener('click', () => { window.speechSynthesis?.cancel(); slideFeedback = ''; idx--; draw(); });
        document.getElementById('lec-next')?.addEventListener('click', () => { window.speechSynthesis?.cancel(); slideFeedback = ''; idx++; draw(); });

        this.bodyEl.querySelectorAll('.st-mini-opt').forEach((btn) => {
          btn.addEventListener('click', () => {
            const pick = Number(btn.dataset.i);
            if (pick === q.answer) {
              checkedSlides.add(idx);
              this.app.scene?.playSelectChime();
              slideFeedback = 'Correct! Concept verified.';
              if (checkedSlides.size === slides.length) {
                this.awardStationActivity(room, 'lecture', 50, 'Interactive Lecture');
                slideFeedback = 'All Lecture Slides Mastered! (+50 XP) — Ready for Bay 2 (Study Notes).';
              }
            } else {
              slideFeedback = 'Not quite — re-read the slide above and try again.';
            }
            draw();
          });
        });
      };
      draw();
    }

    // 2. BAY 2 — STUDY NOTES & EXAM TRAP BLIND DRILL (+60 XP)
    renderNotes(notes, room) {
      let drillMode = false;
      const mastered = new Set();

      const draw = () => {
        this.bodyEl.innerHTML = `
          <div class="st-activity-bar">
            <span class="st-act-tag">EXAM TRAP RECALL DRILL</span>
            <span>Traps Mastered: <strong>${mastered.size} / ${notes.length}</strong></span>
            <button id="notes-toggle-drill" class="btn ${drillMode ? 'btn-crimson' : 'btn-emerald'}" style="margin-left:auto;">
              ${drillMode ? 'Exit Blind Drill (Show All)' : 'Start Blind Trap Drill (+60 XP)'}
            </button>
          </div>
          <div class="st-notes-grid">
            ${notes.map((n, i) => {
              const isDone = mastered.has(i);
              if (!drillMode) {
                return `
                  <div class="st-note-card ${isDone ? 'done' : ''}">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                      <code>${n.term}</code>
                      <button class="btn-mini note-copy-btn" data-idx="${i}">Copy to Practice</button>
                    </div>
                    <p>${n.detail}</p>
                  </div>
                `;
              }
              return `
                <div class="st-note-card drill ${isDone ? 'done' : ''}">
                  <p style="margin-bottom:8px;color:#f8fafc;"><strong>TRAP #${i + 1}:</strong> ${n.detail}</p>
                  ${isDone
                    ? `<code style="color:#34d399;">VERIFIED: ${n.term}</code>`
                    : `<div class="st-inline-drill">
                         <input type="text" class="st-drill-input" data-idx="${i}" placeholder="Type the command or key flag..." />
                         <button class="btn-mini btn-accent st-drill-check" data-idx="${i}">Check</button>
                         <button class="btn-mini st-drill-peek" data-idx="${i}">Peek</button>
                       </div>
                       <div class="st-drill-msg" id="note-msg-${i}"></div>`
                  }
                </div>
              `;
            }).join('')}
          </div>
        `;

        document.getElementById('notes-toggle-drill')?.addEventListener('click', () => {
          drillMode = !drillMode;
          draw();
        });

        this.bodyEl.querySelectorAll('.note-copy-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            const cmd = notes[Number(btn.dataset.idx)].term.split(' / ')[0];
            if (navigator.clipboard) navigator.clipboard.writeText(cmd).catch(() => {});
            this.app.showToast(`Copied "${cmd}" — paste or type it in Bay 3 Practice Terminal!`);
          });
        });

        const verifyNote = (i) => {
          const input = this.bodyEl.querySelector(`.st-drill-input[data-idx="${i}"]`);
          const msgEl = document.getElementById(`note-msg-${i}`);
          const val = (input?.value || '').trim().toLowerCase();
          const target = notes[i].term.toLowerCase();
          const keyToken = target.split(/\s+/)[0];
          if (val && (target.includes(val) && val.length >= Math.min(4, keyToken.length) || val.includes(keyToken))) {
            mastered.add(i);
            this.app.scene?.playSelectChime();
            if (mastered.size === notes.length) {
              this.awardStationActivity(room, 'notes', 60, 'Exam Trap Drill');
            }
            draw();
          } else if (msgEl) {
            msgEl.textContent = `Try including the core command ("${keyToken}...") or click Peek.`;
            msgEl.style.color = '#fbbf24';
          }
        };

        this.bodyEl.querySelectorAll('.st-drill-check').forEach((btn) => {
          btn.addEventListener('click', () => verifyNote(Number(btn.dataset.idx)));
        });
        this.bodyEl.querySelectorAll('.st-drill-input').forEach((inp) => {
          inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') verifyNote(Number(inp.dataset.idx)); });
        });
        this.bodyEl.querySelectorAll('.st-drill-peek').forEach((btn) => {
          btn.addEventListener('click', () => {
            const i = Number(btn.dataset.idx);
            const msgEl = document.getElementById(`note-msg-${i}`);
            if (msgEl) {
              msgEl.innerHTML = `Answer: <code>${notes[i].term}</code> — now type it to lock it in!`;
              msgEl.style.color = '#7dd3fc';
            }
          });
        });
      };
      draw();
    }

    // 5. BAY 5 — SYNTAX BLITZ ARCADE GAME (+100 XP)
    renderMiniGame(questions, room) {
      let idx = 0; let score = 0; let lives = 3; let combo = 0;
      const draw = (feedback = '') => {
        if (idx >= questions.length || lives <= 0) {
          const won = lives > 0;
          if (won) {
            this.awardStationActivity(room, 'minigame', 100, 'Syntax Blitz');
          }
          this.bodyEl.innerHTML = `
            <div class="st-arcade-end">
              <h3>${won ? 'SYNTAX BLITZ CLEARED! (+100 XP)' : 'OUT OF LIVES — TRY AGAIN'}</h3>
              <p>Final Score: <strong>${score}</strong> · Max Combo: <strong>${combo}x</strong></p>
              <button id="mg-retry" class="btn btn-emerald">Play Again</button>
            </div>
          `;
          document.getElementById('mg-retry')?.addEventListener('click', () => this.renderMiniGame(questions, room));
          return;
        }
        const q = questions[idx];
        this.bodyEl.innerHTML = `
          <div class="st-arcade">
            <div class="st-arcade-hud">
              <span>Q ${idx + 1}/${questions.length}</span>
              <span>SCORE: <strong>${score}</strong></span>
              <span>COMBO: <strong>${combo}x</strong></span>
              <span>LIVES: <strong>${'♥ '.repeat(lives)}</strong></span>
            </div>
            <h3 class="st-arcade-q">${q.prompt}</h3>
            <div class="st-arcade-opts">
              ${q.options.map((opt, i) => `<button class="st-opt-btn" data-i="${i}"><code>${opt}</code></button>`).join('')}
            </div>
            ${feedback ? `<div class="st-feedback">${feedback}</div>` : ''}
          </div>
        `;
        this.bodyEl.querySelectorAll('.st-opt-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            const pick = Number(btn.dataset.i);
            if (pick === q.answer) {
              combo++;
              score += 100 * combo;
              idx++;
              this.app.scene?.playSelectChime();
              draw('CORRECT! Combo multiplier increased.');
            } else {
              lives--;
              combo = 0;
              draw(`Incorrect — try again! (${lives} lives remaining)`);
            }
          });
        });
      };
      draw();
    }

    // 6. BAY 6 — PERSONAL NOTEPAD + ACTIVE-RECALL SELF-QUIZ (+40 XP)
    renderNotepad(notes, room) {
      const key = `rhel10_notes_${room.id}`;
      const saved = localStorage.getItem(key) || `# ${room.title} — My RHCSA 10 Study Notes\n\n## Key Commands\n- \n\n## Exam Traps (Post-Reboot Checklist)\n- \n`;
      let quizHidden = false;

      const draw = () => {
        const currentText = localStorage.getItem(key) || saved;
        this.bodyEl.innerHTML = `
          <div class="st-notepad">
            <div class="st-activity-bar">
              <span class="st-act-tag">STUDY SHEET BUILDER</span>
              <button id="np-insert-tpl" class="btn-mini btn-accent">+ Insert Room Cheat Template</button>
              <button id="np-self-quiz" class="btn-mini">${quizHidden ? 'Edit Notes' : 'Blur Commands (Self-Test)'}</button>
              <button id="np-claim-xp" class="btn-mini" style="margin-left:auto;border-color:#10b981;color:#34d399;">Log Study Notes (+40 XP)</button>
            </div>
            ${quizHidden
              ? `<div class="st-np-quiz-view">${currentText.replace(/`([^`]+)`/g, '<span class="np-blur" title="Click to reveal">$1</span>').replace(/\n/g, '<br>')}</div>`
              : `<textarea id="st-notepad-area" spellcheck="false">${currentText}</textarea>`
            }
            <div class="st-row">
              <span id="st-note-status" class="st-muted">Auto-saved locally · Wrap commands in \`backticks\` to blur them in Self-Test mode</span>
              <button id="st-export-md" class="btn btn-emerald" style="margin-left:auto;">Export .md Study Notes</button>
            </div>
          </div>
        `;

        const area = document.getElementById('st-notepad-area');
        area?.addEventListener('input', () => {
          localStorage.setItem(key, area.value);
          document.getElementById('st-note-status').textContent = 'Saved just now';
        });

        this.bodyEl.querySelectorAll('.np-blur').forEach((el) => {
          el.addEventListener('click', () => el.classList.toggle('revealed'));
        });

        document.getElementById('np-insert-tpl')?.addEventListener('click', () => {
          const snippet = `\n## ${room.title} Quick Reference\n` +
            (notes || []).map((n) => `- \`${n.term}\` — ${n.detail}`).join('\n') + '\n';
          const nextVal = (localStorage.getItem(key) || saved) + snippet;
          localStorage.setItem(key, nextVal);
          quizHidden = false;
          draw();
        });

        document.getElementById('np-self-quiz')?.addEventListener('click', () => {
          quizHidden = !quizHidden;
          draw();
        });

        document.getElementById('np-claim-xp')?.addEventListener('click', () => {
          const text = (localStorage.getItem(key) || '').trim();
          if (text.length < 40) {
            this.app.showToast('Write a few lines (or insert the template) before logging your notes!');
            return;
          }
          this.awardStationActivity(room, 'notepad', 40, 'Personal Study Notes');
        });

        document.getElementById('st-export-md')?.addEventListener('click', () => {
          const text = localStorage.getItem(key) || saved;
          const blob = new Blob([text], { type: 'text/markdown' });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = `${room.id}-notes.md`;
          a.click();
        });
      };
      draw();
    }

    // 7. BAY 7 — BREAK/FIX INCIDENT LAB (+120 XP)
    renderBreakFix(bf, room) {
      this.bodyEl.innerHTML = `
        <div class="st-breakfix">
          <div class="st-activity-bar">
            <span class="st-act-tag" style="background:#f97316;color:#111;">LIVE INCIDENT RESPONSE</span>
            <span>Diagnose root cause from logs &amp; execute repair</span>
            <span class="st-xp-pill">+120 XP</span>
          </div>
          <h3>${bf.title}</h3>
          <p class="st-muted" style="margin-bottom:10px;">${bf.symptom}</p>
          <pre class="st-log-box">${bf.logs}</pre>
          <div class="st-bf-input-row">
            <span class="term-prompt">[root@incident-node ~]#</span>
            <input id="st-bf-input" type="text" placeholder="Type the exact RHEL 10 command to resolve this incident..." />
            <button id="st-bf-run" class="btn btn-emerald">Execute Fix</button>
          </div>
          <div id="st-bf-result" class="st-feedback"></div>
          <button id="st-bf-hint" class="btn-mini" style="margin-top:8px;">Need a Diagnostic Hint?</button>
        </div>
      `;
      const runFix = () => {
        const cmd = (document.getElementById('st-bf-input')?.value || '').trim();
        const res = document.getElementById('st-bf-result');
        if (bf.pattern.test(cmd)) {
          this.awardStationActivity(room, 'breakfix', 120, 'Break/Fix Incident');
          this.app.scene?.celebrateChamberMastery();
          res.innerHTML = `<strong style="color:#34d399;">INCIDENT RESOLVED! (+120 XP)</strong> Service verified healthy.`;
        } else {
          res.innerHTML = `<span style="color:#f87171;">Not resolved yet — inspect the logs above and try again.</span>`;
        }
      };
      document.getElementById('st-bf-run')?.addEventListener('click', runFix);
      document.getElementById('st-bf-input')?.addEventListener('keydown', (e) => { if (e.key === 'Enter') runFix(); });
      document.getElementById('st-bf-hint')?.addEventListener('click', () => {
        document.getElementById('st-bf-result').textContent = `HINT: ${bf.hint}`;
      });
    }

    // 8. UPPER 1 — SPACED-REPETITION ACTIVE-RECALL FLASHCARDS (+75 XP)
    renderFlashcards(cards, room) {
      let queue = cards.map((c, i) => ({ ...c, id: i }));
      const masteredIds = new Set();
      let flipped = false;

      const draw = () => {
        if (queue.length === 0) {
          this.awardStationActivity(room, 'flashcards', 75, 'Flashcard Deck Mastery');
          this.bodyEl.innerHTML = `
            <div class="st-arcade-end">
              <h3>ALL ${cards.length} FLASHCARDS MASTERED! (+75 XP)</h3>
              <p>You recalled every high-yield RHEL 10 concept in this deck cleanly.</p>
              <button id="fc-restart" class="btn btn-emerald">Drill Deck Again</button>
            </div>
          `;
          document.getElementById('fc-restart')?.addEventListener('click', () => this.renderFlashcards(cards, room));
          return;
        }

        const c = queue[0];
        this.bodyEl.innerHTML = `
          <div class="st-fc-wrap">
            <div class="st-activity-bar">
              <span class="st-act-tag">SPACED-REPETITION DECK</span>
              <span>Mastered: <strong>${masteredIds.size} / ${cards.length}</strong> · Remaining: <strong>${queue.length}</strong></span>
              <span class="st-xp-pill">+75 XP on 100%</span>
            </div>
            <div class="st-slide-meta">Think of the answer first, then click card to flip &amp; rate your recall</div>
            <button id="st-fc-card" class="st-fc-card ${flipped ? 'flipped' : ''}">
              <span class="st-fc-side">${flipped ? 'ANSWER — RATE YOUR RECALL BELOW' : 'QUESTION (CLICK TO REVEAL)'}</span>
              <div class="st-fc-text">${flipped ? c.back : c.front}</div>
            </button>
            <div class="st-row">
              ${!flipped
                ? `<button id="fc-flip" class="btn btn-emerald" style="margin:0 auto;">Reveal Answer</button>`
                : `<button id="fc-again" class="btn btn-crimson">Need Review (Re-queue Card)</button>
                   <button id="fc-gotit" class="btn btn-emerald" style="margin-left:auto;">Got It! (Mark Mastered)</button>`
              }
            </div>
          </div>
        `;
        document.getElementById('st-fc-card')?.addEventListener('click', () => { flipped = !flipped; draw(); });
        document.getElementById('fc-flip')?.addEventListener('click', () => { flipped = true; draw(); });
        document.getElementById('fc-again')?.addEventListener('click', () => {
          const missed = queue.shift();
          queue.push(missed);
          flipped = false;
          draw();
        });
        document.getElementById('fc-gotit')?.addEventListener('click', () => {
          const doneCard = queue.shift();
          masteredIds.add(doneCard.id);
          flipped = false;
          this.app.scene?.playSelectChime();
          draw();
        });
      };
      draw();
    }

    // 9. UPPER 2 — INTERACTIVE ARCHITECTURE TRACER + PIPELINE ORDER CHALLENGE (+80 XP)
    renderVisualizer(viz, room) {
      let mode = 'trace'; // 'trace' | 'challenge'
      let activeStep = 0;
      let traceTimer = null;
      let shuffled = [];
      let picked = [];
      let challengeMsg = '';

      const startChallenge = () => {
        if (traceTimer) clearInterval(traceTimer);
        mode = 'challenge';
        picked = [];
        challengeMsg = 'Click the pipeline stages in exact RHEL 10 execution order (Step 1 -> Step ' + viz.nodes.length + '):';
        shuffled = viz.nodes.map((n, i) => ({ ...n, origIdx: i })).sort(() => Math.random() - 0.5);
        draw();
      };

      const draw = () => {
        if (mode === 'trace') {
          const cur = viz.nodes[activeStep] || viz.nodes[0];
          this.bodyEl.innerHTML = `
            <div class="st-viz">
              <div class="st-activity-bar">
                <span class="st-act-tag">INTERACTIVE PIPELINE SIMULATOR</span>
                <button id="viz-animate" class="btn-mini btn-accent">Run Live Flow Animation</button>
                <button id="viz-challenge" class="btn btn-emerald" style="margin-left:auto;">Start Order Challenge (+80 XP)</button>
              </div>
              <h3 style="margin-bottom:12px;">${viz.title}</h3>
              <div class="st-viz-flow">
                ${viz.nodes.map((n, i) => `
                  <button class="st-viz-node ${i === activeStep ? 'active' : ''}" data-i="${i}">
                    <div class="st-viz-label">${n.label}</div>
                    <code>${n.detail}</code>
                  </button>
                  ${i < viz.nodes.length - 1 ? '<div class="st-viz-arrow">-&gt;</div>' : ''}
                `).join('')}
              </div>
              <div class="st-viz-inspector">
                <strong>STAGE ${activeStep + 1} INSPECTOR — ${cur.label}:</strong>
                <span>RHEL 10 executes <code>${cur.detail}</code> at this layer before handing off to the next stage. Click any stage box or run the Order Challenge to earn +80 XP!</span>
              </div>
            </div>
          `;
          this.bodyEl.querySelectorAll('.st-viz-node').forEach((btn) => {
            btn.addEventListener('click', () => {
              if (traceTimer) clearInterval(traceTimer);
              activeStep = Number(btn.dataset.i);
              draw();
            });
          });
          document.getElementById('viz-animate')?.addEventListener('click', () => {
            if (traceTimer) clearInterval(traceTimer);
            activeStep = 0;
            draw();
            traceTimer = setInterval(() => {
              activeStep++;
              if (activeStep >= viz.nodes.length) {
                clearInterval(traceTimer);
                activeStep = viz.nodes.length - 1;
              }
              draw();
            }, 900);
          });
          document.getElementById('viz-challenge')?.addEventListener('click', startChallenge);
        } else {
          this.bodyEl.innerHTML = `
            <div class="st-viz">
              <div class="st-activity-bar">
                <span class="st-act-tag" style="background:#818cf8;color:#050811;">PIPELINE ORDER CHALLENGE</span>
                <span>Progress: <strong>${picked.length} / ${viz.nodes.length}</strong></span>
                <button id="viz-back" class="btn-mini" style="margin-left:auto;">Back to Inspector</button>
              </div>
              <p class="st-feedback" style="margin-bottom:12px;">${challengeMsg}</p>
              <div class="st-viz-pool">
                ${shuffled.map((item) => {
                  const alreadyPicked = picked.includes(item.origIdx);
                  const cleanLabel = item.label.replace(/^\d+\.\s*/, '');
                  return `
                    <button class="st-viz-pick ${alreadyPicked ? 'picked' : ''}" data-orig="${item.origIdx}" ${alreadyPicked ? 'disabled' : ''}>
                      <strong>${cleanLabel}</strong>
                      <code>${item.detail}</code>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>
          `;
          document.getElementById('viz-back')?.addEventListener('click', () => { mode = 'trace'; draw(); });
          this.bodyEl.querySelectorAll('.st-viz-pick').forEach((btn) => {
            btn.addEventListener('click', () => {
              const orig = Number(btn.dataset.orig);
              if (orig === picked.length) {
                picked.push(orig);
                this.app.scene?.playSelectChime();
                if (picked.length === viz.nodes.length) {
                  this.awardStationActivity(room, 'visualizer', 80, 'Architecture Pipeline Challenge');
                  challengeMsg = 'PIPELINE MASTERED! (+80 XP) You ordered every RHEL 10 stage correctly!';
                } else {
                  challengeMsg = `Correct! Now pick Stage ${picked.length + 1} of ${viz.nodes.length}:`;
                }
              } else {
                challengeMsg = `Not Stage ${picked.length + 1} — think about which layer comes next in RHEL 10!`;
              }
              draw();
            });
          });
        }
      };
      draw();
    }

    // 10. UPPER 3 — FLAG & MAN EXPLORER + INTERACTIVE FLAG DECODER CHALLENGE (+75 XP)
    renderManPage(entries, room) {
      let idx = 0;
      let score = 0;
      let feedback = '';

      const draw = () => {
        const doneQuiz = idx >= entries.length;
        const cur = entries[idx];

        this.bodyEl.innerHTML = `
          <div class="st-activity-bar">
            <span class="st-act-tag">INTERACTIVE FLAG DECODER LAB</span>
            <span>Flag Drills Passed: <strong>${score} / ${entries.length}</strong></span>
            <span class="st-xp-pill">+75 XP on 100%</span>
          </div>
          <div class="st-notes-grid" style="margin-bottom:14px;">
            ${entries.map((e) => `
              <div class="st-note-card">
                <code>${e.cmd}</code>
                <p>${e.flags}</p>
              </div>
            `).join('')}
          </div>
          ${doneQuiz
            ? `<div class="st-arcade-end">
                 <h3>FLAG DECODER LAB CLEARED! (+75 XP)</h3>
                 <p>You matched all ${entries.length} RHEL 10 command flag breakdowns.</p>
                 <button id="man-retry" class="btn btn-emerald">Practice Again</button>
               </div>`
            : `<div class="st-check-card">
                 <div class="st-check-head"><strong>FLAG MATCH CHALLENGE (${idx + 1}/${entries.length}):</strong> Which command matches these flags?</div>
                 <div class="st-check-q" style="color:#fde68a;">"${cur.flags}"</div>
                 <div class="st-check-opts">
                   ${entries.map((opt, i) => `<button class="st-mini-opt man-opt" data-i="${i}"><code>${opt.cmd}</code></button>`).join('')}
                 </div>
                 ${feedback ? `<div class="st-feedback" style="margin-top:8px;">${feedback}</div>` : ''}
               </div>`
          }
        `;

        document.getElementById('man-retry')?.addEventListener('click', () => { idx = 0; score = 0; feedback = ''; draw(); });
        this.bodyEl.querySelectorAll('.man-opt').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (Number(btn.dataset.i) === idx) {
              score++;
              idx++;
              this.app.scene?.playSelectChime();
              feedback = 'Exact match!';
              if (idx >= entries.length) {
                this.awardStationActivity(room, 'manpage', 75, 'Flag & man Explorer');
              }
            } else {
              feedback = 'Check the flag reference cards above and match the exact command.';
            }
            draw();
          });
        });
      };
      draw();
    }
  }

  window.RoomStationManager = RoomStationManager;
})();
