/**
 * Enterprise Linux 10 (EX200) Quick-Fire Quiz & Exam-Trap Drill Hub
 * 4 High-Retention Modes:
 *   1. Flag Blitz (Core EX200 Flag Recall)
 *   2. Spot the Exam Trap (Catch Post-Reboot Failures)
 *   3. Octal & Umask Calculator (2770, 0440, umask 0222, SUID 4000)
 *   4. Service & Daemon Match (systemd, SELinux, Autofs, Chrony, Tuned)
 */
(function () {
  'use strict';

  const QUIZ_MODES = {
    flags: {
      title: 'Flag Blitz',
      sub: 'Instant recall of the exact flags that win EX200 speed',
      questions: [
        { q: 'Which flag makes lvresize resize BOTH the Logical Volume AND the filesystem together?', opts: ['-r (--resizefs)', '-f (--force)', '-s (--size)', '-p (--preserve)'], ans: 0, why: 'Without -r, the LV grows/shrinks but the filesystem stays the old size (or corrupts on shrink).' },
        { q: 'Which tar flag compresses an archive with bzip2 (.tar.bz2)?', opts: ['-z', '-j', '-J', '-x'], ans: 1, why: '-z = gzip (.gz), -j = bzip2 (.bz2), -J = xz (.xz).' },
        { q: 'Which vgcreate flag sets a custom Physical Extent (PE) size of 8 MiB?', opts: ['-l 8M', '-L 8M', '-s 8M', '-e 8M'], ans: 2, why: 'vgcreate -s 8M sets extent size; lvcreate -l 50 allocates 50 extents.' },
        { q: 'Which flatpak flag ensures a remote/app is installed ONLY for the current user?', opts: ['--local', '--user', '--private', '--scope=me'], ans: 1, why: 'Always use ssh user@localhost + flatpak --user so root/system never sees it.' },
        { q: 'Which useradd flag assigns a SECONDARY group without changing the primary group?', opts: ['-g', '-G', '-u', '-s'], ans: 1, why: 'Uppercase -G = secondary/supplementary groups. Lowercase -g = primary group.' },
        { q: 'Which bash flag validates script syntax WITHOUT executing any commands?', opts: ['bash -x', 'bash -v', 'bash -n', 'bash -e'], ans: 2, why: 'bash -n catches missing fi, done, or unclosed quotes safely.' }
      ]
    },
    traps: {
      title: 'Spot the Exam Trap',
      sub: 'Catch the #1 mistakes that fail Red Hat post-reboot grading',
      questions: [
        { q: 'You ran: firewall-cmd --add-port=82/tcp. Why does Task 4 FAIL after reboot?', opts: ['Wrong port number', 'Missing --permanent (and --reload)', 'Needs sudo', 'httpd uses UDP'], ans: 1, why: 'Runtime-only firewall rules vanish on reboot. Always use --permanent followed by --reload.' },
        { q: 'You reset root password in rd.break and rebooted, but root login is rejected. What did you forget?', opts: ['chmod 777 /etc/shadow', 'touch /.autorelabel', 'systemctl restart sshd', 'passwd -u root'], ans: 1, why: 'Modifying /etc/shadow in rd.break breaks its SELinux context. touch /.autorelabel fixes it on boot.' },
        { q: 'You ran: su - bammbamm && flatpak remote-add --user ... and hit a D-Bus/XDG error. Best fix?', opts: ['Use ssh bammbamm@localhost instead of su -', 'Disable SELinux', 'Run as root with --system', 'Reboot node2'], ans: 0, why: 'ssh user@localhost creates a full PAM + systemd user session with XDG_RUNTIME_DIR set.' },
        { q: 'You created /etc/systemd/system/logger.service and logger.timer, then ran systemctl start logger.service. What is wrong?', opts: ['Timer files go in /var/tmp', 'Must run daemon-reload and enable --now logger.timer', 'Cron must be disabled first', 'Timers need root password'], ans: 1, why: 'Always run systemctl daemon-reload, then enable --now the .timer unit (not just .service).' },
        { q: 'You edited /etc/sudoers.d/elite directly. Which command MUST you run before moving on?', opts: ['visudo -cf /etc/sudoers.d/elite', 'chmod 777 /etc/sudoers.d/elite', 'systemctl restart sudo', 'cat /etc/passwd'], ans: 0, why: 'visudo -cf verifies syntax so a typo never locks out sudo.' }
      ]
    },
    perms: {
      title: 'Octal & Umask Drill',
      sub: 'Master SGID, SUID, sudoers modes, and umask math in seconds',
      questions: [
        { q: 'What octal mode gives owner/group rwx, others no access, AND SGID group inheritance?', opts: ['0770', '1770', '2770', '4770'], ans: 2, why: '2 = SGID (new files inherit directory group), 770 = rwxrwx---.' },
        { q: 'Default new files start at 0666. What umask makes new files r--r--r-- (0444)?', opts: ['umask 0022', 'umask 0222', 'umask 0444', 'umask 0111'], ans: 1, why: '0666 - 0444 = 0222 (strips write bits from user, group, and other).' },
        { q: 'What mode should /etc/sudoers.d/<file> drop-ins have?', opts: ['0440', '0666', '0777', '0755'], ans: 0, why: 'Sudoers files require 0440 (read-only for root and root group).' },
        { q: 'Which find permission predicate locates files with the SUID bit set?', opts: ['-perm -1000', '-perm -2000', '-perm -4000', '-perm 0777'], ans: 2, why: '4000 = SUID, 2000 = SGID, 1000 = Sticky Bit.' },
        { q: 'Which ACL command revokes ALL permissions from user harry on /var/tmp/fstab?', opts: ['setfacl -m u:harry:--- /var/tmp/fstab', 'chmod -rwx harry /var/tmp/fstab', 'setfacl -x harry /var/tmp/fstab', 'chown -harry /var/tmp/fstab'], ans: 0, why: 'setfacl -m u:harry:--- explicitly blocks harry while leaving other users readable.' }
      ]
    },
    services: {
      title: 'Service & Config Match',
      sub: 'Connect every EX200 task to its exact RHEL 10 daemon & config file',
      questions: [
        { q: 'Which config file sets the default PASS_MAX_DAYS for newly created users?', opts: ['/etc/passwd', '/etc/login.defs', '/etc/shadow', '/etc/profile'], ans: 1, why: '/etc/login.defs controls defaults for useradd (PASS_MAX_DAYS, PASS_MIN_DAYS).' },
        { q: 'Which command verifies that chronyd is actively syncing with classroom.example.com?', opts: ['chronyc sources -v', 'ntpstat --all', 'date -u', 'timedatectl --sync'], ans: 0, why: 'chronyc sources -v shows active NTP servers and sync state (^*).' },
        { q: 'Which file maps mount parent directories (like /ourhome) for autofs?', opts: ['/etc/fstab', '/etc/auto.master', '/etc/exports', '/etc/mtab'], ans: 1, why: '/etc/auto.master (or /etc/auto.master.d/*.autofs) defines autofs mount points and map files.' },
        { q: 'How do you identify AND apply the recommended tuned profile on a VM?', opts: ['tuned-adm recommend -> tuned-adm profile <name>', 'sysctl --recommend', 'systemctl tuned-auto', 'dnf install tuned-best'], ans: 0, why: 'Run tuned-adm recommend, pass that exact output to tuned-adm profile, verify with tuned-adm active.' },
        { q: 'Which command tests ALL /etc/fstab entries immediately before rebooting?', opts: ['mount -a', 'fsck -y', 'blkid -a', 'df -Th'], ans: 0, why: 'mount -a mounts everything in /etc/fstab and immediately flags syntax errors.' }
      ]
    }
  };

  class RhcsaQuizHub {
    constructor() {
      this.modeKey = 'flags';
      this.qIdx = 0;
      this.score = 0;
      this.streak = 0;
      this.answered = false;
      this._ensureDOM();
      window.addEventListener('DOMContentLoaded', () => {
        document.getElementById('btn-quiz-hub')?.addEventListener('click', () => {
          document.getElementById('studio-menu-modal')?.classList.add('hidden');
          this.open('flags');
        });
      });
    }

    _ensureDOM() {
      if (document.getElementById('quiz-hub-modal')) return;
      const wrap = document.createElement('div');
      wrap.id = 'quiz-hub-modal';
      wrap.style.cssText = 'display:none;position:fixed;inset:0;z-index:97;background:rgba(4,7,15,0.90);backdrop-filter:blur(12px);align-items:center;justify-content:center;padding:16px;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;color:#f8fafc;';
      wrap.innerHTML = `
        <div style="width:100%;max-width:740px;background:#0b1120;border:1px solid rgba(212,175,55,0.45);border-radius:14px;overflow:hidden;box-shadow:0 16px 52px rgba(0,0,0,0.85);">
          <div style="padding:13px 18px;background:#070b15;border-bottom:1px solid rgba(255,255,255,0.08);display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
            <div>
              <div style="font:700 10px monospace;color:#f5dc84;letter-spacing:1.4px;">EX200 QUICK-FIRE QUIZ &amp; DRILL HUB</div>
              <div id="qh-title" style="font-size:17px;font-weight:700;color:#fff;margin-top:2px;">Flag Blitz</div>
            </div>
            <div style="display:flex;gap:8px;align-items:center;">
              <button id="qh-voice" data-voice-toggle style="padding:5px 10px;border-radius:6px;background:#1e293b;border:1px solid #334155;color:#cbd5e1;font:700 11px monospace;cursor:pointer;">Voice: OFF</button>
              <span id="qh-stats" style="font:700 12px monospace;color:#6ee7b7;">Score: 0 | Streak: 0x</span>
              <button id="qh-close" style="padding:6px 13px;border-radius:7px;background:rgba(239,68,68,0.26);border:1.5px solid #ef4444;color:#fecaca;font:700 11.5px monospace;cursor:pointer;">EXIT [ESC]</button>
            </div>
          </div>
          <div style="padding:10px 18px;background:#0d1425;border-bottom:1px solid rgba(255,255,255,0.06);display:flex;gap:6px;flex-wrap:wrap;">
            <button data-qmode="flags" class="qh-tab" style="padding:5px 10px;border-radius:6px;font:700 11px monospace;cursor:pointer;">1. Flag Blitz</button>
            <button data-qmode="traps" class="qh-tab" style="padding:5px 10px;border-radius:6px;font:700 11px monospace;cursor:pointer;">2. Exam Traps</button>
            <button data-qmode="perms" class="qh-tab" style="padding:5px 10px;border-radius:6px;font:700 11px monospace;cursor:pointer;">3. Octal &amp; Umask</button>
            <button data-qmode="services" class="qh-tab" style="padding:5px 10px;border-radius:6px;font:700 11px monospace;cursor:pointer;">4. Services &amp; Files</button>
          </div>
          <div style="padding:20px 22px;">
            <div id="qh-progress" style="font:700 11px monospace;color:#94a3b8;margin-bottom:6px;"></div>
            <div id="qh-question" style="font-size:16px;font-weight:700;line-height:1.5;color:#fff;margin-bottom:14px;"></div>
            <div id="qh-options" style="display:grid;gap:9px;"></div>
            <div id="qh-explain" style="display:none;margin-top:14px;padding:11px 13px;border-radius:8px;font-size:13px;line-height:1.5;"></div>
            <div style="margin-top:16px;display:flex;justify-content:space-between;align-items:center;">
              <button id="qh-redo" style="padding:6px 12px;border-radius:6px;background:#1e293b;border:1px solid #475569;color:#e2e8f0;font:700 11.5px monospace;cursor:pointer;">Redo Quiz</button>
              <button id="qh-next" style="display:none;padding:7px 16px;border-radius:7px;background:#10b981;border:none;color:#050811;font:700 12px monospace;cursor:pointer;">Next Question -&gt;</button>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(wrap);

      document.getElementById('qh-close').addEventListener('click', () => this.close());
      document.getElementById('qh-voice').addEventListener('click', () => {
        const on = window.studioVoice?.toggleVoice();
        const cur = QUIZ_MODES[this.modeKey]?.questions[this.qIdx];
        if (on && cur) window.studioVoice?.speakQuestion(cur.q);
      });
      document.getElementById('qh-redo').addEventListener('click', () => this.open(this.modeKey));
      document.getElementById('qh-next').addEventListener('click', () => { this.qIdx++; this._render(); });
      wrap.querySelectorAll('.qh-tab').forEach((b) => {
        b.addEventListener('click', () => this.open(b.dataset.qmode));
      });
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && wrap.style.display === 'flex') this.close();
      });
    }

    open(modeKey) {
      this.modeKey = QUIZ_MODES[modeKey] ? modeKey : 'flags';
      this.qIdx = 0; this.score = 0; this.streak = 0; this.answered = false;
      document.getElementById('quiz-hub-modal').style.display = 'flex';
      document.querySelectorAll('.qh-tab').forEach((b) => {
        const active = b.dataset.qmode === this.modeKey;
        b.style.background = active ? 'rgba(212,175,55,0.24)' : '#1e293b';
        b.style.color = active ? '#f5dc84' : '#cbd5e1';
        b.style.border = active ? '1px solid #d4af37' : '1px solid #334155';
      });
      this._render();
    }

    close() {
      window.studioVoice?.stop();
      document.getElementById('quiz-hub-modal').style.display = 'none';
    }

    _render() {
      const m = QUIZ_MODES[this.modeKey];
      document.getElementById('qh-title').textContent = m.title + ' — ' + m.sub;
      document.getElementById('qh-stats').textContent = `Score: ${this.score} | Streak: ${this.streak}x`;
      const expEl = document.getElementById('qh-explain');
      const nextBtn = document.getElementById('qh-next');
      expEl.style.display = 'none';
      nextBtn.style.display = 'none';
      this.answered = false;

      if (this.qIdx >= m.questions.length) {
        document.getElementById('qh-progress').textContent = 'QUIZ COMPLETE';
        document.getElementById('qh-question').textContent = `Finished ${m.title}! Final Score: ${this.score} pts.`;
        document.getElementById('qh-options').innerHTML = '';
        if (window.rhel10App?.state && this.score > 0) {
          const xp = Math.round(this.score / 2);
          window.rhel10App.state.xp = (window.rhel10App.state.xp || 0) + xp;
          window.rhel10App.saveState();
          expEl.style.display = 'block';
          expEl.style.background = 'rgba(16,185,129,0.14)';
          expEl.style.border = '1px solid #10b981';
          expEl.style.color = '#a7f3d0';
          expEl.textContent = `+${xp} XP added to your Mastery Profile! Pick another quiz tab above or click Redo Quiz.`;
        }
        return;
      }

      const item = m.questions[this.qIdx];
      document.getElementById('qh-progress').textContent = `QUESTION ${this.qIdx + 1} OF ${m.questions.length}`;
      document.getElementById('qh-question').textContent = item.q;
      window.studioVoice?.speakQuestion(item.q);
      const optBox = document.getElementById('qh-options');
      optBox.innerHTML = item.opts.map((opt, idx) =>
        `<button type="button" data-idx="${idx}" style="text-align:left;padding:11px 14px;border-radius:8px;background:#11192c;border:1px solid #334155;color:#f1f5f9;font:600 13.5px monospace;cursor:pointer;">${String.fromCharCode(65 + idx)}.  ${opt}</button>`
      ).join('');

      optBox.querySelectorAll('button').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (this.answered) return;
          this.answered = true;
          const pick = parseInt(btn.dataset.idx, 10);
          const ok = pick === item.ans;
          if (ok) {
            this.streak++;
            this.score += 100 + this.streak * 15;
            window.studioVoice?.playSuccess();
            btn.style.background = 'rgba(16,185,129,0.24)';
            btn.style.borderColor = '#10b981';
            expEl.style.background = 'rgba(16,185,129,0.14)';
            expEl.style.border = '1px solid #10b981';
            expEl.style.color = '#d1fae5';
            expEl.textContent = 'CORRECT! ' + item.why;
          } else {
            this.streak = 0;
            window.studioVoice?.playError();
            btn.style.background = 'rgba(239,68,68,0.24)';
            btn.style.borderColor = '#ef4444';
            const rightBtn = optBox.querySelector(`button[data-idx="${item.ans}"]`);
            if (rightBtn) { rightBtn.style.background = 'rgba(16,185,129,0.22)'; rightBtn.style.borderColor = '#10b981'; }
            expEl.style.background = 'rgba(239,68,68,0.14)';
            expEl.style.border = '1px solid #ef4444';
            expEl.style.color = '#fecaca';
            expEl.textContent = 'NOT QUITE — ' + item.why;
          }
          document.getElementById('qh-stats').textContent = `Score: ${this.score} | Streak: ${this.streak}x`;
          expEl.style.display = 'block';
          nextBtn.style.display = 'inline-block';
          nextBtn.textContent = this.qIdx + 1 < m.questions.length ? 'Next Question ->' : 'Finish Quiz ->';
        });
      });
    }
  }

  window.rhcsaQuizHub = new RhcsaQuizHub();
})();
