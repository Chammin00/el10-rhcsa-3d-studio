/**
 * RHEL 10 (Coughlan) RHCSA EX200 — 4 Skill-Tiered Wings, 30 Graded Quests & Practice Exam Simulator
 *   Wing 1: Beginner (New to Linux) — 100% Free with Guided Command Chips & Plain-English Tips
 *   Wing 2: Adept (Sysadmin & Core RHCSA) — Repos, Users, Storage, LVM, Swap, Networking, Chrony
 *   Wing 3: Expert (RHEL 10 Mastery) — Podman Quadlets, User Flatpak, SELinux, rd.break, Autofs, Timers
 *   Wing 4: Practice Exam Simulator — Full Timed 3-Hour EX200 Arena (Node1 + Node2, 300-Point Grader)
 */

window.RHEL10_WINGS = [
  {
    id: 'beginner',
    key: '1',
    shortName: '1. Beginner Wing',
    levelTag: 'LEVEL 1 · NEW TO LINUX',
    title: 'Beginner Wing: Linux Foundations',
    subtitle: 'Zero Experience Needed · Files, Permissions, DNF & Services',
    accentHex: '#10b981',
    accentColor: 0x10b981,
    podiumType: 'cube',
    position: [-15, 0, -13],
    cameraPos: [-8.2, 3.2, -5.5],
    cameraTarget: [-15, 2.3, -13]
  },
  {
    id: 'adept',
    key: '2',
    shortName: '2. Adept Wing',
    levelTag: 'LEVEL 2 · SYSADMIN CORE',
    title: 'Adept Wing: RHCSA Systems & Storage',
    subtitle: 'DNF5 Repos · Users & SGID · LVM & Swap · nmcli · Firewalld',
    accentHex: '#f59e0b',
    accentColor: 0xf59e0b,
    podiumType: 'server_rack',
    position: [15, 0, -13],
    cameraPos: [8.2, 3.2, -5.5],
    cameraTarget: [15, 2.3, -13]
  },
  {
    id: 'expert',
    key: '3',
    shortName: '3. Expert Wing',
    levelTag: 'LEVEL 3 · RHEL 10 MASTERY',
    title: 'Expert Wing: Quadlets, SELinux & Recovery',
    subtitle: 'Podman Quadlets · Flatpak · SELinux · rd.break · Autofs · Timers',
    accentHex: '#ee0000',
    accentColor: 0xee0000,
    podiumType: 'shield',
    position: [15, 0, 13],
    cameraPos: [8.2, 3.2, 5.5],
    cameraTarget: [15, 2.3, 13]
  },
  {
    id: 'exam-sim',
    key: '4',
    shortName: '4. Practice Exam',
    levelTag: 'EX200 ARENA · 300 PTS',
    title: 'Practice Exam Simulator Wing',
    subtitle: '3-Hour Timed Node1 + Node2 EX200 Mock Exam · 210/300 to Pass',
    accentHex: '#06b6d4',
    accentColor: 0x06b6d4,
    podiumType: 'exam_arena',
    position: [-15, 0, 13],
    cameraPos: [-8.2, 3.2, 5.5],
    cameraTarget: [-15, 2.3, 13]
  }
];

// Subject Portals along each Hallway — stepping into a portal warps you into a walkable
// 3D Subject Room containing a separate physical 3D Terminal Kiosk for each related question!
window.RHEL10_SUBJECT_ROOMS = [
  // Wing 1: Beginner (2 Rooms, 5 Terminals)
  {
    id: 'room-beg-files',
    wingId: 'beginner',
    title: 'Linux Files, cd, Vim & Permissions Lab',
    badge: 'BEGINNER ROOM 1 · 4 TERMINALS',
    subtitle: 'Navigation, cd, Vim Editor, man Pages & chmod',
    questIds: ['beg-nav-files', 'beg-cd-vim-man', 'beg-create-manage', 'beg-permissions']
  },
  {
    id: 'room-beg-services',
    wingId: 'beginner',
    title: 'Software & Services Lab',
    badge: 'BEGINNER ROOM 2 · 2 TERMINALS',
    subtitle: 'DNF Package Installs & systemd Control',
    questIds: ['beg-dnf-basics', 'beg-systemctl-basics']
  },

  // Wing 2: Adept (4 Rooms, 12 Terminals)
  {
    id: 'room-adp-net',
    wingId: 'adept',
    title: 'Repos, Networking & NTP Lab',
    badge: 'ADEPT ROOM 1 · 3 TERMINALS',
    subtitle: 'DNF5 Mirrors, nmtui/nmcli Static IP & Chrony',
    questIds: ['rhel10-dnf5-repos', 'rhel10-nmcli-static', 'rhel10-chrony-ntp']
  },
  {
    id: 'room-adp-users',
    wingId: 'adept',
    title: 'Users, SGID & Cron Lab',
    badge: 'ADEPT ROOM 2 · 3 TERMINALS',
    subtitle: 'Accounts, Collaborative SGID & Crontab',
    questIds: ['rhel10-users-groups', 'rhel10-sgid-collab', 'rhel10-cron-jobs']
  },
  {
    id: 'room-adp-storage',
    wingId: 'adept',
    title: 'Storage, LVM & Swap Lab',
    badge: 'ADEPT ROOM 3 · 3 TERMINALS',
    subtitle: 'LVM 8 MiB PE, Online Resize & 250MB Swap',
    questIds: ['rhel10-lvm-create', 'rhel10-lvm-resize', 'rhel10-swap-space']
  },
  {
    id: 'room-adp-ops',
    wingId: 'adept',
    title: 'Archives, Search & Tuning Lab',
    badge: 'ADEPT ROOM 4 · 3 TERMINALS',
    subtitle: 'bzip2 Tar, Find/Grep/SUID & Tuned',
    questIds: ['rhel10-archive-bzip2', 'rhel10-find-grep-script', 'rhel10-tuned-profile']
  },

  // Wing 3: Expert (3 Rooms, 10 Terminals)
  {
    id: 'room-exp-sec',
    wingId: 'expert',
    title: 'SELinux, ACLs & Hardening Lab',
    badge: 'EXPERT ROOM 1 · 4 TERMINALS',
    subtitle: 'Port 82 SELinux, setfacl, Sudo & SSHD',
    questIds: ['rhel10-selinux-port82', 'rhel10-facl-fstab', 'rhel10-sudo-elite', 'rhel10-ssh-hardening']
  },
  {
    id: 'room-exp-containers',
    wingId: 'expert',
    title: 'RHEL 10 Quadlets & Flatpak Lab',
    badge: 'EXPERT ROOM 2 · 3 TERMINALS',
    subtitle: 'Podman Quadlets, :Z Volumes & User Flatpak',
    questIds: ['rhel10-podman-quadlet', 'rhel10-podman-selinux-vol', 'rhel10-flatpak-user']
  },
  {
    id: 'room-exp-recovery',
    wingId: 'expert',
    title: 'Recovery, Autofs & Timers Lab',
    badge: 'EXPERT ROOM 3 · 3 TERMINALS',
    subtitle: 'rd.break Reset, NFS Autofs & Systemd Timers',
    questIds: ['rhel10-rd-break', 'rhel10-autofs-nfs', 'rhel10-systemd-timer']
  }
];

window.RHEL10_QUESTS = [
  // =========================================================================
  // WING 1: BEGINNER (NEW TO LINUX — 100% FREE, PLAIN-ENGLISH GUIDED)
  // =========================================================================
  {
    id: 'beg-nav-files',
    wingId: 'beginner',
    node: 'node1',
    title: 'First Steps: Navigate the Linux Filesystem',
    difficulty: 'Beginner',
    xp: 100,
    beginnerTip: 'In Linux, there are no C: or D: drives. Everything starts at root (/). Use pwd to see where you are, ls to list files, and cd to move into a folder.',
    quickChips: ['pwd', 'ls -la', 'cd /etc', 'cat /etc/redhat-release'],
    description: 'Welcome to Linux! Learn the 4 commands every administrator uses hundreds of times a day: check your current folder (`pwd`), list hidden files (`ls -la`), move into `/etc` (`cd /etc`), and read your RHEL 10 version (`cat /etc/redhat-release`).',
    initialLogs: [
      'Welcome to Red Hat Enterprise Linux 10.0 (Coughlan)!',
      'TIP: Type commands in the big green-bordered terminal below, or click a Guided Command Chip above it.',
      ''
    ],
    steps: [
      { label: 'Print your current directory (pwd)', pattern: /^pwd(\s|$)/ },
      { label: 'List files including hidden ones (ls -la)', pattern: /ls\s+-[a-z]*l[a-z]*a|ls\s+-[a-z]*a[a-z]*l/ },
      { label: 'Change directory to /etc (cd /etc)', pattern: /cd\s+\/etc/ },
      { label: 'View the RHEL 10 release file (cat /etc/redhat-release)', pattern: /cat\s+\/etc\/redhat-release/ }
    ],
    hints: [
      'Type `pwd` and press Enter.',
      'Type `ls -la` to list files with details and hidden dot-files.',
      'Type `cd /etc` to move into the system configuration folder.',
      'Type `cat /etc/redhat-release` to print the OS version.'
    ],
    solution: ['pwd', 'ls -la', 'cd /etc', 'cat /etc/redhat-release'],
    explanation: 'pwd (print working directory), ls -la (long list all), cd (change directory), and cat (read file) are the core muscle memory of Linux.'
  },
  {
    id: 'beg-cd-vim-man',
    wingId: 'beginner',
    node: 'node1',
    title: 'Full Step-by-Step: cd, Vim Editor Modes & Required man Pages',
    difficulty: 'Beginner',
    xp: 140,
    beginnerTip: 'Never get stuck in Vim! Always follow the 5-step rhythm: (1) Navigate with `cd`, (2) Read `man cd` / `man vim` when unsure, (3) Open file with `vim <file>`, (4) Press `i` for INSERT mode -> type -> press `Esc` for NORMAL mode, (5) Type `:wq` + Enter to Save & Quit (or `:q!` to abort without saving).',
    quickChips: [
      'man cd',
      'man vim',
      'mkdir -p /tmp/vimlab',
      'cd /tmp/vimlab',
      'vim server.conf',
      'cat /tmp/vimlab/server.conf',
      'cd -'
    ],
    description: 'Master the complete end-to-end `cd` + `vim` + `man` workflow from scratch: (1) Open `man cd` (or `man bash`) to learn absolute vs. relative paths, `cd ..`, `cd ~`, and `cd -`; (2) Open `man vim` to review Normal/Insert/Visual/Command-Line modes; (3) Create `/tmp/vimlab` and `cd /tmp/vimlab`; (4) Edit & save `server.conf` inside Vim (`i` -> type -> `Esc` -> `:wq`); (5) Verify with `cat` and toggle back to your previous folder using `cd -`.',
    initialLogs: [
      'Beginner Deep-Dive Lab — Complete cd, Vim Editor & Required man Pages',
      'Required man pages:  man cd (or man bash)  |  man vim  |  man 1 man  |  man -k <keyword>',
      'Click any blue Command Chip above or type step-by-step below!'
    ],
    steps: [
      { label: '1. Read the cd / Bash builtins manual (man cd or man bash)', pattern: /^man\s+(1\s+)?(cd|bash|builtins)(\s|$)/ },
      { label: '2. Read the Vim editor manual (man vim)', pattern: /^man\s+(1\s+)?vi[m]?(\s|$)/ },
      { label: '3. Create working folder /tmp/vimlab (mkdir -p /tmp/vimlab)', pattern: /mkdir\s+(-p\s+)?\/tmp\/vimlab/ },
      { label: '4. Change into /tmp/vimlab (cd /tmp/vimlab)', pattern: /^cd\s+\/tmp\/vimlab\/?$/ },
      { label: '5. Open & save server.conf in Vim (vim server.conf -> :wq)', pattern: /^vi[m]?\s+(\/tmp\/vimlab\/)?server\.conf/ },
      { label: '6. Verify saved file contents (cat server.conf)', pattern: /^cat\s+(\/tmp\/vimlab\/)?server\.conf/ },
      { label: '7. Jump back to your previous directory (cd -)', pattern: /^cd\s+-$/ }
    ],
    hints: [
      'Step 1: Type `man cd` (or `man bash`) to inspect `cd /path`, `cd ..`, `cd ~`, and `cd -`.',
      'Step 2: Type `man vim` to see all 4 Vim modes (`Esc` = Normal, `i` = Insert, `v` = Visual, `:wq` = Save & Quit, `:q!` = Force Quit).',
      'Step 3 & 4: Run `mkdir -p /tmp/vimlab` then `cd /tmp/vimlab` (watch your prompt change from `~` to `vimlab`!).',
      'Step 5: Run `vim server.conf`. In the Vim window, edit the text and use `:wq` (Save & Quit).',
      'Step 6 & 7: Run `cat server.conf` to verify your edit, then run `cd -` to toggle back to `/root`.'
    ],
    solution: [
      'man cd',
      'man vim',
      'mkdir -p /tmp/vimlab',
      'cd /tmp/vimlab',
      'vim server.conf',
      'cat server.conf',
      'cd -'
    ],
    explanation: 'Every RHCSA exam task relies on navigating directories (`cd`, `cd ..`, `cd -`, `pwd`), consulting built-in offline `man` pages (`man 1`, `man 5`, `man 8`, `man -k`), and safely editing config files in Vim (`i` -> `Esc` -> `:wq` or `:q!`).'
  },
  {
    id: 'beg-create-manage',
    wingId: 'beginner',
    node: 'node1',
    title: 'Create Folders, Files & Backups',
    difficulty: 'Beginner',
    xp: 110,
    beginnerTip: 'mkdir creates folders (-p creates parent folders automatically), touch creates empty files, cp copies files, and rm removes them.',
    quickChips: ['mkdir -p /tmp/lab1', 'touch /tmp/lab1/notes.txt', 'cp /tmp/lab1/notes.txt /tmp/lab1/notes.bak', 'ls -l /tmp/lab1'],
    description: 'Practice creating and copying files safely inside `/tmp/lab1`. Create the folder, create an empty file `notes.txt`, make a backup copy `notes.bak`, and verify both files exist.',
    initialLogs: [
      'Beginner Lab 2 — Managing Files & Directories',
      '[root@node1 ~]# '
    ],
    steps: [
      { label: 'Create folder /tmp/lab1', pattern: /mkdir\s+(-p\s+)?\/tmp\/lab1/ },
      { label: 'Create file /tmp/lab1/notes.txt', pattern: /touch\s+\/tmp\/lab1\/notes\.txt/ },
      { label: 'Copy notes.txt to notes.bak', pattern: /cp\s+\/tmp\/lab1\/notes\.txt\s+\/tmp\/lab1\/notes\.bak/ },
      { label: 'Verify files with ls -l /tmp/lab1', pattern: /ls\s+.*\/tmp\/lab1/ }
    ],
    hints: [
      '`mkdir -p /tmp/lab1`',
      '`touch /tmp/lab1/notes.txt`',
      '`cp /tmp/lab1/notes.txt /tmp/lab1/notes.bak`',
      '`ls -l /tmp/lab1`'
    ],
    solution: [
      'mkdir -p /tmp/lab1',
      'touch /tmp/lab1/notes.txt',
      'cp /tmp/lab1/notes.txt /tmp/lab1/notes.bak',
      'ls -l /tmp/lab1'
    ],
    explanation: 'Using mkdir -p prevents errors if parent directories do not exist yet, and cp creates safe backups before editing system configs.'
  },
  {
    id: 'beg-permissions',
    wingId: 'beginner',
    node: 'node1',
    title: 'Understand Linux Permissions (chmod & chown)',
    difficulty: 'Beginner',
    xp: 120,
    beginnerTip: 'Linux permissions use Read (4), Write (2), and Execute (1). Mode 755 means Owner=rwx (7), Group=r-x (5), Others=r-x (5).',
    quickChips: ['touch /tmp/deploy.sh', 'chmod 755 /tmp/deploy.sh', 'ls -l /tmp/deploy.sh'],
    description: 'Scripts in Linux will not run until they have the execute (`x`) permission bit. Create `/tmp/deploy.sh`, make it executable with `chmod 755` (or `chmod +x`), and inspect its permissions.',
    initialLogs: [
      'Beginner Lab 3 — Linux Permissions Basics',
      'r = 4 (read), w = 2 (write), x = 1 (execute)'
    ],
    steps: [
      { label: 'Create /tmp/deploy.sh', pattern: /touch\s+\/tmp\/deploy\.sh/ },
      { label: 'Make it executable (chmod 755 or +x)', pattern: /chmod\s+(755|\+x|u\+x)\s+\/tmp\/deploy\.sh/ },
      { label: 'Inspect permissions with ls -l', pattern: /ls\s+-l\s+\/tmp\/deploy\.sh/ }
    ],
    hints: [
      '`touch /tmp/deploy.sh`',
      '`chmod 755 /tmp/deploy.sh`',
      '`ls -l /tmp/deploy.sh`'
    ],
    solution: ['touch /tmp/deploy.sh', 'chmod 755 /tmp/deploy.sh', 'ls -l /tmp/deploy.sh'],
    explanation: 'chmod 755 is the standard permission for executable scripts and directories: full access for the owner, read+execute for everyone else.'
  },
  {
    id: 'beg-dnf-basics',
    wingId: 'beginner',
    node: 'node1',
    title: 'Install & Query Software with DNF',
    difficulty: 'Beginner',
    xp: 120,
    rhel10New: true,
    beginnerTip: 'DNF is RHEL 10\'s app store for the command line. Use dnf search to find packages, dnf install -y to install without prompts, and rpm -q to verify.',
    quickChips: ['dnf search httpd', 'dnf install -y httpd', 'rpm -q httpd'],
    description: 'Learn how RHEL 10 installs software. Search for the Apache web server (`httpd`), install it non-interactively (`-y`), and verify the installed package version with `rpm -q`.',
    initialLogs: [
      'Beginner Lab 4 — Package Management on RHEL 10',
      '[root@node1 ~]# '
    ],
    steps: [
      { label: 'Search for httpd with dnf search', pattern: /dnf5?\s+search\s+httpd/ },
      { label: 'Install httpd with dnf install -y', pattern: /dnf5?\s+install\s+.*httpd/ },
      { label: 'Verify installed package with rpm -q', pattern: /rpm\s+-q\s+httpd/ }
    ],
    hints: [
      '`dnf search httpd`',
      '`dnf install -y httpd`',
      '`rpm -q httpd`'
    ],
    solution: ['dnf search httpd', 'dnf install -y httpd', 'rpm -q httpd'],
    explanation: 'dnf resolves dependencies automatically from BaseOS and AppStream, while rpm -q queries the local package database instantly.'
  },
  {
    id: 'beg-systemctl-basics',
    wingId: 'beginner',
    node: 'node1',
    title: 'Control Background Services with systemctl',
    difficulty: 'Beginner',
    xp: 130,
    beginnerTip: 'systemd manages every background service on RHEL 10. "enable --now" both starts a service immediately AND ensures it restarts after a reboot.',
    quickChips: ['systemctl enable --now httpd', 'systemctl is-active httpd', 'hostnamectl'],
    description: 'Start and enable the `httpd` web service so it runs now and survives reboots, check that it is `active`, and inspect your server identity with `hostnamectl`.',
    initialLogs: [
      'Beginner Lab 5 — Managing Services (systemd)',
      '[root@node1 ~]# '
    ],
    steps: [
      { label: 'Enable and start httpd immediately', pattern: /systemctl\s+enable\s+--now\s+httpd/ },
      { label: 'Verify httpd is active', pattern: /systemctl\s+(is-active|status)\s+httpd/ },
      { label: 'Check system hostname and OS info', pattern: /^hostnamectl(\s|$)/ }
    ],
    hints: [
      '`systemctl enable --now httpd`',
      '`systemctl is-active httpd`',
      '`hostnamectl`'
    ],
    solution: ['systemctl enable --now httpd', 'systemctl is-active httpd', 'hostnamectl'],
    explanation: 'Forgetting to enable a service is the #1 reason people lose points on the RHCSA exam—always use systemctl enable --now!'
  },

  // =========================================================================
  // WING 2: ADEPT (SYSADMIN & CORE RHCSA 10)
  // =========================================================================
  {
    id: 'rhel10-dnf5-repos',
    wingId: 'adept',
    node: 'node1',
    examTaskNum: 3,
    examPoints: 15,
    title: 'Configure RHEL 10 BaseOS & AppStream Repos',
    difficulty: 'Adept',
    xp: 150,
    rhel10New: true,
    quickChips: [
      'dnf config-manager --add-repo http://content.example.com/rhel10.0/x86_64/dvd/BaseOS',
      'dnf config-manager --add-repo http://content.example.com/rhel10.0/x86_64/dvd/AppStream',
      'dnf repolist'
    ],
    description: 'Configure default DNF repositories on node1 pointing to the classroom RHEL 10.0 BaseOS and AppStream mirrors, then verify the enabled repositories.',
    initialLogs: [
      'Connected to node1.domain.example.com (172.25.250.10)',
      'OS: Red Hat Enterprise Linux 10.0 (Coughlan)',
      '[root@node1 ~]# ls /etc/yum.repos.d/',
      '(empty)'
    ],
    steps: [
      { label: 'Configure BaseOS repository in /etc/yum.repos.d/', pattern: /(dnf\s+config-manager\s+--add-repo|cat\s+<<|echo\s+.*BaseOS|vi[m]?\s+\/etc\/yum\.repos\.d\/)/i },
      { label: 'Include AppStream repository URL', pattern: /(AppStream|vi[m]?\s+\/etc\/yum\.repos\.d\/|dnf\s+config-manager\s+--add-repo.*AppStream)/i },
      { label: 'Verify repositories with dnf repolist', pattern: /dnf5?\s+repolist/i }
    ],
    hints: [
      '`dnf config-manager --add-repo http://content.example.com/rhel10.0/x86_64/dvd/BaseOS`',
      '`dnf config-manager --add-repo http://content.example.com/rhel10.0/x86_64/dvd/AppStream`',
      '`dnf repolist`'
    ],
    solution: [
      'dnf config-manager --add-repo http://content.example.com/rhel10.0/x86_64/dvd/BaseOS',
      'dnf config-manager --add-repo http://content.example.com/rhel10.0/x86_64/dvd/AppStream',
      'dnf repolist'
    ],
    explanation: 'Configuring BaseOS and AppStream in /etc/yum.repos.d/ ensures all subsequent exam package installs work offline.'
  },
  {
    id: 'rhel10-nmcli-static',
    wingId: 'adept',
    node: 'node1',
    examTaskNum: 2,
    examPoints: 15,
    title: 'Static IPv4 & Hostname (nmtui or nmcli)',
    difficulty: 'Adept',
    xp: 190,
    beginnerTip: 'On the RHCSA EX200 exam, you can solve networking using EITHER the interactive menu (type `nmtui`) OR command-line `nmcli`. Both write the exact same NetworkManager keyfile under /etc/NetworkManager/system-connections/.',
    quickChips: [
      'nmtui',
      'hostnamectl set-hostname primary.net1.example.com',
      'nmcli con mod enp1s0 ipv4.addresses 172.25.250.11/24 ipv4.gateway 172.25.250.254 ipv4.dns 172.25.250.220 ipv4.method manual',
      'nmcli con up enp1s0'
    ],
    description: 'Set persistent hostname to `primary.net1.example.com`. Configure `enp1s0` with static IP `172.25.250.11/24`, gateway `172.25.250.254`, DNS `172.25.250.220`, manual method, and activate the connection — using **either `nmtui` (guided TUI menu) or `nmcli` (CLI)**.',
    initialLogs: [
      '[root@node1 ~]# nmcli con show',
      'NAME    UUID                                  TYPE      DEVICE',
      'enp1s0  9a4c21e0-1182-4a2b-a801-192837465501  ethernet  enp1s0',
      'TIP: Type "nmtui" to open the interactive NetworkManager TUI, or use "nmcli" directly!'
    ],
    steps: [
      { label: 'Set persistent hostname (hostnamectl or nmtui)', pattern: /(hostnamectl\s+set-hostname\s+primary\.net1\.example\.com|nmtui:hostname=primary\.net1\.example\.com)/ },
      { label: 'Configure IPv4 172.25.250.11/24, GW, DNS & manual (nmcli or nmtui)', pattern: /(nmcli\s+con(nection)?\s+mod(ify)?\s+enp1s0\s+.*ipv4\.addresses\s+172\.25\.250\.11\/24|nmtui:enp1s0:172\.25\.250\.11\/24:172\.25\.250\.254:172\.25\.250\.220:manual)/ },
      { label: 'Activate enp1s0 connection (nmcli con up or nmtui)', pattern: /(nmcli\s+con(nection)?\s+up\s+enp1s0|nmtui:activate=enp1s0)/ }
    ],
    hints: [
      'Option A (Guided Menu): Type `nmtui` and fill in Hostname, IPv4 Address (`172.25.250.11/24`), Gateway (`172.25.250.254`), DNS (`172.25.250.220`), Method (`Manual`), and click Apply & Activate.',
      'Option B (CLI): `hostnamectl set-hostname primary.net1.example.com`',
      'Option B (CLI): `nmcli con mod enp1s0 ipv4.addresses 172.25.250.11/24 ipv4.gateway 172.25.250.254 ipv4.dns 172.25.250.220 ipv4.method manual`',
      'Option B (CLI): `nmcli con up enp1s0`'
    ],
    solution: [
      'hostnamectl set-hostname primary.net1.example.com',
      'nmcli con mod enp1s0 ipv4.addresses 172.25.250.11/24 ipv4.gateway 172.25.250.254 ipv4.dns 172.25.250.220 ipv4.method manual',
      'nmcli con up enp1s0'
    ],
    explanation: 'Both nmtui and nmcli configure NetworkManager keyfiles in /etc/NetworkManager/system-connections/. Using nmtui avoids syntax typos under exam pressure, while nmcli is faster for scripted or repeatable edits.'
  },
  {
    id: 'rhel10-users-groups',
    wingId: 'adept',
    node: 'node1',
    examTaskNum: 5,
    examPoints: 15,
    title: 'Provision Users, Secondary Groups & Nologin Account',
    difficulty: 'Adept',
    xp: 160,
    description: 'Create group `sysadmin`. Add `natasha` and `harry` with secondary group `sysadmin`. Create `sarah` with `/sbin/nologin`, and create `barry` with exact UID `2112`.',
    initialLogs: ['[root@node1 ~]# grep sysadmin /etc/group', '(no group found)'],
    steps: [
      { label: 'Create group sysadmin', pattern: /groupadd\s+sysadmin/ },
      { label: 'Create natasha in secondary group sysadmin', pattern: /useradd\s+.*-G\s+sysadmin\s+natasha|useradd\s+natasha\s+.*-G\s+sysadmin/ },
      { label: 'Create harry in secondary group sysadmin', pattern: /useradd\s+.*-G\s+sysadmin\s+harry|useradd\s+harry\s+.*-G\s+sysadmin/ },
      { label: 'Create sarah with /sbin/nologin', pattern: /useradd\s+.*-s\s+\/(usr\/)?sbin\/nologin\s+sarah|useradd\s+sarah\s+.*-s\s+\/(usr\/)?sbin\/nologin/ },
      { label: 'Create barry with UID 2112', pattern: /useradd\s+.*-u\s+2112\s+barry|useradd\s+barry\s+.*-u\s+2112/ }
    ],
    hints: [
      '`groupadd sysadmin`',
      '`useradd -G sysadmin natasha && useradd -G sysadmin harry`',
      '`useradd -s /sbin/nologin sarah`',
      '`useradd -u 2112 barry`'
    ],
    solution: [
      'groupadd sysadmin',
      'useradd -G sysadmin natasha',
      'useradd -G sysadmin harry',
      'useradd -s /sbin/nologin sarah',
      'useradd -u 2112 barry'
    ],
    explanation: '-G assigns supplementary groups, -s sets the login shell, and -u pins a specific UID.'
  },
  {
    id: 'rhel10-sgid-collab',
    wingId: 'adept',
    node: 'node1',
    examTaskNum: 6,
    examPoints: 15,
    title: 'Collaborative SGID Directory (/common/admin)',
    difficulty: 'Adept',
    xp: 170,
    description: 'Create `/common/admin`, set group ownership to `sysadmin`, make it accessible only by root and `sysadmin` (`2770`), and enable SGID so new files inherit `sysadmin`.',
    initialLogs: ['[root@node1 ~]# ls -ld /common/admin', 'No such file or directory'],
    steps: [
      { label: 'Create /common/admin', pattern: /mkdir\s+-p\s+\/common\/admin/ },
      { label: 'Set group ownership to sysadmin', pattern: /(chown\s+.*:sysadmin|chgrp\s+sysadmin)\s+\/common\/admin/ },
      { label: 'Set 2770 permissions with SGID', pattern: /chmod\s+(2770|g\+s)\s+\/common\/admin/ }
    ],
    hints: ['`mkdir -p /common/admin`', '`chown :sysadmin /common/admin`', '`chmod 2770 /common/admin`'],
    solution: ['mkdir -p /common/admin', 'chown :sysadmin /common/admin', 'chmod 2770 /common/admin'],
    explanation: 'Mode 2770 sets SGID (2), rwx for owner/group (77), and zero access for others (0).'
  },
  {
    id: 'rhel10-cron-jobs',
    wingId: 'adept',
    node: 'node1',
    examTaskNum: 7,
    examPoints: 15,
    title: 'Configure User Crontabs (natasha & harry)',
    difficulty: 'Adept',
    xp: 150,
    description: 'Configure a cron job for `natasha` daily at `14:23` (`/bin/echo hello`) and a cron job for `harry` every `3 minutes` (`/usr/bin/logger "EX200 in progress"`).',
    initialLogs: ['[root@node1 ~]# crontab -u natasha -l', 'no crontab for natasha'],
    steps: [
      { label: 'Edit natasha crontab (23 14 * * *)', pattern: /crontab\s+(-u\s+natasha\s+-e|-e)/ },
      { label: 'Edit harry crontab (*/3 * * * *)', pattern: /crontab\s+(-u\s+harry\s+-e|-u\s+harry\s+-l)/ },
      { label: 'Verify crond is active', pattern: /systemctl\s+(status|is-active|enable\s+--now)\s+crond/ }
    ],
    hints: ['`crontab -u natasha -e`', '`crontab -u harry -e`', '`systemctl is-active crond`'],
    solution: ['crontab -u natasha -e', 'crontab -u harry -e', 'systemctl is-active crond'],
    explanation: 'Cron field order: minute hour day-of-month month day-of-week.'
  },
  {
    id: 'rhel10-archive-bzip2',
    wingId: 'adept',
    node: 'node1',
    examTaskNum: 8,
    examPoints: 10,
    title: 'Create bzip2 Compressed Backup of /etc',
    difficulty: 'Adept',
    xp: 120,
    description: 'Create a bzip2-compressed tar archive named `/home/backup.tar.bz2` containing the entire `/etc` directory.',
    initialLogs: ['[root@node1 ~]# ls -ld /etc /home', 'drwxr-xr-x. 112 root root 8192 Dec  5 08:00 /etc'],
    steps: [
      { label: 'Create bzip2 tar archive /home/backup.tar.bz2', pattern: /tar\s+-[a-z]*c[a-z]*j[a-z]*f\s+\/home\/backup\.tar\.bz2\s+\/etc/ },
      { label: 'Verify archive file', pattern: /(tar\s+-tf\s+\/home\/backup\.tar\.bz2|ls\s+-lh\s+\/home\/backup\.tar\.bz2)/ }
    ],
    hints: ['`tar -cjf /home/backup.tar.bz2 /etc`', '`ls -lh /home/backup.tar.bz2`'],
    solution: ['tar -cjf /home/backup.tar.bz2 /etc', 'ls -lh /home/backup.tar.bz2'],
    explanation: 'Tar flags: -z (gzip), -j (bzip2), -J (xz).'
  },
  {
    id: 'rhel10-chrony-ntp',
    wingId: 'adept',
    node: 'node1',
    examTaskNum: 9,
    examPoints: 10,
    title: 'Configure Chrony NTP Client',
    difficulty: 'Adept',
    xp: 140,
    description: 'Configure `chronyd` on node1 as an NTP client synchronizing with `classroom.example.com` (`iburst`), enable/restart `chronyd`, and verify sync sources.',
    initialLogs: ['[root@node1 ~]# grep -E "^(pool|server)" /etc/chrony.conf', '(none configured)'],
    steps: [
      { label: 'Add classroom.example.com to /etc/chrony.conf', pattern: /(echo.*classroom\.example\.com.*\/etc\/chrony\.conf|vi[m]?\s+\/etc\/chrony\.conf)/ },
      { label: 'Enable and restart chronyd', pattern: /systemctl\s+(enable\s+--now|restart)\s+chronyd/ },
      { label: 'Verify sync sources with chronyc', pattern: /chronyc\s+sources/ }
    ],
    hints: ['`echo "server classroom.example.com iburst" >> /etc/chrony.conf`', '`systemctl enable --now chronyd`', '`chronyc sources -v`'],
    solution: ['echo "server classroom.example.com iburst" >> /etc/chrony.conf', 'systemctl enable --now chronyd', 'chronyc sources -v'],
    explanation: 'The iburst option accelerates initial clock sync at boot.'
  },
  {
    id: 'rhel10-find-grep-script',
    wingId: 'adept',
    node: 'node1',
    examTaskNum: 10,
    examPoints: 15,
    title: 'Find User Files, Grep Dictionary & SUID Script',
    difficulty: 'Adept',
    xp: 200,
    description: 'Copy all files owned by `simone` to `/root/found`, save lines matching `strato` from `/usr/share/dict/words` into `/searchfile`, and create executable `/usr/local/bin/newsearch` finding SUID files in `/usr` sized 30k–50k.',
    initialLogs: ['[root@node1 ~]# mkdir -p /root/found'],
    steps: [
      { label: 'Find and copy simone files to /root/found', pattern: /find\s+\/\s+.*-user\s+simone.*-exec\s+cp/i },
      { label: 'Grep "strato" into /searchfile', pattern: /grep\s+.*strato.*\/usr\/share\/dict\/words\s*>\s*\/searchfile/ },
      { label: 'Create /usr/local/bin/newsearch script', pattern: /(vi[m]?|cat|echo).*\/usr\/local\/bin\/newsearch/ },
      { label: 'Make newsearch executable', pattern: /chmod\s+(\+x|755)\s+\/usr\/local\/bin\/newsearch/ }
    ],
    hints: [
      '`find / -user simone -exec cp -a {} /root/found/ \\;`',
      '`grep strato /usr/share/dict/words > /searchfile`',
      '`echo -e "#!/bin/bash\\nfind /usr -size +30k -size -50k -perm -4000 > /root/myoutput" > /usr/local/bin/newsearch`',
      '`chmod +x /usr/local/bin/newsearch`'
    ],
    solution: [
      'find / -user simone -exec cp -a {} /root/found/ \\;',
      'grep strato /usr/share/dict/words > /searchfile',
      'echo -e "#!/bin/bash\\nfind /usr -size +30k -size -50k -perm -4000 > /root/myoutput" > /usr/local/bin/newsearch',
      'chmod +x /usr/local/bin/newsearch'
    ],
    explanation: 'cp -a preserves ownership, timestamps, and SELinux contexts.'
  },
  {
    id: 'rhel10-tuned-profile',
    wingId: 'adept',
    node: 'node2',
    examTaskNum: 18,
    examPoints: 10,
    title: 'Activate Recommended Tuned Profile',
    difficulty: 'Adept',
    xp: 140,
    description: 'Enable `tuned` on node2, query the recommended profile (`virtual-guest`), activate it, and verify.',
    initialLogs: ['[root@node2 ~]# systemctl is-active tuned', 'inactive'],
    steps: [
      { label: 'Enable and start tuned service', pattern: /systemctl\s+enable\s+--now\s+tuned/ },
      { label: 'Query recommended profile', pattern: /tuned-adm\s+recommend/ },
      { label: 'Apply virtual-guest profile', pattern: /tuned-adm\s+profile\s+(virtual-guest|throughput-performance)/ },
      { label: 'Verify active profile', pattern: /tuned-adm\s+active/ }
    ],
    hints: ['`systemctl enable --now tuned`', '`tuned-adm recommend`', '`tuned-adm profile virtual-guest`', '`tuned-adm active`'],
    solution: ['systemctl enable --now tuned', 'tuned-adm recommend', 'tuned-adm profile virtual-guest', 'tuned-adm active'],
    explanation: 'tuned-adm dynamically tunes kernel sysctl and disk I/O parameters.'
  },
  {
    id: 'rhel10-swap-space',
    wingId: 'adept',
    node: 'node2',
    examTaskNum: 20,
    examPoints: 15,
    title: 'Configure Persistent 250 MB Swap Space',
    difficulty: 'Adept',
    xp: 180,
    description: 'Format `/dev/vdb2` (250 MB) as swap, add it to `/etc/fstab`, activate with `swapon -a`, and verify with `swapon --show`.',
    initialLogs: ['[root@node2 ~]# lsblk /dev/vdb2', 'vdb2 252:18   0 250M  0 part'],
    steps: [
      { label: 'Initialize swap signature on /dev/vdb2', pattern: /mkswap\s+\/dev\/vdb2/ },
      { label: 'Add swap entry to /etc/fstab', pattern: /(echo\s+.*swap.*\/etc\/fstab|vi[m]?\s+\/etc\/fstab)/ },
      { label: 'Activate swap space', pattern: /swapon\s+(-a|\/dev\/vdb2)/ },
      { label: 'Verify active swap', pattern: /(swapon\s+--show|free\s+-m)/ }
    ],
    hints: ['`mkswap /dev/vdb2`', '`echo "/dev/vdb2 none swap defaults 0 0" >> /etc/fstab`', '`swapon -a && swapon --show`'],
    solution: ['mkswap /dev/vdb2', 'echo "/dev/vdb2 none swap defaults 0 0" >> /etc/fstab', 'swapon -a', 'swapon --show'],
    explanation: 'swapon -a validates your /etc/fstab swap entry immediately.'
  },
  {
    id: 'rhel10-lvm-create',
    wingId: 'adept',
    node: 'node2',
    examTaskNum: 21,
    examPoints: 20,
    title: 'LVM Volume Group (8 MiB PE) & VFAT Mount',
    difficulty: 'Adept',
    xp: 220,
    quickChips: ['pvcreate /dev/vdb1', 'vgcreate -s 8M myvol /dev/vdb1', 'lvcreate -l 50 -n mydatabase myvol', 'mkfs.vfat /dev/myvol/mydatabase'],
    description: 'Create Volume Group `myvol` on `/dev/vdb1` with PE size `8 MiB`. Create LV `mydatabase` using `50` extents (400 MiB), format as `vfat`, and mount on `/database`.',
    initialLogs: ['[root@node2 ~]# lsblk /dev/vdb', 'vdb1 252:17   0   1G  0 part'],
    steps: [
      { label: 'Initialize PV on /dev/vdb1', pattern: /pvcreate\s+\/dev\/vdb1/ },
      { label: 'Create VG myvol with 8M extent size', pattern: /vgcreate\s+.*-s\s+8[Mm]\s+myvol\s+\/dev\/vdb1/ },
      { label: 'Create LV mydatabase with 50 extents', pattern: /lvcreate\s+.*-l\s+50\s+.*-n\s+mydatabase\s+myvol/ },
      { label: 'Format as vfat', pattern: /mkfs\.vfat\s+\/dev\/(myvol\/mydatabase|mapper\/myvol-mydatabase)/ },
      { label: 'Create /database and mount', pattern: /mount\s+.*\/database/ }
    ],
    hints: [
      '`pvcreate /dev/vdb1`',
      '`vgcreate -s 8M myvol /dev/vdb1`',
      '`lvcreate -l 50 -n mydatabase myvol`',
      '`mkfs.vfat /dev/myvol/mydatabase`',
      '`mkdir -p /database && mount /dev/myvol/mydatabase /database`'
    ],
    solution: [
      'pvcreate /dev/vdb1',
      'vgcreate -s 8M myvol /dev/vdb1',
      'lvcreate -l 50 -n mydatabase myvol',
      'mkfs.vfat /dev/myvol/mydatabase',
      'mkdir -p /database',
      'mount /dev/myvol/mydatabase /database'
    ],
    explanation: '-s 8M sets Physical Extent size to 8 MiB, so -l 50 allocates 400 MiB.'
  },
  {
    id: 'rhel10-lvm-resize',
    wingId: 'adept',
    node: 'node2',
    examTaskNum: 22,
    examPoints: 15,
    title: 'Resize Logical Volume Online (152 MiB)',
    difficulty: 'Adept',
    xp: 200,
    description: 'Extend logical volume `home` in `myvg` to `152M` (38 extents) and resize the mounted filesystem online without data loss.',
    initialLogs: ['[root@node2 ~]# lvs myvg/home', '  home myvg -wi-ao---- 100.00m'],
    steps: [
      { label: 'Extend LV and filesystem to 152M', pattern: /lvextend\s+.*(-r|--resizefs).*(152[Mm]|38).*\/dev\/(myvg\/home|mapper\/myvg-home)/ },
      { label: 'Verify filesystem size with df -h', pattern: /df\s+-h(\s+\/home)?/ }
    ],
    hints: ['`lvextend -r -L 152M /dev/myvg/home`', '`df -h /home`'],
    solution: ['lvextend -r -L 152M /dev/myvg/home', 'df -h /home'],
    explanation: 'lvextend -r grows both the LV and underlying filesystem atomically.'
  },

  // =========================================================================
  // WING 3: EXPERT (RHEL 10 MASTERY — QUADLETS, FLATPAK, SELINUX, RD.BREAK)
  // =========================================================================
  {
    id: 'rhel10-selinux-port82',
    wingId: 'expert',
    node: 'node1',
    examTaskNum: 4,
    examPoints: 20,
    title: 'Fix SELinux & Firewalld for HTTP Port 82',
    difficulty: 'Expert',
    xp: 220,
    quickChips: ['semanage port -a -t http_port_t -p tcp 82', 'firewall-cmd --permanent --add-port=82/tcp', 'firewall-cmd --reload', 'systemctl enable --now httpd'],
    description: '`httpd` fails to bind to port `82` under SELinux Enforcing. Label port `82/tcp` as `http_port_t`, open `82/tcp` permanently in `firewalld`, enable `httpd`, and verify with `curl`.',
    initialLogs: ['[root@node1 ~]# getenforce', 'Enforcing', 'httpd: Permission denied binding port 82'],
    steps: [
      { label: 'Add TCP port 82 to http_port_t', pattern: /semanage\s+port\s+-a\s+-t\s+http_port_t\s+-p\s+tcp\s+82/ },
      { label: 'Open 82/tcp permanently in firewalld', pattern: /firewall-cmd\s+--permanent\s+--add-port=82\/tcp/ },
      { label: 'Reload firewalld', pattern: /firewall-cmd\s+--reload/ },
      { label: 'Enable and start httpd', pattern: /systemctl\s+(enable\s+--now|restart)\s+httpd/ },
      { label: 'Verify HTTP response with curl', pattern: /curl\s+http:\/\/(localhost|127\.0\.0\.1):82/ }
    ],
    hints: [
      '`semanage port -a -t http_port_t -p tcp 82`',
      '`firewall-cmd --permanent --add-port=82/tcp && firewall-cmd --reload`',
      '`systemctl enable --now httpd && curl http://localhost:82/file1`'
    ],
    solution: [
      'semanage port -a -t http_port_t -p tcp 82',
      'firewall-cmd --permanent --add-port=82/tcp',
      'firewall-cmd --reload',
      'systemctl enable --now httpd',
      'curl http://localhost:82/file1'
    ],
    explanation: 'Non-standard web ports require both SELinux port labeling and permanent firewalld rules.'
  },
  {
    id: 'rhel10-podman-quadlet',
    wingId: 'expert',
    node: 'node1',
    examTaskNum: 17,
    examPoints: 25,
    title: 'Rootless Podman Quadlet Systemd Unit (RHEL 10)',
    difficulty: 'Expert',
    xp: 280,
    rhel10New: true,
    quickChips: ['mkdir -p ~/.config/containers/systemd', 'vim ~/.config/containers/systemd/web1.container', 'loginctl enable-linger devops', 'systemctl --user daemon-reload'],
    description: 'In RHEL 10, **Podman Quadlets** replace `podman generate systemd`. Create `~/.config/containers/systemd/web1.container` for `nginx:latest` on port `8080:80`, enable linger, reload user systemd, and start `web1.service`.',
    initialLogs: ['Connected to node1.domain.example.com as user: devops', 'Podman 5.x (RHEL 10 Quadlet Ready)'],
    steps: [
      { label: 'Create Quadlet directory ~/.config/containers/systemd', pattern: /mkdir\s+-p\s+(~|\/home\/devops)\/\.config\/containers\/systemd/ },
      { label: 'Author web1.container Quadlet unit', pattern: /(vi[m]?|cat|echo).*web1\.container/ },
      { label: 'Enable lingering for boot persistence', pattern: /loginctl\s+enable-linger/ },
      { label: 'Reload user systemd', pattern: /systemctl\s+--user\s+daemon-reload/ },
      { label: 'Start web1.service', pattern: /systemctl\s+--user\s+(start|enable\s+--now|status)\s+web1(\.service)?/ }
    ],
    hints: [
      '`mkdir -p ~/.config/containers/systemd`',
      '`vim ~/.config/containers/systemd/web1.container`',
      '`loginctl enable-linger devops`',
      '`systemctl --user daemon-reload && systemctl --user start web1.service`'
    ],
    solution: [
      'mkdir -p ~/.config/containers/systemd',
      'vim ~/.config/containers/systemd/web1.container',
      'loginctl enable-linger devops',
      'systemctl --user daemon-reload',
      'systemctl --user start web1.service'
    ],
    explanation: 'Systemd natively compiles .container Quadlet files into unit files on daemon-reload.'
  },
  {
    id: 'rhel10-flatpak-user',
    wingId: 'expert',
    node: 'node2',
    examTaskNum: 19,
    examPoints: 20,
    title: 'User-Scoped Flatpak Remote & App (RHEL 10)',
    difficulty: 'Expert',
    xp: 260,
    rhel10New: true,
    description: 'Configure a Flatpak remote named `extra` available ONLY to user `bammbamm`, then install `codium` under `bammbamm` user scope.',
    initialLogs: ['[root@node2 ~]# id bammbamm', 'uid=1008(bammbamm) gid=1008(bammbamm)'],
    steps: [
      { label: 'Switch to user bammbamm', pattern: /(su\s+-\s+bammbamm|ssh\s+bammbamm@)/ },
      { label: 'Add user-scoped remote "extra"', pattern: /flatpak\s+remote-add\s+.*--user.*extra/ },
      { label: 'Install codium under user scope', pattern: /flatpak\s+install\s+.*--user.*(extra\s+)?codium/ },
      { label: 'Verify installed user flatpaks', pattern: /flatpak\s+list(\s+--user)?/ }
    ],
    hints: [
      '`su - bammbamm`',
      '`flatpak remote-add --user --if-not-exists extra http://content.example.com/flatpak/extra.flatpakrepo`',
      '`flatpak install --user -y extra codium && flatpak list --user`'
    ],
    solution: [
      'su - bammbamm',
      'flatpak remote-add --user --if-not-exists extra http://content.example.com/flatpak/extra.flatpakrepo',
      'flatpak install --user -y extra codium',
      'flatpak list --user'
    ],
    explanation: '--user isolates both the remote repository and installed Flatpak strictly to ~/.local/share/flatpak/.'
  },
  {
    id: 'rhel10-rd-break',
    wingId: 'expert',
    node: 'node2',
    examTaskNum: 16,
    examPoints: 20,
    title: 'Reset Forgotten Root Password (rd.break)',
    difficulty: 'Expert',
    xp: 250,
    description: 'Recover locked-out node2 from GRUB `rd.break`: remount `/sysroot` read-write, chroot, reset root password to `atenorth`, and create `/.autorelabel`.',
    initialLogs: ['Booting node2 with kernel arg: rd.break', 'switch_root:/# '],
    steps: [
      { label: 'Remount /sysroot read-write', pattern: /mount\s+-o\s+remount,rw\s+\/sysroot/ },
      { label: 'Chroot into /sysroot', pattern: /chroot\s+\/sysroot/ },
      { label: 'Reset root password', pattern: /passwd(\s+root)?/ },
      { label: 'Trigger SELinux autorelabel', pattern: /touch\s+\/\.autorelabel/ }
    ],
    hints: ['`mount -o remount,rw /sysroot`', '`chroot /sysroot`', '`passwd root`', '`touch /.autorelabel`'],
    solution: ['mount -o remount,rw /sysroot', 'chroot /sysroot', 'passwd root', 'touch /.autorelabel'],
    explanation: 'Touching /.autorelabel ensures /etc/shadow gets its proper SELinux label on reboot.'
  },
  {
    id: 'rhel10-autofs-nfs',
    wingId: 'expert',
    node: 'node1',
    examTaskNum: 12,
    examPoints: 20,
    title: 'Automount Remote NFS Home Directory (Autofs)',
    difficulty: 'Expert',
    xp: 250,
    description: 'Configure `autofs` to dynamically mount `workstation.lab.example.com:/ourhome/remoteuser2` under `/ourhome` on demand with read-write access.',
    initialLogs: ['[root@node1 ~]# rpm -q autofs nfs-utils', 'autofs-5.1.9-10.el10.x86_64'],
    steps: [
      { label: 'Create master map under /etc/auto.master.d/', pattern: /(echo|vi[m]?|cat).*\/etc\/auto\.master/ },
      { label: 'Define indirect wildcard map', pattern: /(echo|vi[m]?|cat).*\/etc\/auto\.(home|ourhome|shares)/ },
      { label: 'Enable and start autofs', pattern: /systemctl\s+(enable\s+--now|restart)\s+autofs/ }
    ],
    hints: [
      '`echo "/ourhome /etc/auto.home" > /etc/auto.master.d/home.autofs`',
      '`echo "* -fstype=nfs,rw workstation.lab.example.com:/ourhome/&" > /etc/auto.home`',
      '`systemctl enable --now autofs`'
    ],
    solution: [
      'echo "/ourhome /etc/auto.home" > /etc/auto.master.d/home.autofs',
      'echo "* -fstype=nfs,rw workstation.lab.example.com:/ourhome/&" > /etc/auto.home',
      'systemctl enable --now autofs'
    ],
    explanation: 'Wildcard autofs maps mount remote home directories on demand without delaying boot.'
  },
  {
    id: 'rhel10-systemd-timer',
    wingId: 'expert',
    node: 'node1',
    examTaskNum: 15,
    examPoints: 20,
    title: 'Custom Systemd Service & 1-Minute Timer',
    difficulty: 'Expert',
    xp: 240,
    rhel10New: true,
    description: 'Create `/etc/systemd/system/logger.service` and `/etc/systemd/system/logger.timer` triggering every 1 minute, run `daemon-reload`, and enable the timer.',
    initialLogs: ['[root@node1 ~]# ls /usr/local/bin/logger', '/usr/local/bin/logger'],
    steps: [
      { label: 'Create logger.service unit file', pattern: /(vi[m]?|cat|echo).*\/etc\/systemd\/system\/logger\.service/ },
      { label: 'Create logger.timer unit file', pattern: /(vi[m]?|cat|echo).*\/etc\/systemd\/system\/logger\.timer/ },
      { label: 'Reload systemd manager', pattern: /systemctl\s+daemon-reload/ },
      { label: 'Enable and start logger.timer', pattern: /systemctl\s+enable\s+--now\s+logger\.timer/ },
      { label: 'Verify timer schedule', pattern: /systemctl\s+list-timers/ }
    ],
    hints: [
      '`vim /etc/systemd/system/logger.service`',
      '`vim /etc/systemd/system/logger.timer`',
      '`systemctl daemon-reload && systemctl enable --now logger.timer && systemctl list-timers`'
    ],
    solution: [
      'vim /etc/systemd/system/logger.service',
      'vim /etc/systemd/system/logger.timer',
      'systemctl daemon-reload',
      'systemctl enable --now logger.timer',
      'systemctl list-timers'
    ],
    explanation: 'Systemd timers provide native journald logging and calendar/monotonic triggers.'
  },
  {
    id: 'rhel10-facl-fstab',
    wingId: 'expert',
    node: 'node1',
    examTaskNum: 11,
    examPoints: 15,
    title: 'Fine-Grained File ACLs (/var/tmp/fstab)',
    difficulty: 'Expert',
    xp: 190,
    description: 'Copy `/etc/fstab` to `/var/tmp/fstab`. Grant `natasha` `rw-`, deny `harry` `---`, keep non-executable, and verify with `getfacl`.',
    initialLogs: ['[root@node1 ~]# ls -l /etc/fstab', '-rw-r--r--. 1 root root 640 Dec  5 08:00 /etc/fstab'],
    steps: [
      { label: 'Copy /etc/fstab to /var/tmp/fstab', pattern: /cp\s+\/etc\/fstab\s+\/var\/tmp(\/fstab)?/ },
      { label: 'Grant natasha rw access', pattern: /setfacl\s+-m\s+u:natasha:rw-?\s+\/var\/tmp\/fstab/ },
      { label: 'Deny harry all access', pattern: /setfacl\s+-m\s+u:harry:(---|--|-)\s+\/var\/tmp\/fstab/ },
      { label: 'Verify with getfacl', pattern: /getfacl\s+\/var\/tmp\/fstab/ }
    ],
    hints: ['`cp /etc/fstab /var/tmp/fstab`', '`setfacl -m u:natasha:rw /var/tmp/fstab`', '`setfacl -m u:harry:- /var/tmp/fstab`', '`getfacl /var/tmp/fstab`'],
    solution: ['cp /etc/fstab /var/tmp/fstab', 'setfacl -m u:natasha:rw /var/tmp/fstab', 'setfacl -m u:harry:- /var/tmp/fstab', 'getfacl /var/tmp/fstab'],
    explanation: 'POSIX ACLs grant per-user exceptions without altering base owner/group permissions.'
  },
  {
    id: 'rhel10-sudo-elite',
    wingId: 'expert',
    node: 'node1',
    examTaskNum: 14,
    examPoints: 15,
    title: 'Passwordless Sudo (%elite) & Password Aging',
    difficulty: 'Expert',
    xp: 180,
    description: 'Create group `elite`, grant `%elite` passwordless sudo via `/etc/sudoers.d/elite`, validate with `visudo -cf`, and set `PASS_MAX_DAYS 20` in `/etc/login.defs`.',
    initialLogs: ['[root@node1 ~]# grep ^PASS_MAX_DAYS /etc/login.defs', 'PASS_MAX_DAYS   99999'],
    steps: [
      { label: 'Create group elite', pattern: /groupadd\s+elite/ },
      { label: 'Create /etc/sudoers.d/elite with NOPASSWD', pattern: /(echo|vi[m]?).*%elite.*NOPASSWD.*\/etc\/sudoers\.d\/elite/ },
      { label: 'Validate sudoers drop-in with visudo -cf', pattern: /visudo\s+-cf\s+\/etc\/sudoers\.d\/elite/ },
      { label: 'Set PASS_MAX_DAYS 20 in /etc/login.defs', pattern: /(sed\s+-i.*PASS_MAX_DAYS.*20.*\/etc\/login\.defs|vi[m]?\s+\/etc\/login\.defs)/ }
    ],
    hints: ['`groupadd elite`', '`echo "%elite ALL=(ALL) NOPASSWD: ALL" > /etc/sudoers.d/elite`', '`visudo -cf /etc/sudoers.d/elite`', '`sed -i "s/^PASS_MAX_DAYS.*/PASS_MAX_DAYS   20/" /etc/login.defs`'],
    solution: ['groupadd elite', 'echo "%elite ALL=(ALL) NOPASSWD: ALL" > /etc/sudoers.d/elite', 'visudo -cf /etc/sudoers.d/elite', 'sed -i "s/^PASS_MAX_DAYS.*/PASS_MAX_DAYS   20/" /etc/login.defs'],
    explanation: 'Always run visudo -cf on sudoers drop-ins before closing your root session.'
  },
  {
    id: 'rhel10-podman-selinux-vol',
    wingId: 'expert',
    node: 'node1',
    examTaskNum: 13,
    examPoints: 15,
    title: 'Rootless Container with SELinux Volume (:Z)',
    difficulty: 'Expert',
    xp: 210,
    description: 'Create `/home/devops/db_data` and launch rootless container `pg-store` (`postgres:16-alpine`) bind-mounting `/var/lib/postgresql/data` with `:Z`.',
    initialLogs: ['[devops@node1 ~]$ getenforce', 'Enforcing'],
    steps: [
      { label: 'Create host storage directory', pattern: /mkdir\s+-p\s+\/home\/devops\/db_data/ },
      { label: 'Run rootless container with :Z volume flag', pattern: /podman\s+run\s+.*-v\s+\/home\/devops\/db_data:\/var\/lib\/postgresql\/data:Z/ },
      { label: 'Verify running container with podman ps', pattern: /podman\s+ps/ }
    ],
    hints: ['`mkdir -p /home/devops/db_data`', '`podman run -d --name pg-store -v /home/devops/db_data:/var/lib/postgresql/data:Z postgres:16-alpine`', '`podman ps`'],
    solution: ['mkdir -p /home/devops/db_data', 'podman run -d --name pg-store -v /home/devops/db_data:/var/lib/postgresql/data:Z postgres:16-alpine', 'podman ps'],
    explanation: 'The :Z flag relabels the host directory with container_file_t for SELinux Enforcing compliance.'
  },
  {
    id: 'rhel10-ssh-hardening',
    wingId: 'expert',
    node: 'node1',
    title: 'Harden OpenSSH Drop-in Config (RHEL 10)',
    difficulty: 'Expert',
    xp: 170,
    rhel10New: true,
    description: 'Create `/etc/ssh/sshd_config.d/99-hardening.conf` setting `PermitRootLogin no` and `PasswordAuthentication no`, test with `sshd -t`, and reload `sshd`.',
    initialLogs: ['[root@node1 ~]# ls /etc/ssh/sshd_config.d/', '50-redhat.conf'],
    steps: [
      { label: 'Write drop-in /etc/ssh/sshd_config.d/99-hardening.conf', pattern: /(echo|cat|vi[m]?).*\/etc\/ssh\/sshd_config\.d\/99-hardening\.conf/ },
      { label: 'Validate syntax with sshd -t', pattern: /sshd\s+-t/ },
      { label: 'Reload sshd service', pattern: /systemctl\s+(reload|restart)\s+sshd/ }
    ],
    hints: ['`echo -e "PermitRootLogin no\\nPasswordAuthentication no" > /etc/ssh/sshd_config.d/99-hardening.conf`', '`sshd -t && systemctl reload sshd`'],
    solution: ['echo -e "PermitRootLogin no\\nPasswordAuthentication no" > /etc/ssh/sshd_config.d/99-hardening.conf', 'sshd -t', 'systemctl reload sshd'],
    explanation: 'sshd -t catches syntax mistakes before reloading the SSH daemon.'
  }
];

window.RHEL10_STUDY_GUIDES = [
  {
    id: 'linux-zero-to-one',
    title: 'New to Linux? Start Here (5-Minute Primer)',
    badge: 'BEGINNER',
    sections: [
      {
        heading: 'How Commands Work',
        body: 'Every Linux command follows the pattern: `command -flags target`. Example: `ls -la /etc` means "list (`ls`) in long+all format (`-la`) the `/etc` folder".'
      },
      {
        heading: 'Root vs. Regular Users',
        body: '`#` in your prompt means you are `root` (full administrator). `$` means a regular user (like `devops` for rootless Podman containers).'
      },
      {
        heading: 'Persistence Rule for RHCSA',
        body: 'On the real exam, Red Hat reboots your servers before grading. Always make changes persistent (`systemctl enable --now`, `firewall-cmd --permanent`, `/etc/fstab`, `semanage`).'
      }
    ]
  },
  {
    id: 'whats-new-rhel10',
    title: 'What Is New in RHEL 10 (EX200)',
    badge: 'RHEL 10',
    sections: [
      {
        heading: '1. Podman Quadlets Replace podman generate systemd',
        body: 'Place `.container` files in `~/.config/containers/systemd/`, run `loginctl enable-linger $USER`, then `systemctl --user daemon-reload && systemctl --user start <name>.service`.'
      },
      {
        heading: '2. User-Scoped Flatpak Management',
        body: 'Isolate apps per user with `flatpak remote-add --user <name> <url>` and `flatpak install --user <name> <app>`.'
      },
      {
        heading: '3. Keyfile Networking & Drop-in Hardening',
        body: 'Use `nmcli` (writes to `/etc/NetworkManager/system-connections/`) and drop-ins under `/etc/ssh/sshd_config.d/`, `/etc/sudoers.d/`, and `/etc/auto.master.d/`.'
      }
    ]
  },
  {
    id: 'storage-selinux-cheatsheet',
    title: 'LVM, SELinux & rd.break Quick Reference',
    badge: 'EX200',
    sections: [
      {
        heading: 'LVM & Online Resize',
        body: '`pvcreate` -> `vgcreate -s 8M myvol /dev/vdb1` -> `lvcreate -l 50 -n mydatabase myvol`. Online extend: `lvextend -r -L 152M /dev/myvg/home`.'
      },
      {
        heading: 'SELinux & Firewalld',
        body: '`semanage port -a -t http_port_t -p tcp 82` + `firewall-cmd --permanent --add-port=82/tcp && firewall-cmd --reload`.'
      },
      {
        heading: 'Root Password Reset (rd.break)',
        body: '`mount -o remount,rw /sysroot` -> `chroot /sysroot` -> `passwd root` -> `touch /.autorelabel` -> `exit` x2.'
      }
    ]
  }
];
