/**
 * RHEL 10 3D Quest Studio — Subject-Tailored Content for All 11 Giant Between-Column Terminals
 *
 * Ground Floor (7 Giant Bays between columns):
 *   1. Lecture Wall (with Web Speech API audio narration)
 *   2. Study Notes & Exam Traps
 *   3. Exam Practice Terminal
 *   4. Time Trial Terminal
 *   5. Syntax Blitz Interactive Mini-Game
 *   6. Personal Study Notepad (localStorage + Export .md)
 *   7. Break/Fix Incident Simulator
 *
 * Upper Mezzanine Floor 2 (4 Giant Bays reached via Walkable Grand Staircase):
 *   8. Active-Recall Flashcards
 *   9. Architecture Pipeline Visualizer
 *  10. Flag & man-Page Explorer
 *  11. Room Boss Challenge
 */

window.ROOM_STATION_META = {
  floor1: [
    {
      id: 'lecture', bay: 0, order: 'STEP 1 · START HERE', title: 'Interactive Lecture',
      badge: 'BAY 1 · AUDIO SLIDES', color: '#38bdf8', hex: 0x38bdf8,
      sub: 'Visual Slides + Voice Narration (~3 min)',
      whatItDoes: 'Explains how this RHEL 10 topic works in plain English before you type a single command.',
      whenToUse: 'Start here first if you are brand new to this subject.',
      whyItMatters: 'Understanding WHY Linux works this way stops you from blanking out under exam pressure.',
      howToUseSteps: [
        'Read each slide at your own pace or click "Play Audio Lecture" to listen hands-free.',
        'Use "Next Slide" to step through every core concept in this room.',
        'When finished, walk right to Bay 2 (Study Notes) or Bay 3 (Exam Practice Terminal).'
      ],
      nextStation: 'Walk right to Bay 2 (Study Notes & Traps) to review the exact exam flags.'
    },
    {
      id: 'notes', bay: 1, order: 'STEP 2 · CHEAT SHEET', title: 'Study Notes & Traps',
      badge: 'BAY 2 · CHEAT SHEET', color: '#a78bfa', hex: 0xa78bfa,
      sub: 'High-Yield Flags & Exam Traps',
      whatItDoes: 'Lists the exact commands, flags, and common mistakes that cost people points on EX200.',
      whenToUse: 'Review right after the Lecture—or whenever you forget a flag during practice.',
      whyItMatters: 'Red Hat grades your system after a reboot. One missing persistence flag costs the whole task.',
      howToUseSteps: [
        'Scan each highlighted command in green and read the exam trap right beneath it.',
        'Copy any tricky syntax into Bay 6 (Personal Notepad) in your own words.',
        'Once the commands look familiar, walk to Bay 3 (Exam Practice Terminal) to run them live.'
      ],
      nextStation: 'Walk to Bay 3 (Exam Practice Terminal) to practice these commands hands-on.'
    },
    {
      id: 'practice', bay: 2, order: 'STEP 3 · HANDS-ON LAB', title: 'Exam Practice Terminal',
      badge: 'BAY 3 · PRACTICE LAB', color: '#10b981', hex: 0x10b981,
      sub: 'Guided Live RHEL 10 Terminal + Hints',
      whatItDoes: 'A real-feel RHEL 10 shell where you practice this room\'s questions with zero time pressure.',
      whenToUse: 'Use this to build muscle memory with Hints, Solutions, and clickable Beginner Command Chips.',
      whyItMatters: 'The RHCSA EX200 is 100% hands-on—typing real commands is the only way to pass.',
      howToUseSteps: [
        'Pick a question tab (Q1, Q2, Q3) at the top of the terminal.',
        'Type commands at the green prompt and press Enter (or click a blue Command Chip if you are new).',
        'Watch the checklist turn green as you complete each step. Clear without Hints for GOLD Mastery!'
      ],
      nextStation: 'Ready to test speed? Walk to Bay 4 (Time Trial Terminal) right next door.'
    },
    {
      id: 'timetrial', bay: 3, order: 'STEP 4 · SPEED & ACC', title: 'Time Trial Terminal',
      badge: 'BAY 4 · TIME TRIAL', color: '#06b6d4', hex: 0x06b6d4,
      sub: 'Click-to-Start Stopwatch + Accuracy %',
      whatItDoes: 'Tests the exact same questions under a live stopwatch with NO hints and live Accuracy % tracking.',
      whenToUse: 'Use after Practice to prove you can solve the task fast and cleanly from memory.',
      whyItMatters: 'You only get 3 hours for 20+ tasks on EX200. Speed + zero typos = passing on the first try.',
      howToUseSteps: [
        'Read the question and Par Time calmly—the clock DOES NOT start until you click "Start Time Trial".',
        'Click "Start Time Trial" and type only clean, accurate commands (typos/extra commands lower Accuracy %).',
        'Finish under Par Time with >=90% Accuracy to earn S-RANK and a new Personal Best!'
      ],
      nextStation: 'Walk to Bay 5 (Syntax Blitz Game) to lock these flags into reflex memory.'
    },
    {
      id: 'minigame', bay: 4, order: 'STEP 5 · ARCADE DRILL', title: 'Syntax Blitz Game',
      badge: 'BAY 5 · MINI-GAME', color: '#f43f5e', hex: 0xf43f5e,
      sub: '3 Lives · Combo Multiplier · +100 XP',
      whatItDoes: 'Turns tricky Linux flags and file paths into a rapid-fire 3-life arcade quiz with combos.',
      whenToUse: 'Great for a 60-second brain reset that still locks in exam syntax.',
      whyItMatters: 'Fast recall of flags (-r, -j, :Z, --user) saves precious minutes during the real exam.',
      howToUseSteps: [
        'Read the prompt and click the exact Linux command or flag that solves it.',
        'Chain correct answers to build your Combo Multiplier (2x, 3x, 4x score!).',
        'Finish with at least 1 heart left to earn +100 XP.'
      ],
      nextStation: 'Walk to Bay 6 (Personal Notepad) to jot down anything you missed.'
    },
    {
      id: 'notepad', bay: 5, order: 'STEP 6 · YOUR NOTES', title: 'Personal Notepad',
      badge: 'BAY 6 · EXPORT .MD', color: '#fbbf24', hex: 0xfbbf24,
      sub: 'Auto-Saved Scratchpad + Download .md',
      whatItDoes: 'Your private Markdown notebook for this exact room, auto-saved in your browser.',
      whenToUse: 'Write commands in your own words and export a printable study guide before exam day.',
      whyItMatters: 'Writing down commands in your own words doubles long-term retention.',
      howToUseSteps: [
        'Type commands, mnemonics, or exam reminders into the editor—everything saves automatically.',
        'Click "Export .md Study Notes" anytime to download a clean Markdown file to your PC.',
        'Revisit this terminal anytime to review your notes for this subject.'
      ],
      nextStation: 'Walk to Bay 7 (Break/Fix Incident) to test your real-world troubleshooting skills.'
    },
    {
      id: 'breakfix', bay: 6, order: 'STEP 7 · TROUBLESHOOT', title: 'Break/Fix Incident',
      badge: 'BAY 7 · INCIDENT LAB', color: '#f97316', hex: 0xf97316,
      sub: 'Diagnose & Repair a Broken RHEL 10 Server',
      whatItDoes: 'Drops you into a broken production server log (journalctl / df / ls -l) to diagnose and fix.',
      whenToUse: 'Use after practicing commands so you can troubleshoot unexpected errors like a real sysadmin.',
      whyItMatters: 'Both the RHCSA exam and senior Linux job interviews test live troubleshooting under pressure.',
      howToUseSteps: [
        'Read the red server error log carefully to spot the root cause.',
        'Type the exact RHEL 10 repair command in the incident prompt and click "Execute Fix".',
        'Stuck? Click "Need a Diagnostic Hint?" to get pointed in the right direction (+120 XP on fix).'
      ],
      nextStation: 'Walk up the glowing Grand Staircase to Floor 2 for Flashcards, Visualizers & the Room Boss!'
    }
  ],
  floor2: [
    {
      id: 'flashcards', bay: 1, order: 'FLOOR 2 · RECALL', title: 'Active-Recall Cards',
      badge: 'UPPER 1 · FLASHCARDS', color: '#34d399', hex: 0x34d399,
      sub: 'Click-to-Flip Memory Mastery Deck',
      whatItDoes: 'Drills the highest-yield facts and command flags using active recall.',
      whenToUse: 'Use on the Mezzanine Balcony to test yourself before attempting the Room Boss.',
      whyItMatters: 'Forcing your brain to retrieve an answer before flipping strengthens memory 3x over rereading.',
      howToUseSteps: [
        'Read the Question side and say the exact Linux command out loud in your head.',
        'Click the card (or "Flip Card") to reveal the official RHEL 10 answer.',
        'Cycle through all cards with Prev/Next until you get 100% right.'
      ],
      nextStation: 'Walk along the balcony to Upper 2 (Architecture Visualizer).'
    },
    {
      id: 'visualizer', bay: 3, order: 'FLOOR 2 · UNDER THE HOOD', title: 'Architecture Visualizer',
      badge: 'UPPER 2 · LIVE FLOW', color: '#818cf8', hex: 0x818cf8,
      sub: 'Visual Step-by-Step RHEL 10 Pipeline',
      whatItDoes: 'Shows a visual diagram of what RHEL 10 actually does under the hood when your commands run.',
      whenToUse: 'Whenever a topic feels abstract (like LVM layers, SELinux + Firewalld, or Podman Quadlets).',
      whyItMatters: 'Once you can picture the pipeline in your head, you never have to guess which command comes next.',
      howToUseSteps: [
        'Follow the pipeline blocks from Step 1 to Step 5 left-to-right.',
        'Connect each diagram stage to the exact RHEL 10 command shown inside the box.',
        'Head to Upper 3 (Flag Explorer) if you want a breakdown of individual flags.'
      ],
      nextStation: 'Walk to Upper 3 (Flag & man Explorer) for command flag breakdowns.'
    },
    {
      id: 'manpage', bay: 5, order: 'FLOOR 2 · REFERENCE', title: 'Flag & man Explorer',
      badge: 'UPPER 3 · MAN GUIDE', color: '#38bdf8', hex: 0x38bdf8,
      sub: 'Plain-English Command Flag Decoder',
      whatItDoes: 'Decodes cryptic Linux flags (-a, -t, -p, -r, -s, --user) into plain English.',
      whenToUse: 'Use whenever you see a flag and wonder "what does that letter actually stand for?"',
      whyItMatters: 'Knowing what each flag means lets you build commands logically instead of memorizing gibberish.',
      howToUseSteps: [
        'Find the command you want to understand.',
        'Read the plain-English meaning of each flag right next to it.',
        'Head to Upper 4 (Room Boss Challenge) when you feel ready for the final test!'
      ],
      nextStation: 'Walk to Upper 4 (Room Boss Challenge) to master this entire room!'
    },
    {
      id: 'boss', bay: 7, order: 'FLOOR 2 · FINAL TRIAL', title: 'Room Boss Challenge',
      badge: 'UPPER 4 · +300 XP', color: '#d4af37', hex: 0xd4af37,
      sub: 'Clear All Room Labs for Mastery Crown',
      whatItDoes: 'Launches the complete multi-question ticket for this room to earn your Room Mastery Relic.',
      whenToUse: 'Your final test before walking back through the Return Portal to the next Subject Room.',
      whyItMatters: 'Proves complete end-to-end mastery of this RHCSA domain and turns the hallway portal Radiant Gold.',
      howToUseSteps: [
        'Complete every question tab (Q1, Q2, Q3...) cleanly inside the terminal.',
        'Aim for Gold Mastery (no Hints/Solutions) on every question.',
        'Once all questions in this room are mastered, the Hallway Portal turns Radiant Gold!'
      ],
      nextStation: 'Walk downstairs and step through the blue Return Portal to conquer the next Subject Room!'
    }
  ]
};

window.ROOM_STATION_CONTENT = {
  // Wing-level defaults + room-specific overrides so EVERY room has tailored, accurate RHEL 10 content!
  byWing: {
    beginner: {
      lecture: [
        { heading: 'The Linux Filesystem Tree', text: 'Unlike Windows drive letters (C:, D:), every file in RHEL 10 lives under a single root slash (/). Configuration files live in /etc, user homes in /home, logs in /var/log, and temporary files in /tmp.' },
        { heading: 'Permissions & Ownership (rwx)', text: 'Every file has an Owner, a Group, and Others. Read=4, Write=2, Execute=1. Mode 755 gives the owner full control (7) while letting others read and execute (5).' },
        { heading: 'Packages & Services on RHEL 10', text: 'Use dnf install -y to pull packages with dependencies from BaseOS/AppStream. Always use systemctl enable --now <service> so services start immediately AND survive reboots.' }
      ],
      notes: [
        { term: 'pwd / ls -la / cd', detail: 'Print working directory, list all files including hidden dot-files, and change directory.' },
        { term: 'mkdir -p /path/to/dir', detail: 'Creates nested parent directories without failing if they already exist.' },
        { term: 'chmod 755 script.sh', detail: 'Makes a script executable (rwxr-xr-x). Without +x, Linux refuses to execute it.' },
        { term: 'systemctl enable --now httpd', detail: 'EXAM TRAP: Running only "start" fails after Red Hat reboots your exam VM!' }
      ],
      minigame: [
        { prompt: 'Which command prints your current working directory?', options: ['pwd', 'cwd', 'whereami', 'dir -p'], answer: 0 },
        { prompt: 'Which chmod numeric mode sets rwxr-xr-x?', options: ['644', '755', '700', '777'], answer: 1 },
        { prompt: 'How do you start httpd AND enable it at boot in one command?', options: ['systemctl start httpd', 'systemctl enable --now httpd', 'service httpd persist', 'dnf enable httpd'], answer: 1 },
        { prompt: 'Which flag creates parent directories automatically with mkdir?', options: ['-r', '-f', '-p', '-a'], answer: 2 }
      ],
      breakfix: {
        title: 'Incident #101: Deployment Script Refuses to Execute',
        logs: '$ /tmp/deploy.sh\nbash: /tmp/deploy.sh: Permission denied\n$ ls -l /tmp/deploy.sh\n-rw-r--r--. 1 root root 128 Dec 5 09:00 /tmp/deploy.sh',
        symptom: 'The script exists, but bash returns "Permission denied". Fix the permission bit so it executes cleanly.',
        pattern: /chmod\s+(\+x|755|u\+x)\s+\/tmp\/deploy\.sh/,
        hint: 'Add the execute bit with chmod +x /tmp/deploy.sh or chmod 755 /tmp/deploy.sh.'
      },
      flashcards: [
        { front: 'Where do system configuration files live in RHEL 10?', back: '/etc (e.g., /etc/fstab, /etc/ssh/sshd_config.d/)' },
        { front: 'What does the "-a" flag do in "ls -la"?', back: 'Shows hidden files starting with a dot (e.g., .bashrc).' },
        { front: 'What is the difference between # and $ in the prompt?', back: '# = root (full admin), $ = standard non-privileged user.' },
        { front: 'How do you verify if an RPM package is installed?', back: 'rpm -q <package_name>' }
      ],
      visualizer: {
        title: 'Linux Command Execution Pipeline',
        nodes: [
          { label: '1. Shell Prompt', detail: '[root@node1 ~]#' },
          { label: '2. Binary Lookup', detail: '$PATH (/usr/bin)' },
          { label: '3. Permission Check', detail: 'rwx / UID / GID' },
          { label: '4. Kernel Syscall', detail: 'RHEL 10 Kernel 6.12' },
          { label: '5. Exit Status', detail: '0 = Success' }
        ]
      },
      manpage: [
        { cmd: 'man cd  /  man 1 bash', flags: 'cd /path (absolute), cd .. (up 1), cd ~ (home), cd - (previous dir)' },
        { cmd: 'man 1 vim  /  vimtutor', flags: 'i (Insert), Esc (Normal), dd (delete line), yy/p (copy/paste), :wq (save & quit), :q! (abort)' },
        { cmd: 'man 1 man  /  man -k <word>', flags: 'Section 1=Commands, Section 5=Config Files (fstab), Section 8=Admin Tools, -k=Keyword Search' },
        { cmd: 'ls -la  /  chmod 755 file', flags: '-l (long permissions), -a (hidden dotfiles), 7=rwx (owner), 5=r-x (group/others)' },
        { cmd: 'systemctl enable --now svc', flags: 'enable (persist on boot), --now (start immediately)' }
      ]
    },

    adept: {
      lecture: [
        { heading: 'LVM Architecture: PV -> VG -> LV -> Filesystem', text: 'Physical disks (/dev/vdb1) become Physical Volumes (pvcreate), pooled into Volume Groups (vgcreate -s 8M), carved into Logical Volumes (lvcreate -l 50), and formatted (mkfs.xfs / mkfs.vfat).' },
        { heading: 'Online Expansion & Persistent Mounts', text: 'Use lvextend -r -L +1G (or exact size -L 152M) so RHEL automatically grows the mounted filesystem online. Always test /etc/fstab with mount -a and swapon -a before rebooting.' },
        { heading: 'RHEL 10 Keyfile Networking & Scheduling', text: 'NetworkManager writes keyfiles under /etc/NetworkManager/system-connections/. Always activate changes with nmcli con up <name>. For shared directories, mode 2770 enforces SGID group inheritance.' }
      ],
      notes: [
        { term: 'vgcreate -s 8M myvol /dev/vdb1', detail: '-s sets Physical Extent (PE) size. 50 extents x 8 MiB = 400 MiB.' },
        { term: 'lvextend -r -L 152M /dev/myvg/home', detail: 'EXAM TRAP: Forgetting -r resizes the LV block device but NOT the filesystem!' },
        { term: 'chmod 2770 /common/admin', detail: '2 = SGID (new files inherit group), 770 = rwx for owner/group, none for others.' },
        { term: 'tar -cjf /home/backup.tar.bz2 /etc', detail: '-z = gzip, -j = bzip2, -J = xz. Memorize all three.' }
      ],
      minigame: [
        { prompt: 'Which lvextend flag resizes the filesystem automatically?', options: ['-f', '-r', '-x', '-g'], answer: 1 },
        { prompt: 'Which tar flag creates a bzip2 (.tar.bz2) archive?', options: ['-z', '-j', '-J', '-b'], answer: 1 },
        { prompt: 'Which octal prefix sets the SGID bit on a collaborative directory?', options: ['1 (1770)', '2 (2770)', '4 (4770)', '7 (7770)'], answer: 1 },
        { prompt: 'After modifying an nmcli profile, how do you apply it immediately?', options: ['nmcli con up <name>', 'ifup <name>', 'systemctl reload ip', 'nmcli apply'], answer: 0 }
      ],
      breakfix: {
        title: 'Incident #204: /home Logical Volume Full After Extension',
        logs: '# lvs myvg/home\n  home myvg -wi-ao---- 152.00m\n# df -h /home\n/dev/mapper/myvg-home  100M  99M  1M  99% /home',
        symptom: 'A junior admin ran lvextend without -r. The LV is 152M, but the XFS filesystem is still 100M! Grow the filesystem online.',
        pattern: /(xfs_growfs\s+\/home|lvextend\s+.*-r.*\/dev\/(myvg\/home|mapper\/myvg-home))/,
        hint: 'Run xfs_growfs /home (or lvextend -r -L 152M /dev/myvg/home).'
      },
      flashcards: [
        { front: 'How do you set Physical Extent (PE) size to 8 MiB?', back: 'vgcreate -s 8M <vg_name> <pv_device>' },
        { front: 'How do you activate all swap entries in /etc/fstab?', back: 'swapon -a (verify with swapon --show)' },
        { front: 'What does "iburst" do in /etc/chrony.conf?', back: 'Sends a fast initial burst of NTP packets for rapid clock sync.' },
        { front: 'Which flag preserves ownership/SELinux when copying found files?', back: 'cp -a (archive mode)' }
      ],
      visualizer: {
        title: 'RHEL 10 LVM Storage Stack',
        nodes: [
          { label: '1. Block Disk', detail: '/dev/vdb1 (Raw)' },
          { label: '2. Physical Vol', detail: 'pvcreate /dev/vdb1' },
          { label: '3. Volume Group', detail: 'vgcreate -s 8M myvol' },
          { label: '4. Logical Vol', detail: 'lvcreate -l 50' },
          { label: '5. Mounted FS', detail: 'mkfs + /etc/fstab' }
        ]
      },
      manpage: [
        { cmd: 'lvextend -r -L +1G /dev/vg/lv', flags: '-r (resizefs), -L +1G (add 1 GiB), -l 38 (exact extents)' },
        { cmd: 'nmcli con mod enp1s0 ...', flags: 'ipv4.addresses, ipv4.gateway, ipv4.dns, ipv4.method manual' },
        { cmd: 'useradd -u 2112 -G sysadmin u1', flags: '-u (UID), -G (secondary groups), -s (shell)' },
        { cmd: 'tuned-adm profile virtual-guest', flags: 'recommend (detect), active (verify), profile (apply)' }
      ]
    },

    expert: {
      lecture: [
        { heading: 'RHEL 10 Podman Quadlets (.container)', text: 'In RHEL 10, podman generate systemd is deprecated. Instead, drop a declarative .container file in ~/.config/containers/systemd/, enable linger (loginctl enable-linger $USER), and run systemctl --user daemon-reload.' },
        { heading: 'SELinux Enforcing: Ports, Contexts & :Z Volumes', text: 'Never disable SELinux on EX200! Label non-standard ports with semanage port -a -t http_port_t -p tcp 82, restore file contexts with restorecon -Rv, and append :Z to rootless Podman bind mounts.' },
        { heading: 'Root Recovery (rd.break) & User-Scoped Flatpak', text: 'When resetting root via rd.break, touching /.autorelabel is mandatory so /etc/shadow regains its SELinux context. For RHEL 10 Flatpak, always pass --user to isolate remotes and apps per user.' }
      ],
      notes: [
        { term: '~/.config/containers/systemd/*.container', detail: 'RHEL 10 Quadlet path. Systemd auto-generates <name>.service on daemon-reload.' },
        { term: 'semanage port -a -t http_port_t -p tcp 82', detail: 'Required before httpd can bind to non-standard port 82 under SELinux Enforcing.' },
        { term: 'touch /.autorelabel', detail: 'EXAM TRAP: Skipping this after rd.break passwd root locks you out on reboot!' },
        { term: 'flatpak install --user extra codium', detail: 'Installs strictly for that user under ~/.local/share/flatpak/.' }
      ],
      minigame: [
        { prompt: 'Where do rootless RHEL 10 Podman Quadlet .container files live?', options: ['/etc/podman/', '~/.config/containers/systemd/', '/var/lib/quadlet/', '/usr/lib/podman/'], answer: 1 },
        { prompt: 'Which file must you touch after resetting root password in rd.break?', options: ['/.selinux-fix', '/.autorelabel', '/etc/relabel', '/boot/relabel'], answer: 1 },
        { prompt: 'Which Podman volume suffix relabels a host folder for private SELinux container access?', options: [':rw', ':ro', ':Z', ':se'], answer: 2 },
        { prompt: 'Which command validates a /etc/sudoers.d/ drop-in safely?', options: ['sudo -t', 'visudo -cf /etc/sudoers.d/file', 'chkconfig sudo', 'sshd -t'], answer: 1 }
      ],
      breakfix: {
        title: 'Incident #309: Apache httpd Blocked on Port 82',
        logs: '# journalctl -u httpd -n 3 --no-pager\nPermission denied: AH00072: make_sock: could not bind to address 0.0.0.0:82\n# getenforce\nEnforcing',
        symptom: 'httpd is configured for port 82, but SELinux denies the socket bind. Authorize TCP port 82 in SELinux policy.',
        pattern: /semanage\s+port\s+-a\s+-t\s+http_port_t\s+-p\s+tcp\s+82/,
        hint: 'Run: semanage port -a -t http_port_t -p tcp 82'
      },
      flashcards: [
        { front: 'What replaces "podman generate systemd" in RHEL 10?', back: 'Podman Quadlets (.container files in ~/.config/containers/systemd/).' },
        { front: 'How do rootless user services start before login?', back: 'loginctl enable-linger <username>' },
        { front: 'How do you deny user harry all ACL access to /var/tmp/fstab?', back: 'setfacl -m u:harry:- /var/tmp/fstab' },
        { front: 'How do you test OpenSSH config syntax before reloading?', back: 'sshd -t' }
      ],
      visualizer: {
        title: 'RHEL 10 Zero-Trust Request & Quadlet Flow',
        nodes: [
          { label: '1. Ingress Packet', detail: 'TCP Port 82 / 8080' },
          { label: '2. Firewalld Zone', detail: '82/tcp --permanent' },
          { label: '3. SELinux Policy', detail: 'http_port_t / :Z' },
          { label: '4. Systemd Quadlet', detail: 'web1.container' },
          { label: '5. Rootless Podman', detail: 'Isolated Container' }
        ]
      },
      manpage: [
        { cmd: 'semanage port -a -t http_port_t -p tcp 82', flags: '-a (add), -t (SELinux type), -p (protocol)' },
        { cmd: 'setfacl -m u:natasha:rw /var/tmp/fstab', flags: '-m (modify ACL), u:user:perms, -R (recursive)' },
        { cmd: 'flatpak remote-add --user extra <url>', flags: '--user (isolate to current user), --if-not-exists' },
        { cmd: 'systemctl --user daemon-reload', flags: '--user (user systemd manager), compiles Quadlets' }
      ]
    }
  },

  // Room-Specific Scholarly Overrides (merges cleanly on top of byWing defaults!)
  byRoom: {
    'room-adp-net': {
      lecture: [
        { heading: 'RHEL 10 DNF5 Mirrors & Offline Repos', text: 'RHEL 10 requires both BaseOS and AppStream repositories under /etc/yum.repos.d/. Always verify with dnf repolist so every downstream package install succeeds offline.' },
        { heading: 'Static IPv4 Networking: nmtui vs. nmcli', text: 'On EX200, Red Hat lets you configure networking with EITHER the interactive menu (nmtui) OR command-line nmcli. Both write identical keyfiles into /etc/NetworkManager/system-connections/. Always activate with nmcli con up <name>!' },
        { heading: 'Chrony NTP Time Synchronization', text: 'Accurate system clocks are mandatory for Kerberos, TLS, and logging. Add "server classroom.example.com iburst" to /etc/chrony.conf, restart chronyd, and verify with chronyc sources -v.' }
      ],
      notes: [
        { term: 'nmtui  /  nmcli con mod enp1s0 ...', detail: 'EXAM CHOICE: Use nmtui for typo-free menu editing OR nmcli for fast scripting.' },
        { term: 'nmcli con up enp1s0', detail: 'EXAM TRAP: Modifying a connection does NOT apply the new IP until you run "nmcli con up"!' },
        { term: 'hostnamectl set-hostname primary.net1.example.com', detail: 'Writes /etc/hostname persistently so it survives Red Hat\'s grading reboot.' },
        { term: 'chronyc sources -v', detail: 'Look for "^*" next to your NTP server to confirm active synchronization.' }
      ],
      breakfix: {
        title: 'Incident #202: Static IPv4 Not Active After nmcli Edit',
        logs: '# nmcli -g ipv4.addresses con show enp1s0\n172.25.250.11/24\n# ip -4 addr show enp1s0\ninet 172.25.250.99/24 (OLD DHCP LEASE STILL ACTIVE!)',
        symptom: 'The profile has the right static IP saved, but the live interface still holds the old DHCP IP. Activate the enp1s0 connection immediately.',
        pattern: /nmcli\s+con(nection)?\s+up\s+enp1s0/,
        hint: 'Run: nmcli con up enp1s0'
      },
      manpage: [
        { cmd: 'nmtui', flags: 'Interactive menu: Edit a connection, Activate a connection, Set system hostname' },
        { cmd: 'nmcli con mod enp1s0 ...', flags: 'ipv4.addresses, ipv4.gateway, ipv4.dns, ipv4.method manual' },
        { cmd: 'nmcli con up enp1s0', flags: 'Immediately activates saved NetworkManager keyfile settings' },
        { cmd: 'chronyc sources -v', flags: 'Inspects NTP stratum, reachability, and active sync (*)' }
      ]
    },
    'room-exp-sec': {
      notes: [
        { term: 'semanage port -a -t http_port_t -p tcp 82', detail: 'Labels port 82 so httpd can bind under SELinux Enforcing.' },
        { term: 'firewall-cmd --permanent --add-port=82/tcp && firewall-cmd --reload', detail: 'EXAM TRAP: Without --permanent it vanishes on reboot; without --reload it is inactive now!' },
        { term: 'setfacl -m u:natasha:rw /var/tmp/fstab', detail: 'Grants granular per-user ACL permissions without changing file owner/group.' },
        { term: 'visudo -cf /etc/sudoers.d/elite && sshd -t', detail: 'ALWAYS validate sudoers and OpenSSH drop-ins before closing your root shell.' }
      ],
      manpage: [
        { cmd: 'semanage port -a -t http_port_t -p tcp 82', flags: '-a (add), -t (SELinux type), -p (protocol tcp/udp)' },
        { cmd: 'firewall-cmd --permanent --add-port=82/tcp', flags: '--permanent (survives reboot), follow with --reload' },
        { cmd: 'setfacl -m u:harry:- /var/tmp/fstab', flags: '-m (modify), u:user:perms (- denies all access)' },
        { cmd: 'visudo -cf /etc/sudoers.d/elite', flags: '-c (check-only syntax), -f (target drop-in file)' }
      ]
    },
    'room-exp-containers': {
      notes: [
        { term: '~/.config/containers/systemd/web1.container', detail: 'RHEL 10 Podman Quadlet path. Replaces deprecated "podman generate systemd".' },
        { term: 'loginctl enable-linger devops', detail: 'EXAM TRAP: Without linger, rootless user containers stop when you log out and fail on reboot!' },
        { term: 'systemctl --user daemon-reload', detail: 'Compiles .container Quadlet files into native systemd user services.' },
        { term: 'flatpak install --user -y extra codium', detail: 'RHEL 10 user-scoped Flatpak installs into ~/.local/share/flatpak/.' }
      ],
      manpage: [
        { cmd: 'loginctl enable-linger devops', flags: 'Allows rootless user systemd units to start at boot without login' },
        { cmd: 'systemctl --user daemon-reload', flags: '--user (user manager), compiles Quadlet .container units' },
        { cmd: 'podman ps', flags: 'Lists running rootless containers, image tags, and published ports' },
        { cmd: 'flatpak remote-add --user --if-not-exists extra <url>', flags: '--user (per-user scope), --if-not-exists (idempotent)' }
      ]
    }
  }
};
