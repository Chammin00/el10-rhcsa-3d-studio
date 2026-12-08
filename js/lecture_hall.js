/**
 * Enterprise Linux 10 (EX200) Full Zero-to-Hero Course — Interactive Lecture Hall & Practice
 * Aligned to public Enterprise Linux 10 / RHCSA EX200 certification objectives.
 * Design rule: ZERO wordy paragraphs. Crisp 3-bullet concepts + exact lab spec + live practice.
 */
(function () {
  'use strict';

  const COURSE_MODULES = [
    {
      num: 1,
      id: 'mod-essentials',
      title: 'Linux Essentials, Files & Vim',
      level: 'BEGINNER',
      examTasks: 'Foundation',
      bullets: [
        'Everything starts at / (root). No C: or D: drives.',
        'Core navigation: pwd (where am I), ls -la (list all), cd (move), mkdir -p (create dirs).',
        'Vim survival: press i to type -> Esc -> :wq to save & quit (or :q! to exit without saving).'
      ],
      examSpec: [
        'Check current directory and RHEL 10 version',
        'Create /tmp/labdir and inspect /etc/redhat-release'
      ],
      practice: [
        { goal: 'Print current directory', cmd: 'pwd', why: 'Confirms where you are before running destructive commands.', regex: /^pwd$/ },
        { goal: 'Check RHEL 10 release version', cmd: 'cat /etc/redhat-release', why: 'Confirms OS version on node1/node2.', regex: /^cat\s+\/etc\/redhat-release$/ },
        { goal: 'Create nested directory /tmp/labdir/sub', cmd: 'mkdir -p /tmp/labdir/sub', why: '-p creates parent directories without errors.', regex: /^mkdir\s+-p\s+\/tmp\/labdir\/sub\/?$/ }
      ]
    },
    {
      num: 2,
      id: 'mod-users',
      title: 'Users, Groups, Sudo & Password Policy',
      level: 'CORE EX200',
      examTasks: 'Tasks 5, 13, 14b/c/d',
      bullets: [
        'Always create groups (groupadd) BEFORE assigning users with -G (secondary group).',
        'Non-interactive user: useradd -s /sbin/nologin <user>. Specific UID: useradd -u <uid> <user>.',
        'Always validate sudoers drop-ins with visudo -cf /etc/sudoers.d/<file>.'
      ],
      examSpec: [
        'Group: sysadmin | Users: natasha, harry (-G sysadmin), sarah (/sbin/nologin)',
        'User: barry (UID 2112) | Password: atenorth',
        'Group: elite -> NOPASSWD sudo | PASS_MAX_DAYS: 20 | alex umask: 0222'
      ],
      practice: [
        { goal: 'Create group sysadmin', cmd: 'groupadd sysadmin', why: 'Group must exist before useradd -G.', regex: /^groupadd\s+sysadmin$/ },
        { goal: 'Create natasha in secondary group sysadmin', cmd: 'useradd -G sysadmin natasha', why: '-G = secondary group, -g = primary group.', regex: /^useradd\s+(-G\s+sysadmin\s+natasha|natasha\s+-G\s+sysadmin)$/ },
        { goal: 'Create sarah with no interactive shell', cmd: 'useradd -s /sbin/nologin sarah', why: '-s sets login shell to nologin.', regex: /^useradd\s+(-s\s+\/(usr\/)?sbin\/nologin\s+sarah|sarah\s+-s\s+\/(usr\/)?sbin\/nologin)$/ },
        { goal: 'Create barry with UID 2112', cmd: 'useradd -u 2112 barry', why: '-u forces exact numeric UID.', regex: /^useradd\s+(-u\s+2112\s+barry|barry\s+-u\s+2112)$/ },
        { goal: 'Validate /etc/sudoers.d/elite syntax', cmd: 'visudo -cf /etc/sudoers.d/elite', why: 'Catches sudoers syntax typos immediately.', regex: /^visudo\s+-cf\s+\/etc\/sudoers\.d\/elite$/ }
      ]
    },
    {
      num: 3,
      id: 'mod-perms',
      title: 'Shared Directories (SGID) & File ACLs',
      level: 'CORE EX200',
      examTasks: 'Tasks 6, 15b',
      bullets: [
        'SGID (2770) makes every new file inside a folder inherit the folder group automatically.',
        'chown :sysadmin sets group ownership without changing the owner.',
        'POSIX ACLs (setfacl -m u:user:perms) grant or block specific users beyond standard rwx.'
      ],
      examSpec: [
        'Dir: /common/admin | Group: sysadmin | Mode: 2770 (SGID, no other access)',
        'Copy /etc/fstab -> /var/tmp/fstab | natasha: rw- | harry: --- | other: r--'
      ],
      practice: [
        { goal: 'Assign group sysadmin to /common/admin', cmd: 'chown :sysadmin /common/admin', why: ':group updates group owner only.', regex: /^chown\s+:sysadmin\s+\/common\/admin\/?$/ },
        { goal: 'Set SGID + rwx for owner/group, none for others', cmd: 'chmod 2770 /common/admin', why: '2=SGID, 7=rwx, 7=rwx, 0=---.', regex: /^chmod\s+2770\s+\/common\/admin\/?$/ },
        { goal: 'Give natasha rw ACL on /var/tmp/fstab', cmd: 'setfacl -m u:natasha:rw /var/tmp/fstab', why: '-m modifies ACL entry for user natasha.', regex: /^setfacl\s+-m\s+u:natasha:rw-?\s+\/var\/tmp\/fstab$/ },
        { goal: 'Block harry completely on /var/tmp/fstab', cmd: 'setfacl -m u:harry:--- /var/tmp/fstab', why: '--- denies read, write, and execute.', regex: /^setfacl\s+-m\s+u:harry:(-|---)\s+\/var\/tmp\/fstab$/ }
      ]
    },
    {
      num: 4,
      id: 'mod-software',
      title: 'DNF Repositories & RHEL 10 Flatpak',
      level: 'CORE EX200',
      examTasks: 'Tasks 3, 17, 19',
      bullets: [
        'Never hand-type repos in vim if you mistype—use cat << \'EOF\' > /etc/yum.repos.d/exam.repo.',
        'Verify with dnf repolist immediately, then scp exam.repo to node2 (saves 3 minutes).',
        'RHEL 10 Flatpak: ALWAYS log in with ssh bammbamm@localhost (NOT su -) before flatpak --user.'
      ],
      examSpec: [
        'Repos: BaseOS + AppStream (enabled=1, gpgcheck=0) on node1 & node2',
        'Flatpak remote: extra (--user only for bammbamm) | Install: codium'
      ],
      practice: [
        { goal: 'Clear DNF cache and verify repos', cmd: 'dnf clean all && dnf repolist', why: 'Proves zero typos in baseurl= before moving on.', regex: /^(dnf\s+clean\s+all\s*&&\s*)?dnf\s+repolist$/ },
        { goal: 'Copy working repo file to node2', cmd: 'scp /etc/yum.repos.d/exam.repo root@node2:/etc/yum.repos.d/', why: 'Avoids retyping repo URLs on node2.', regex: /^scp\s+\/etc\/yum\.repos\.d\/\S+\.repo\s+root@node2:\/etc\/yum\.repos\.d\/?$/ },
        { goal: 'SSH into bammbamm for valid D-Bus session', cmd: 'ssh bammbamm@localhost', why: 'Sets XDG_RUNTIME_DIR required by flatpak --user.', regex: /^ssh\s+bammbamm@(localhost|127\.0\.0\.1)$/ },
        { goal: 'Install codium from extra in user scope', cmd: 'flatpak install --user -y extra codium', why: '--user isolates app strictly to bammbamm.', regex: /^flatpak\s+install\s+.*--user.*extra\s+codium$/ }
      ]
    },
    {
      num: 5,
      id: 'mod-net-time',
      title: 'Networking (nmtui) & Chrony NTP',
      level: 'CORE EX200',
      examTasks: 'Tasks 2, 9',
      bullets: [
        'Use nmtui for fast, typo-free static IP/Gateway/DNS/Hostname, then verify with ip -br a.',
        'Chrony on RHEL 10 uses pool by default—comment out ^pool and add server <ntp> iburst.',
        'Verify active sync with chronyc sources -v.'
      ],
      examSpec: [
        'Configure static IP/Gateway/DNS/Hostname (persistent via nmtui or nmcli)',
        'NTP client: server classroom.example.com iburst | chronyd enabled & active'
      ],
      practice: [
        { goal: 'Set persistent hostname', cmd: 'hostnamectl set-hostname primary.net1.example.com', why: 'Updates /etc/hostname cleanly.', regex: /^hostnamectl\s+set-hostname\s+\S+$/ },
        { goal: 'Restart and enable chronyd', cmd: 'systemctl enable --now chronyd', why: 'Ensures NTP sync runs now and after reboot.', regex: /^systemctl\s+(enable\s+--now|restart)\s+chronyd$/ },
        { goal: 'Verify NTP time source', cmd: 'chronyc sources -v', why: 'Confirms chronyd sees classroom.example.com.', regex: /^chronyc\s+sources(\s+-v)?$/ }
      ]
    },
    {
      num: 6,
      id: 'mod-selinux',
      title: 'SELinux & Firewalld (HTTPD Port 82)',
      level: 'HIGH YIELD',
      examTasks: 'Task 4',
      bullets: [
        '3 Gates for any non-standard port: (1) SELinux semanage port, (2) firewall-cmd --permanent + --reload, (3) systemctl enable --now.',
        'Memory key for semanage: -a (Add) -t (Type http_port_t) -p (Protocol tcp) 82.',
        'Always verify locally with curl http://localhost:82/file1.'
      ],
      examSpec: [
        'Service: httpd listening on port 82 | DocRoot: /var/www/html',
        'SELinux: Enforcing (allow tcp/82) | Firewall: 82/tcp permanent | Boot: enabled'
      ],
      practice: [
        { goal: 'Allow port 82/tcp in SELinux for httpd', cmd: 'semanage port -a -t http_port_t -p tcp 82', why: 'Lets Apache bind to non-standard port 82 while Enforcing.', regex: /^semanage\s+port\s+(-a|-m)\s+-t\s+http_port_t\s+-p\s+tcp\s+82$/ },
        { goal: 'Open port 82/tcp permanently in firewalld', cmd: 'firewall-cmd --permanent --add-port=82/tcp', why: '--permanent persists across reboots.', regex: /^firewall-cmd\s+(--permanent\s+--add-port=82\/tcp|--add-port=82\/tcp\s+--permanent)$/ },
        { goal: 'Reload firewalld rules', cmd: 'firewall-cmd --reload', why: 'Applies permanent rules immediately.', regex: /^firewall-cmd\s+--reload$/ },
        { goal: 'Enable and start httpd', cmd: 'systemctl enable --now httpd', why: 'Starts service and enables boot persistence.', regex: /^systemctl\s+enable\s+--now\s+httpd$/ }
      ]
    },
    {
      num: 7,
      id: 'mod-storage',
      title: 'Swap, LVM (8M PE, VFAT) & Online Resize',
      level: 'HIGH YIELD',
      examTasks: 'Tasks 20, 21, 22',
      bullets: [
        'Swap flow: partition -> mkswap -> add UUID to /etc/fstab -> swapon -a.',
        'LVM extent math: -s 8M sets PE size to 8 MiB; -l 50 allocates 50 extents (400 MiB).',
        'Resize rule: ALWAYS pass -r to lvresize so the filesystem resizes WITH the LV!'
      ],
      examSpec: [
        'Swap: 250 MB partition, persistent in /etc/fstab',
        'VG: myvol (PE 8 MiB) | LV: mydatabase (50 PE) | FS: vfat -> /database',
        'Resize: /dev/myvg/home -> 152 MiB (38 extents) without data loss'
      ],
      practice: [
        { goal: 'Format /dev/sdb2 as swap', cmd: 'mkswap /dev/sdb2', why: 'Initializes swap signature on the partition.', regex: /^mkswap\s+\/dev\/(s|v)db\d+$/ },
        { goal: 'Create VG myvol with 8M PE size', cmd: 'vgcreate -s 8M myvol /dev/sdb3', why: '-s sets Physical Extent size.', regex: /^vgcreate\s+-s\s+8M\s+myvol\s+\/dev\/(s|v)db\d+$/ },
        { goal: 'Create LV mydatabase with 50 extents', cmd: 'lvcreate -l 50 -n mydatabase myvol', why: '-l = extent count (50 x 8M = 400M).', regex: /^lvcreate\s+(-l\s+50\s+-n\s+mydatabase|-n\s+mydatabase\s+-l\s+50)\s+myvol$/ },
        { goal: 'Format LV as vfat', cmd: 'mkfs.vfat /dev/myvol/mydatabase', why: 'Creates VFAT filesystem (requires dosfstools).', regex: /^mkfs\.vfat\s+\/dev\/(myvol\/mydatabase|mapper\/myvol-mydatabase)$/ },
        { goal: 'Resize /dev/myvg/home + FS to 152M', cmd: 'lvresize -r -L 152M /dev/myvg/home', why: '-r resizes filesystem + logical volume together.', regex: /^(lvresize|lvextend)\s+.*-r.*(-L\s+152M|-l\s+38)\s+\/dev\/(myvg\/home|mapper\/myvg-home)$|^(lvresize|lvextend)\s+.*(-L\s+152M|-l\s+38).*-r\s+\/dev\/(myvg\/home|mapper\/myvg-home)$/ }
      ]
    },
    {
      num: 8,
      id: 'mod-find-tar',
      title: 'Archives (tar), Find, Grep & SUID Scripts',
      level: 'QUICK WINS',
      examTasks: 'Tasks 8, 10, 11, 14a',
      bullets: [
        'tar compression flags: -z = gzip (.gz), -j = bzip2 (.bz2), -J = xz (.xz).',
        'Copy found files preserving attributes: find / -user simone -type f -exec cp -a {} /root/found/ \\;',
        'SUID bit in find: -perm -4000. Size between 30k and 50k: -size +30k -size -50k.'
      ],
      examSpec: [
        'Archive: /etc -> /home/backup.tar.bz2 (bzip2)',
        'Find: owner simone -> copy to /root/found | Grep: strato in words -> /searchfile',
        'Script: /usr/local/bin/newsearch (SUID files 30k-50k in /usr -> /root/myoutput)'
      ],
      practice: [
        { goal: 'Create bzip2 archive of /etc', cmd: 'tar -cjf /home/backup.tar.bz2 /etc', why: '-c create, -j bzip2, -f output file.', regex: /^tar\s+-[cv]*j[cv]*f\s+\/home\/backup\.tar\.bz2\s+\/etc\/?$/ },
        { goal: 'Find & copy all files owned by simone', cmd: 'find / -user simone -type f -exec cp -a {} /root/found/ \\;', why: 'cp -a preserves ownership/timestamps.', regex: /^find\s+\/\s+.*-user\s+simone.*-exec\s+cp\s+(-a|-p|-rp)\s+\{\}\s+\/root\/found\/?\s+\\;(\s+2>\/dev\/null)?$/ },
        { goal: 'Save lines matching strato to /searchfile', cmd: 'grep strato /usr/share/dict/words > /searchfile', why: '> redirects exact matching lines.', regex: /^grep\s+['"]?strato['"]?\s+\/usr\/share\/dict\/words\s+>\s+\/searchfile$/ }
      ]
    },
    {
      num: 9,
      id: 'mod-automation',
      title: 'Cron, Systemd Timers & Autofs',
      level: 'HIGH YIELD',
      examTasks: 'Tasks 7, 12, 15a',
      bullets: [
        'User cron: crontab -u <user> -e (Order: Min Hour Day Month Weekday Command).',
        'Systemd Timer: create logger.service + logger.timer (OnCalendar=*:0/1), then daemon-reload + enable --now logger.timer.',
        'Autofs: /etc/auto.master points to map file (/etc/auto.ourhome), then systemctl enable --now autofs.'
      ],
      examSpec: [
        'Cron: natasha 14:23 /bin/echo hello | harry */3 /usr/bin/logger "EX200 in progress"',
        'Timer: logger.service + logger.timer (every 1 min, enabled & active)',
        'Autofs: workstation.lab.example.com:/ourhome/remoteuser2 -> /ourhome/remoteuser2'
      ],
      practice: [
        { goal: 'Edit natasha crontab', cmd: 'crontab -u natasha -e', why: '-u edits target user crontab as root.', regex: /^crontab\s+(-u\s+natasha\s+-e|-e\s+-u\s+natasha)$/ },
        { goal: 'Reload systemd after adding timer unit files', cmd: 'systemctl daemon-reload', why: 'Makes systemd aware of new .service/.timer files.', regex: /^systemctl\s+daemon-reload$/ },
        { goal: 'Enable and start logger.timer', cmd: 'systemctl enable --now logger.timer', why: 'Enables the timer schedule persistently.', regex: /^systemctl\s+enable\s+--now\s+logger\.timer$/ },
        { goal: 'Enable and start autofs', cmd: 'systemctl enable --now autofs', why: 'Activates on-demand NFS mounting.', regex: /^systemctl\s+enable\s+--now\s+autofs$/ }
      ]
    },
    {
      num: 10,
      id: 'mod-recovery',
      title: 'Boot Recovery (rd.break) & Tuned Profile',
      level: 'NODE 2 START',
      examTasks: 'Tasks 16, 18',
      bullets: [
        'Speed trick: Start node2 rd.break FIRST so SELinux relabeling runs while you do node1 tasks!',
        'GRUB steps: e -> append rd.break to linux line -> Ctrl+X -> mount -o remount,rw /sysroot -> chroot /sysroot -> passwd -> touch /.autorelabel -> exit -> exit.',
        'Tuned: run tuned-adm recommend, then apply with tuned-adm profile <profile>.'
      ],
      examSpec: [
        'Reset root password on node2 to atenorth (SELinux Enforcing after reboot)',
        'Activate the recommended tuned profile on node2'
      ],
      practice: [
        { goal: 'Remount /sysroot read-write in rd.break', cmd: 'mount -o remount,rw /sysroot', why: 'Default emergency mount is read-only.', regex: /^mount\s+-o\s+remount,rw\s+\/sysroot$/ },
        { goal: 'Chroot into real root filesystem', cmd: 'chroot /sysroot', why: 'Switches environment so passwd updates real /etc/shadow.', regex: /^chroot\s+\/sysroot$/ },
        { goal: 'Trigger SELinux relabel on next boot', cmd: 'touch /.autorelabel', why: 'Without this, SELinux blocks login after password reset!', regex: /^touch\s+\/\.autorelabel$/ },
        { goal: 'Check recommended tuned profile', cmd: 'tuned-adm recommend', why: 'Outputs the exact profile Red Hat grades for.', regex: /^tuned-adm\s+recommend$/ }
      ]
    },
    {
      num: 11,
      id: 'mod-scripting',
      title: 'Bash Scripting Mastery (Conditionals, Loops & SUID)',
      level: 'SCRIPTING MASTERY',
      examTasks: 'Task 14a/e + Automation',
      bullets: [
        'Always start scripts with #!/bin/bash and set -euo pipefail, then make executable with chmod +x.',
        'Quote all variables ("${VAR}") and use [[ ... ]] for safe tests (-f file, -d dir, -z empty).',
        'Exam pattern: save output via > /root/myoutput, pass args via "$1", and loop with for item in ...; do ...; done.'
      ],
      examSpec: [
        'Script: /usr/local/bin/newsearch (executable, #!/bin/bash)',
        'Logic: find /usr -size +30k -size -50k -perm -4000 > /root/myoutput',
        'Conditionals & loops: test file existence, loop users/services, check exit code $?'
      ],
      practice: [
        { goal: 'Make /usr/local/bin/newsearch executable', cmd: 'chmod +x /usr/local/bin/newsearch', why: 'Without +x, Linux refuses to execute the script directly.', regex: /^chmod\s+(\+x|755|0755)\s+\/usr\/local\/bin\/newsearch$/ },
        { goal: 'Find SUID files (30k-50k) in /usr and save to /root/myoutput', cmd: 'find /usr -size +30k -size -50k -perm -4000 > /root/myoutput', why: '-perm -4000 matches SUID; > saves clean list to file.', regex: /^find\s+\/usr\s+.*-size\s+\+30k.*-size\s+-50k.*-perm\s+-4000\s*>\s*\/root\/myoutput(\s+2>\/dev\/null)?$/ },
        { goal: 'Check if a service is active in a Bash script (quiet exit code)', cmd: 'systemctl is-active --quiet httpd && echo OK', why: '--quiet suppresses output and returns exit code 0 if active.', regex: /^systemctl\s+is-active\s+--quiet\s+httpd\s*&&\s*echo\s+['"]?OK['"]?$/ },
        { goal: 'Validate Bash script syntax without executing it', cmd: 'bash -n /usr/local/bin/newsearch', why: 'bash -n catches missing fi/done/quotes before you run it.', regex: /^bash\s+-n\s+\/usr\/local\/bin\/newsearch$/ }
      ]
    }
  ];

  class RhcsaLectureHall {
    constructor() {
      this.activeIdx = 0;
      this.stepIdx = 0;
      this.completedModules = JSON.parse(localStorage.getItem('rhcsa_lecture_done') || '[]');
      this._ensureDOM();
      window.addEventListener('DOMContentLoaded', () => {
        document.getElementById('btn-lecture-hall')?.addEventListener('click', () => this.open(0));
      });
    }

    _ensureDOM() {
      if (document.getElementById('lecture-hall-modal')) return;
      const st = document.createElement('style');
      st.textContent = '@media (max-width: 860px) { #lh-body-grid { grid-template-columns: 1fr !important; grid-template-rows: 150px 1fr !important; } #lh-sidebar { border-right: none !important; border-bottom: 1px solid rgba(255,255,255,0.08) !important; display: flex; gap: 6px; overflow-x: auto; } #lh-sidebar button { min-width: 185px; margin-bottom: 0 !important; } #lh-brief-grid { grid-template-columns: 1fr !important; } }';
      document.head.appendChild(st);
      const el = document.createElement('div');
      el.id = 'lecture-hall-modal';
      el.style.cssText = 'display:none;position:fixed;inset:0;z-index:96;background:rgba(4,7,15,0.92);backdrop-filter:blur(14px);align-items:center;justify-content:center;padding:16px;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;color:#f8fafc;';
      el.innerHTML = `
        <div style="width:100%;max-width:1120px;height:90vh;background:#0b1120;border:1px solid rgba(56,189,248,0.45);border-radius:14px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 16px 56px rgba(0,0,0,0.85);">
          <div style="padding:12px 18px;background:#070b15;border-bottom:1px solid rgba(255,255,255,0.08);display:flex;align-items:center;justify-content:space-between;gap:12px;">
            <div>
              <div style="font:bold 10px monospace;color:#38bdf8;letter-spacing:1.5px;">RHEL 10 EX200 ZERO-TO-HERO COURSE · LECTURE HALL &amp; SCRIPTING MASTERY</div>
              <div style="font-size:16px;font-weight:700;color:#fff;margin-top:2px;">11-Module Blueprint (Incl. Bash Scripting Mastery)</div>
            </div>
            <div style="display:flex;gap:8px;align-items:center;">
              <button id="lh-speak-btn" style="padding:6px 12px;border-radius:6px;background:rgba(56,189,248,0.18);border:1px solid #38bdf8;color:#7dd3fc;font:bold 11px monospace;cursor:pointer;">Read Aloud</button>
              <button id="lh-close-btn" style="padding:7px 14px;border-radius:7px;background:rgba(239,68,68,0.28);border:1.5px solid #ef4444;color:#fecaca;font:bold 12px monospace;cursor:pointer;box-shadow:0 0 12px rgba(239,68,68,0.3);">EXIT [ESC]</button>
            </div>
          </div>

          <div id="lh-body-grid" style="flex:1;display:grid;grid-template-columns:270px 1fr;overflow:hidden;">
            <!-- Left Syllabus -->
            <div id="lh-sidebar" style="background:#080d1a;border-right:1px solid rgba(255,255,255,0.08);overflow-y:auto;padding:10px;"></div>

            <!-- Right Lecture + Live Practice -->
            <div style="overflow-y:auto;padding:18px 22px;display:flex;flex-direction:column;gap:14px;">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
                <div>
                  <span id="lh-mod-tag" style="padding:2px 8px;border-radius:4px;background:rgba(16,185,129,0.2);border:1px solid #10b981;color:#6ee7b7;font:bold 10px monospace;"></span>
                  <h2 id="lh-mod-title" style="margin:6px 0 0;font-size:20px;color:#fff;"></h2>
                </div>
                <div style="display:flex;gap:6px;">
                  <button id="lh-prev-mod" style="padding:5px 10px;border-radius:6px;background:#1e293b;border:1px solid #334155;color:#cbd5e1;font:11px monospace;cursor:pointer;">&lt; Prev</button>
                  <button id="lh-next-mod" style="padding:5px 10px;border-radius:6px;background:#1e293b;border:1px solid #334155;color:#cbd5e1;font:11px monospace;cursor:pointer;">Next &gt;</button>
                </div>
              </div>

              <!-- 2-Column Crisp Lesson + Exam Spec (Zero Wordy Paragraphs!) -->
              <div id="lh-brief-grid" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
                <div style="padding:12px 14px;border-radius:10px;background:#0f172a;border:1px solid rgba(56,189,248,0.28);">
                  <div style="font:bold 10px monospace;color:#38bdf8;letter-spacing:1px;margin-bottom:6px;">KEY CONCEPTS (30-SECOND BRIEF)</div>
                  <ul id="lh-bullets" style="margin:0;padding-left:16px;font-size:12.5px;line-height:1.6;color:#e2e8f0;"></ul>
                </div>
                <div style="padding:12px 14px;border-radius:10px;background:#13111c;border:1px solid rgba(212,175,55,0.38);">
                  <div style="font:bold 10px monospace;color:#f5dc84;letter-spacing:1px;margin-bottom:6px;">EXACT EX200 EXAM SPEC (BULLET FORMAT)</div>
                  <ul id="lh-spec" style="margin:0;padding-left:16px;font-size:12.5px;line-height:1.6;color:#fef3c7;font-family:monospace;"></ul>
                </div>
              </div>

              <!-- Hands-On Lecture Hall Practice Lab -->
              <div style="padding:14px 16px;border-radius:10px;background:#060a14;border:1px solid rgba(16,185,129,0.45);flex:1;display:flex;flex-direction:column;">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
                  <span id="lh-step-label" style="font:bold 11px monospace;color:#34d399;letter-spacing:1px;"></span>
                  <div style="display:flex;gap:6px;">
                    <button id="lh-redo-btn" type="button" style="padding:4px 10px;border-radius:5px;background:#1e293b;border:1px solid #475569;color:#e2e8f0;font:bold 11px monospace;cursor:pointer;">Redo</button>
                    <button id="lh-insert-btn" type="button" style="padding:4px 10px;border-radius:5px;background:#0f172a;border:1px solid #38bdf8;color:#7dd3fc;font:bold 11px monospace;cursor:pointer;">Insert</button>
                    <button id="lh-doit-btn" type="button" style="padding:4px 10px;border-radius:5px;background:rgba(212,175,55,0.22);border:1px solid #d4af37;color:#f5dc84;font:bold 11px monospace;cursor:pointer;">Do It For Me</button>
                  </div>
                </div>
                <div id="lh-step-goal" style="font-size:15px;font-weight:600;color:#fff;margin-top:8px;"></div>
                <div id="lh-step-cmd" style="margin-top:6px;padding:7px 10px;border-radius:6px;background:#0c1322;border:1px solid rgba(56,189,248,0.3);font:bold 13px monospace;color:#7dd3fc;"></div>
                <div id="lh-step-why" style="font-size:11.5px;color:#94a3b8;margin-top:5px;"></div>

                <form id="lh-form" style="margin-top:12px;display:flex;align-items:center;gap:8px;background:#000;border:1px solid #10b981;border-radius:8px;padding:9px 12px;">
                  <span style="font:bold 13px monospace;color:#34d399;white-space:nowrap;">[root@node1 ~]#</span>
                  <input id="lh-input" type="text" autocomplete="off" spellcheck="false" placeholder="Type the command shown above and press Enter..." style="flex:1;background:transparent;border:none;outline:none;color:#fff;font:13px monospace;">
                  <button type="submit" style="padding:6px 14px;border-radius:6px;background:#10b981;color:#050811;font:bold 12px monospace;border:none;cursor:pointer;">RUN</button>
                </form>
                <pre id="lh-output" style="margin:10px 0 0;padding:10px;border-radius:6px;background:#03050a;border:1px solid #1e293b;min-height:76px;max-height:130px;overflow-y:auto;font:11.5px/1.5 monospace;color:#94a3b8;white-space:pre-wrap;"># Ready — follow the step above to practice this module live.</pre>
              </div>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(el);

      document.getElementById('lh-close-btn').addEventListener('click', () => this.close());
      document.getElementById('lh-prev-mod').addEventListener('click', () => this.selectModule(Math.max(0, this.activeIdx - 1)));
      document.getElementById('lh-next-mod').addEventListener('click', () => this.selectModule(Math.min(COURSE_MODULES.length - 1, this.activeIdx + 1)));
      document.getElementById('lh-speak-btn').addEventListener('click', () => this.speakModule());
      document.getElementById('lh-redo-btn').addEventListener('click', () => this.selectModule(this.activeIdx));
      document.getElementById('lh-insert-btn').addEventListener('click', () => {
        const step = COURSE_MODULES[this.activeIdx].practice[this.stepIdx];
        if (!step) return;
        const inp = document.getElementById('lh-input');
        inp.value = step.cmd;
        inp.focus();
      });
      document.getElementById('lh-doit-btn').addEventListener('click', () => {
        const step = COURSE_MODULES[this.activeIdx].practice[this.stepIdx];
        if (!step) return;
        document.getElementById('lh-input').value = step.cmd;
        this.runPracticeCmd();
      });
      document.getElementById('lh-form').addEventListener('submit', (e) => {
        e.preventDefault();
        this.runPracticeCmd();
      });
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && document.getElementById('lecture-hall-modal')?.style.display === 'flex') {
          this.close();
        }
      });
    }

    open(modIdx) {
      document.getElementById('lecture-hall-modal').style.display = 'flex';
      this.selectModule(typeof modIdx === 'number' ? modIdx : this.activeIdx);
    }

    close() {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
      document.getElementById('lecture-hall-modal').style.display = 'none';
    }

    speakModule() {
      if (!window.speechSynthesis) return;
      window.speechSynthesis.cancel();
      const m = COURSE_MODULES[this.activeIdx];
      const text = `Module ${m.num}: ${m.title}. ` + m.bullets.join(' ');
      window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
    }

    _renderSidebar() {
      const sb = document.getElementById('lh-sidebar');
      if (!sb) return;
      sb.innerHTML = COURSE_MODULES.map((m, idx) => {
        const active = idx === this.activeIdx;
        const done = this.completedModules.includes(m.id);
        return `
          <button data-midx="${idx}" style="width:100%;text-align:left;padding:8px 10px;margin-bottom:5px;border-radius:8px;cursor:pointer;background:${active ? 'rgba(56,189,248,0.18)' : '#0d1424'};border:1px solid ${active ? '#38bdf8' : done ? 'rgba(16,185,129,0.4)' : 'rgba(255,255,255,0.06)'};color:#f8fafc;">
            <div style="display:flex;justify-content:space-between;font:bold 10px monospace;color:${done ? '#34d399' : '#94a3b8'};">
              <span>MODULE ${m.num}</span>
              <span>${done ? '[DONE]' : m.examTasks}</span>
            </div>
            <div style="font-size:12px;font-weight:600;margin-top:2px;color:${active ? '#fff' : '#cbd5e1'};">${m.title}</div>
          </button>
        `;
      }).join('');
      sb.querySelectorAll('button[data-midx]').forEach((b) => {
        b.addEventListener('click', () => this.selectModule(parseInt(b.dataset.midx, 10)));
      });
    }

    selectModule(idx) {
      this.activeIdx = idx;
      this.stepIdx = 0;
      const m = COURSE_MODULES[idx];
      this._renderSidebar();

      document.getElementById('lh-mod-tag').textContent = `MODULE ${m.num} OF ${COURSE_MODULES.length} · ${m.level} · ${m.examTasks}`;
      document.getElementById('lh-mod-title').textContent = m.title;
      document.getElementById('lh-bullets').innerHTML = m.bullets.map((b) => `<li>${b}</li>`).join('');
      document.getElementById('lh-spec').innerHTML = m.examSpec.map((s) => `<li>${s}</li>`).join('');
      document.getElementById('lh-output').textContent = `# Module ${m.num} Lab Ready — type Step 1 below or click "Do It For Me (Watch)".`;
      this._renderStep();
    }

    _renderStep() {
      const m = COURSE_MODULES[this.activeIdx];
      const step = m.practice[this.stepIdx];
      const lbl = document.getElementById('lh-step-label');
      const goal = document.getElementById('lh-step-goal');
      const cmd = document.getElementById('lh-step-cmd');
      const why = document.getElementById('lh-step-why');
      const inp = document.getElementById('lh-input');

      if (!step) {
        lbl.textContent = `MODULE ${m.num} COMPLETE!`;
        goal.textContent = 'All practice steps cleared! Click "Next >" to move to the next module.';
        cmd.textContent = 'STATUS: PASSED';
        why.textContent = '';
        if (!this.completedModules.includes(m.id)) {
          this.completedModules.push(m.id);
          localStorage.setItem('rhcsa_lecture_done', JSON.stringify(this.completedModules));
          this._renderSidebar();
        }
        return;
      }

      lbl.textContent = `HANDS-ON PRACTICE — STEP ${this.stepIdx + 1} OF ${m.practice.length}`;
      goal.textContent = step.goal;
      cmd.textContent = 'Type & Enter:  ' + step.cmd;
      why.textContent = 'Why: ' + step.why;
      inp.value = '';
      inp.focus();
    }

    runPracticeCmd() {
      const m = COURSE_MODULES[this.activeIdx];
      const step = m.practice[this.stepIdx];
      if (!step) return;
      const inp = document.getElementById('lh-input');
      const raw = inp.value.trim().replace(/\s+/g, ' ');
      if (!raw) return;
      const out = document.getElementById('lh-output');

      if (step.regex.test(raw)) {
        out.textContent += `\n[root@node1 ~]# ${raw}\n[OK] Verified! (${step.goal})`;
        out.scrollTop = out.scrollHeight;
        this.stepIdx++;
        this._renderStep();
      } else {
        out.textContent += `\n[root@node1 ~]# ${raw}\n[TRY AGAIN] Expected: ${step.cmd}`;
        out.scrollTop = out.scrollHeight;
      }
    }
  }

  window.rhcsaLectureHall = new RhcsaLectureHall();
})();
