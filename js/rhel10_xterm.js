/**
 * RHEL 10.0 (Coughlan) State-of-the-Art xterm.js Shell + Stateful Virtual FS
 * + Real-Time Bash Tab Autocomplete + Beginner-Friendly Live Flag Decoder
 */
(function () {
  'use strict';

  const ANSI = {
    reset: '\x1b[0m',
    bold: '\x1b[1m',
    dim: '\x1b[2m',
    red: '\x1b[38;2;248;113;113m',
    crimson: '\x1b[38;2;239;68;68m',
    green: '\x1b[38;2;52;211;153m',
    cyan: '\x1b[38;2;56;189;248m',
    gold: '\x1b[38;2;251;191;36m',
    purple: '\x1b[38;2;192;132;252m',
    white: '\x1b[38;2;241;245;249m',
    muted: '\x1b[38;2;148;163;184m'
  };

  // Plain-English dictionary for the real-time Flag Decoder Ribbon
  const CMD_DICT = {
    pwd: 'Print current working directory path',
    ls: 'List files and directories',
    cd: 'Change current directory',
    cat: 'Print file contents to screen',
    mkdir: 'Create a new directory',
    touch: 'Create an empty file (or update timestamp)',
    cp: 'Copy files or directories',
    mv: 'Move or rename files',
    rm: 'Remove files or directories',
    chmod: 'Change file permissions (read/write/execute)',
    chown: 'Change file owner and group',
    find: 'Search filesystem for files matching criteria',
    grep: 'Search inside files for matching text',
    tar: 'Create or extract compressed archive files',
    vim: 'Open terminal text editor',
    vi: 'Open terminal text editor',
    dnf: 'RHEL 10 package manager (DNF5)',
    dnf5: 'RHEL 10 DNF5 package manager',
    rpm: 'Query or verify installed RPM packages',
    flatpak: 'Manage sandboxed user/system Flatpak apps (RHEL 10)',
    podman: 'Run rootless OCI containers & Quadlets (RHEL 10)',
    systemctl: 'Control systemd services, timers & targets',
    loginctl: 'Manage user login sessions & linger state',
    hostnamectl: 'View or set system hostname & OS info',
    semanage: 'Manage persistent SELinux policy rules (ports/fcontext)',
    restorecon: 'Apply SELinux security contexts to files/dirs',
    'firewall-cmd': 'Configure firewalld rules & open ports',
    nmcli: 'NetworkManager CLI for IPs, DNS & gateways',
    nmtui: 'Interactive NetworkManager Text UI (menu-driven alternative to nmcli)',
    pvcreate: 'Initialize disk partition as LVM Physical Volume',
    vgcreate: 'Create an LVM Volume Group from Physical Volumes',
    lvcreate: 'Create an LVM Logical Volume inside a VG',
    lvextend: 'Grow an LVM Logical Volume (use -r to resize FS)',
    'mkfs.vfat': 'Format block device with VFAT filesystem',
    'mkfs.xfs': 'Format block device with XFS filesystem',
    'mkfs.ext4': 'Format block device with ext4 filesystem',
    mkswap: 'Format partition as Linux swap space',
    swapon: 'Activate swap space immediately',
    useradd: 'Create a new Linux user account',
    usermod: 'Modify an existing user account',
    groupadd: 'Create a new Linux group',
    passwd: 'Set or change a user password',
    chage: 'Configure user password aging & expiration',
    setfacl: 'Set fine-grained Access Control Lists (ACLs)',
    getfacl: 'Inspect file Access Control Lists (ACLs)',
    visudo: 'Safely edit or validate sudoers syntax',
    crontab: 'Schedule recurring user cron jobs',
    'tuned-adm': 'Inspect or apply system performance profiles',
    chronyc: 'Inspect NTP time synchronization sources',
    sshd: 'OpenSSH server daemon (-t tests config syntax)',
    curl: 'Send HTTP request to test web services',
    df: 'Display mounted filesystem disk usage',
    mount: 'Mount filesystems or verify /etc/fstab (-a)',
    autofs: 'On-demand filesystem automounter',
    man: 'Open RHEL 10 manual pages (e.g. man vim, man builtins, man -k)',
    vimtutor: 'Launch interactive 30-minute Vim hands-on tutorial',
    verify: 'Simulate EX200 post-reboot persistence audit on current lab',
    'reboot-check': 'Audit persistence flags (enable --now, --permanent, fstab, autorelabel)',
    clear: 'Clear terminal screen (shortcut: Ctrl+L)',
    help: 'List available RHEL 10 practice commands'
  };

  const FLAG_DICT = {
    '-l': 'Long format (permissions, owner, size, date)',
    '-a': 'Show hidden dotfiles (or apply to all)',
    '-la': 'Long list including hidden dotfiles',
    '-al': 'Long list including hidden dotfiles',
    '-Z': 'Show SELinux security context labels',
    '-p': 'Create parent directories as needed / preserve mode',
    '-r': 'Recursive (or resize filesystem online with lvextend)',
    '-R': 'Recursive across subdirectories',
    '-Rv': 'Recursive + verbose output',
    '-v': 'Verbose output',
    '-k': 'Search all man page descriptions by keyword (apropos)',
    '-f': 'Force / specify file / show short man description (whatis)',
    '-y': 'Auto-confirm yes to prompts',
    '-q': 'Query installed package',
    '-qa': 'Query all installed packages',
    '-t': 'Test syntax or specify SELinux type',
    '-m': 'Modify ACL entry / create home directory',
    '-u': 'Target user',
    '-G': 'Supplementary groups',
    '-aG': 'Append user to supplementary groups',
    '-s': 'Physical extent size (vgcreate) or login shell (useradd)',
    '-L': 'Exact size (e.g. 500M) or list',
    '-n': 'Logical volume name',
    '-cf': 'Check syntax of a specific sudoers file',
    '-h': 'Human-readable sizes (MiB/GiB)',
    '--user': 'Operate in rootless user scope (RHEL 10)',
    '--now': 'Also start or stop immediately',
    '--permanent': 'Persist rule across reboots',
    '--reload': 'Reload active firewalld configuration',
    '--show': 'Display active devices/swap',
    '--if-not-exists': 'Do not error if remote already exists',
    'enable': 'Auto-start unit on boot',
    'restart': 'Restart service to apply config changes',
    'status': 'Inspect live service state & logs',
    'is-active': 'Verify service is currently active',
    'daemon-reload': 'Reload systemd & Quadlet unit files',
    'enable-linger': 'Keep rootless user services running after logout',
    'install': 'Install package or Flatpak app',
    'search': 'Search repositories for matching packages',
    'repolist': 'List enabled DNF5 repositories',
    'recommend': 'Show recommended tuned profile for this host',
    'profile': 'Activate specified tuned profile',
    'active': 'Show currently active profile',
    'sources': 'List NTP servers and sync status',
    'port': 'Manage SELinux port labels',
    'fcontext': 'Manage SELinux file context rules',
    '755': 'Owner rwx (7), Group r-x (5), Others r-x (5)',
    '644': 'Owner rw- (6), Group r-- (4), Others r-- (4)',
    '600': 'Owner rw- (6) only — private key/config',
    '2770': 'SetGID (2) + Owner/Group rwx (77), Others none (0)'
  };

  const AUTOCOMPLETE_CMDS = Object.keys(CMD_DICT).concat([
    'echo', 'id', 'whoami', 'uname', 'free', 'history', 'lsblk', 'blkid', 'ip', 'ss', 'journalctl', 'su', 'sudo'
  ]).sort();

  const SUBCOMMAND_HINTS = {
    systemctl: ['enable --now ', 'start ', 'stop ', 'restart ', 'status ', 'is-active ', 'daemon-reload', 'list-timers', '--user daemon-reload', '--user start ', '--user status '],
    dnf: ['install -y ', 'search ', 'repolist', 'config-manager --add-repo ', 'remove ', 'info '],
    dnf5: ['install -y ', 'search ', 'repolist', 'config-manager addrepo ', 'remove '],
    'firewall-cmd': ['--permanent --add-port=', '--permanent --add-service=', '--reload', '--list-all'],
    semanage: ['port -a -t http_port_t -p tcp ', 'fcontext -a -t httpd_sys_content_t ', 'port -l'],
    flatpak: ['remote-add --user --if-not-exists ', 'install --user ', 'list --user'],
    podman: ['ps', 'images', 'run -d ', 'generate systemd '],
    loginctl: ['enable-linger ', 'show-user '],
    'tuned-adm': ['recommend', 'profile ', 'active', 'list'],
    nmcli: ['con show', 'con mod ', 'con up ', 'dev status'],
    hostnamectl: ['set-hostname ', 'status'],
    chronyc: ['sources -v', 'tracking'],
    man: ['vim', 'cd', 'builtins', 'bash', 'nmcli', 'nmtui', 'systemctl', 'semanage', 'firewall-cmd', 'lvextend', 'chmod', 'dnf5', 'podman', 'fstab', '-k ']
  };

  // Detailed RHEL 10 Manual Pages rendered inside xterm.js when user runs `man <topic>`
  const MAN_PAGES = {
    cd: [
      'CD(1P) / BASH_BUILTINS(1)      RHEL 10.0 User Commands',
      '',
      'NAME',
      '    cd - change the shell working directory (Bash shell builtin)',
      '',
      'SYNOPSIS',
      '    cd [-L | [-P [-e]] [-@]] [dir]',
      '',
      'STEP-BY-STEP NAVIGATION REFERENCE',
      '    cd /etc            Move to an ABSOLUTE path (starts with /)',
      '    cd logs            Move to a RELATIVE subfolder inside current dir',
      '    cd ..              Move UP one parent directory',
      '    cd ../..           Move UP two parent directories',
      '    cd ~  (or just cd) Jump straight back to your HOME directory',
      '    cd -               Toggle back to your PREVIOUS working directory',
      '    pwd                Always verify where you landed (Print Working Dir)',
      '',
      'EXAM TIP (WHY `man cd` MENTIONS BUILTINS)',
      '    Because `cd` is built into Bash, also check:  man bash  |  help cd',
      '    Required Companion Man Pages: man 1 bash, man 1 pwd, man 1 ls'
    ],
    vim: [
      'VIM(1)                         RHEL 10.0 General Commands Manual',
      '',
      'NAME',
      '    vim - Vi IMproved, a programmer\'s and sysadmin\'s text editor',
      '',
      'SYNOPSIS',
      '    vim [options] [file ..]   (e.g. vim /etc/fstab  or  vim +10 file)',
      '',
      'THE 4 ESSENTIAL VIM MODES (MEMORIZE FOR EX200!)',
      '    1. NORMAL MODE (Default — press [Esc] anytime to return here)',
      '       h/j/k/l  Move Left/Down/Up/Right    gg / G  Top / Bottom of file',
      '       0 / $    Start / End of line        /word   Search forward (n=next)',
      '       dd       Delete entire line         yy / p  Copy line / Paste below',
      '       u        Undo last change           Ctrl+r  Redo',
      '    2. INSERT MODE (Type text normally)',
      '       i  Insert before cursor   a  Append after cursor   o  New line below',
      '       Press [Esc] when finished typing to return to NORMAL MODE!',
      '    3. VISUAL MODE (Highlight text blocks)',
      '       v  Character select       V  Whole-line select     y=copy, d=delete',
      '    4. COMMAND-LINE MODE (From Normal mode, type colon `:`)',
      '       :w       Save (write) file without quitting',
      '       :q       Quit (only if no unsaved changes)',
      '       :wq      Save AND Quit (also ZZ in Normal mode)',
      '       :q!      Force Quit WITHOUT saving (emergency escape!)',
      '       :set nu  Show line numbers         :%s/old/new/g  Replace all',
      '',
      'REQUIRED COMPANION MAN PAGES & TOOLS',
      '    man 1 vim   |   man 1 vimtutor   |   man 5 fstab   |   man 8 visudo'
    ],
    man: [
      'MAN(1)                         RHEL 10.0 Manual Pager Utils',
      '',
      'NAME',
      '    man - an interface to the system reference manuals',
      '',
      'MANUAL SECTIONS (CRITICAL ON RHCSA EX200)',
      '    1  User commands (cd, ls, vim, chmod, nmcli)',
      '    5  File formats & config syntax (fstab, chrony.conf, sshd_config)',
      '    8  System admin commands (semanage, lvextend, firewall-cmd, visudo)',
      '',
      'ESSENTIAL MAN COMMANDS',
      '    man vim             Open manual for vim (press /word to search, q to quit)',
      '    man 5 fstab         Open Section 5 (file format) for /etc/fstab',
      '    man -k selinux      Search ALL man pages by keyword (same as apropos)',
      '    man -f passwd       Show short 1-line description (same as whatis)'
    ],
    nmcli: [
      'NMCLI(1)                       RHEL 10.0 NetworkManager CLI',
      '',
      'NAME',
      '    nmcli - command-line tool for controlling NetworkManager',
      '',
      'COMMON EX200 COMMANDS',
      '    nmcli con show',
      '    nmcli con mod enp1s0 ipv4.addresses 172.25.250.11/24 ipv4.gateway 172.25.250.254 ipv4.dns 172.25.250.220 ipv4.method manual',
      '    nmcli con up enp1s0',
      '    COMPANION MAN PAGES: man 1 nmtui | man 5 nm-settings | man 1 hostnamectl'
    ],
    nmtui: [
      'NMTUI(1)                       RHEL 10.0 NetworkManager TUI',
      '',
      'NAME',
      '    nmtui - Text User Interface for controlling NetworkManager',
      '',
      'SUBCOMMANDS',
      '    nmtui           Launch full menu (Edit / Activate / Set Hostname)',
      '    nmtui-edit      Jump directly to Edit a connection',
      '    nmtui-connect   Jump directly to Activate a connection',
      '    nmtui-hostname  Jump directly to Set system hostname',
      '    COMPANION MAN PAGES: man 1 nmcli | man 5 nm-settings'
    ],
    systemctl: [
      'SYSTEMCTL(1)                   RHEL 10.0 systemd Manager',
      '    systemctl enable --now <unit>   Start now AND auto-start on boot',
      '    systemctl is-active <unit>      Verify service is running',
      '    systemctl --user daemon-reload  Compile rootless RHEL 10 Quadlets',
      '    COMPANION MAN PAGES: man 5 systemd.unit | man 5 podman-systemd.unit'
    ],
    chmod: [
      'CHMOD(1)                       RHEL 10.0 File Permissions',
      '    chmod 755 file    Owner=rwx(7), Group=r-x(5), Others=r-x(5)',
      '    chmod 2770 dir    SGID(2) + Owner/Group=rwx(77), Others=none(0)',
      '    chmod +x script   Add execute bit to a script'
    ],
    semanage: [
      'SEMANAGE-PORT(8) / SEMANAGE-FCONTEXT(8)   RHEL 10.0 SELinux Policy',
      'NAME',
      '    semanage - SELinux Policy Management tool (persistent across reboots)',
      'EXAM PATTERNS',
      '    semanage port -a -t http_port_t -p tcp 82',
      '    semanage fcontext -a -t httpd_sys_content_t "/web(/.*)?"',
      '    restorecon -Rv /web   (MUST run after fcontext to apply labels!)'
    ],
    setfacl: [
      'SETFACL(1)                     RHEL 10.0 Access Control Lists',
      'NAME',
      '    setfacl - set file access control lists (fine-grained per-user perms)',
      'EXAM PATTERNS',
      '    setfacl -m u:natasha:rw /var/tmp/fstab   Grant natasha rw',
      '    setfacl -m u:harry:- /var/tmp/fstab      Deny harry all access',
      '    getfacl /var/tmp/fstab                   Verify effective ACLs'
    ],
    'firewall-cmd': [
      'FIREWALL-CMD(1)                RHEL 10.0 Firewalld CLI',
      'NAME',
      '    firewall-cmd - firewalld command line client',
      'EXAM PATTERNS (PERSISTENCE TRAP!)',
      '    firewall-cmd --permanent --add-port=82/tcp',
      '    firewall-cmd --permanent --add-service=http',
      '    firewall-cmd --reload    (Activates --permanent rules immediately!)',
      '    firewall-cmd --list-all  (Verify active zone rules)'
    ],
    podman: [
      'PODMAN(1) / PODMAN-SYSTEMD.UNIT(5)   RHEL 10.0 Rootless Quadlets',
      'NAME',
      '    podman - daemonless OCI container engine (Quadlets replace generate systemd)',
      'RHEL 10 QUADLET WORKFLOW',
      '    1. Create ~/.config/containers/systemd/<name>.container',
      '    2. loginctl enable-linger <user>     (Survives logout & reboot!)',
      '    3. systemctl --user daemon-reload    (Compiles .container -> .service)',
      '    4. systemctl --user start <name>.service && podman ps'
    ],
    flatpak: [
      'FLATPAK(1)                     RHEL 10.0 User-Scoped Flatpak',
      'EXAM PATTERNS',
      '    flatpak remote-add --user --if-not-exists extra <url>',
      '    flatpak install --user -y extra codium',
      '    flatpak list --user'
    ],
    lvextend: [
      'LVEXTEND(8)                    RHEL 10.0 LVM Online Resize',
      'EXAM PATTERNS',
      '    lvextend -r -L 152M /dev/myvg/home    (-r resizes filesystem online!)',
      '    lvextend -r -l +100%FREE /dev/vg/lv   (Grow to use all free VG space)',
      '    df -h /home                           (Always verify mounted FS size)'
    ],
    fstab: [
      'FSTAB(5)                       RHEL 10.0 Static Filesystem Table',
      'FORMAT:  <device/UUID>  <mountpoint>  <fstype>  <options>  <dump> <pass>',
      'EXAMPLES',
      '    /dev/myvol/mydatabase  /database  vfat  defaults  0 0',
      '    /dev/vdb2              none       swap  defaults  0 0',
      'CRITICAL EXAM CHECK: Always run `mount -a` and `swapon -a` before rebooting!'
    ]
  };
  MAN_PAGES.builtins = MAN_PAGES.cd;
  MAN_PAGES.bash = MAN_PAGES.cd;
  MAN_PAGES.vi = MAN_PAGES.vim;

  /**
   * Stateful Virtual RHEL 10.0 Filesystem (per terminal session)
   */
  class Rhel10VirtualOS {
    constructor(node = 'node1', user = 'root') {
      this.reset(node, user);
    }

    reset(node = 'node1', user = 'root') {
      this.node = node;
      this.user = user;
      this.cwd = user === 'root' ? '/root' : `/home/${user}`;
      this.dirs = new Set([
        '/', '/root', '/tmp', '/etc', '/etc/systemd', '/etc/systemd/system',
        '/etc/sudoers.d', '/etc/ssh', '/etc/ssh/sshd_config.d', '/etc/yum.repos.d',
        '/etc/containers', '/etc/containers/systemd',
        '/var', '/var/www', '/var/www/html', '/var/log',
        '/home', '/home/devops', '/home/devops/.config', '/home/devops/.config/containers',
        '/home/devops/.config/containers/systemd', '/usr', '/usr/local', '/usr/local/bin'
      ]);
      this.files = {
        '/etc/redhat-release': { content: 'Red Hat Enterprise Linux release 10.0 (Coughlan)\n', mode: '-rw-r--r--', context: 'etc_t' },
        '/etc/hostname': { content: `${node}.domain.example.com\n`, mode: '-rw-r--r--', context: 'hostname_etc_t' },
        '/etc/fstab': { content: 'UUID=a1b2c3d4 / xfs defaults 0 0\n', mode: '-rw-r--r--', context: 'etc_t' },
        '/etc/login.defs': { content: 'PASS_MAX_DAYS\t99999\nPASS_MIN_DAYS\t0\nPASS_WARN_AGE\t7\n', mode: '-rw-r--r--', context: 'etc_t' },
        '/root/.bashrc': { content: '# .bashrc\nalias ll="ls -la"\n', mode: '-rw-r--r--', context: 'admin_home_t' },
        '/root/anaconda-ks.cfg': { content: '# Generated by Anaconda RHEL 10.0\n', mode: '-rw-------', context: 'admin_home_t' },
        '/tmp/deploy.sh': { content: '#!/bin/bash\necho "Deploying RHEL 10 app..."\n', mode: '-rw-r--r--', context: 'user_tmp_t' },
        '/var/www/html/index.html': { content: '<h1>RHEL 10.0 Apache HTTP Server</h1>\n', mode: '-rw-r--r--', context: 'httpd_sys_content_t' }
      };
    }

    resolvePath(raw) {
      if (!raw || raw === '~') return this.user === 'root' ? '/root' : `/home/${this.user}`;
      let p = raw.startsWith('~/')
        ? `${this.user === 'root' ? '/root' : `/home/${this.user}`}/${raw.slice(2)}`
        : raw.startsWith('/') ? raw : `${this.cwd === '/' ? '' : this.cwd}/${raw}`;
      const parts = [];
      for (const seg of p.split('/')) {
        if (!seg || seg === '.') continue;
        if (seg === '..') parts.pop();
        else parts.push(seg);
      }
      return '/' + parts.join('/');
    }

    getPromptShortDir() {
      const home = this.user === 'root' ? '/root' : `/home/${this.user}`;
      if (this.cwd === home) return '~';
      if (this.cwd === '/') return '/';
      return this.cwd.split('/').pop() || '/';
    }

    ensureParentDirs(fullPath) {
      const segs = fullPath.split('/').filter(Boolean);
      let acc = '';
      for (let i = 0; i < segs.length - 1; i++) {
        acc += '/' + segs[i];
        this.dirs.add(acc);
      }
    }

    listDir(targetPath, showAll = false, longFmt = false, showContext = false) {
      const dir = this.resolvePath(targetPath || this.cwd);
      // Single file check
      if (this.files[dir]) {
        const f = this.files[dir];
        if (longFmt) {
          const ctx = showContext ? ` unconfined_u:object_r:${f.context}:s0` : '';
          return `${f.mode}. 1 ${this.user} ${this.user}${ctx} ${String(f.content.length).padStart(4)} Dec  5 08:35 ${ANSI.cyan}${targetPath || dir}${ANSI.reset}`;
        }
        return `${ANSI.cyan}${targetPath || dir}${ANSI.reset}`;
      }
      if (!this.dirs.has(dir)) {
        return `${ANSI.red}ls: cannot access '${targetPath}': No such file or directory${ANSI.reset}`;
      }

      const entries = [];
      const prefix = dir === '/' ? '/' : dir + '/';

      // Immediate child directories
      const seenDirs = new Set();
      for (const d of this.dirs) {
        if (d === dir || !d.startsWith(prefix)) continue;
        const rest = d.slice(prefix.length);
        const child = rest.split('/')[0];
        if (child && !seenDirs.has(child)) {
          seenDirs.add(child);
          if (showAll || !child.startsWith('.')) {
            entries.push({ name: child, isDir: true, mode: 'drwxr-xr-x', size: 64, context: 'default_t' });
          }
        }
      }

      // Immediate child files
      for (const [fpath, meta] of Object.entries(this.files)) {
        if (!fpath.startsWith(prefix)) continue;
        const rest = fpath.slice(prefix.length);
        if (rest.includes('/')) continue;
        if (showAll || !rest.startsWith('.')) {
          entries.push({ name: rest, isDir: false, mode: meta.mode, size: meta.content.length, context: meta.context });
        }
      }

      entries.sort((a, b) => a.name.localeCompare(b.name));
      if (showAll) {
        entries.unshift(
          { name: '.', isDir: true, mode: 'dr-xr-x---', size: 168, context: 'admin_home_t' },
          { name: '..', isDir: true, mode: 'dr-xr-xr-x', size: 235, context: 'root_t' }
        );
      }

      if (!longFmt) {
        return entries.map((e) => e.isDir ? `${ANSI.bold}${ANSI.cyan}${e.name}/${ANSI.reset}` : e.mode.includes('x') ? `${ANSI.green}${e.name}${ANSI.reset}` : e.name).join('  ');
      }

      const lines = [`total ${entries.length * 4}`];
      for (const e of entries) {
        const ctx = showContext ? ` system_u:object_r:${e.context}:s0` : '';
        const nameColored = e.isDir
          ? `${ANSI.bold}${ANSI.cyan}${e.name}${ANSI.reset}`
          : e.mode.includes('x') ? `${ANSI.green}${e.name}${ANSI.reset}` : e.name;
        lines.push(`${e.mode}. 1 root root${ctx} ${String(e.size).padStart(4)} Dec  5 08:35 ${nameColored}`);
      }
      return lines.join('\r\n');
    }

    getCompletions(prefix) {
      const resolvedDir = prefix.includes('/')
        ? this.resolvePath(prefix.slice(0, prefix.lastIndexOf('/') + 1))
        : this.cwd;
      const base = prefix.includes('/') ? prefix.slice(prefix.lastIndexOf('/') + 1) : prefix;
      const dirPrefix = prefix.includes('/') ? prefix.slice(0, prefix.lastIndexOf('/') + 1) : '';
      const scanPrefix = resolvedDir === '/' ? '/' : resolvedDir + '/';

      const matches = new Set();
      for (const d of this.dirs) {
        if (d.startsWith(scanPrefix) && d !== resolvedDir) {
          const child = d.slice(scanPrefix.length).split('/')[0];
          if (child.startsWith(base)) matches.add(dirPrefix + child + '/');
        }
      }
      for (const f of Object.keys(this.files)) {
        if (f.startsWith(scanPrefix)) {
          const child = f.slice(scanPrefix.length);
          if (!child.includes('/') && child.startsWith(base)) matches.add(dirPrefix + child);
        }
      }
      return Array.from(matches).sort();
    }

    executeBuiltin(cmd) {
      const trimmed = cmd.trim();
      const parts = trimmed.split(/\s+/);
      const bin = parts[0];

      if (bin === 'pwd') return `${ANSI.white}${this.cwd}${ANSI.reset}`;
      if (bin === 'man') {
        const arg1 = parts[1] || 'man';
        if (arg1 === '-k' || arg1 === '-f') {
          const kw = (parts[2] || '').toLowerCase();
          const hits = Object.keys(CMD_DICT).filter((k) => !kw || k.includes(kw) || CMD_DICT[k].toLowerCase().includes(kw)).slice(0, 12);
          return `${ANSI.gold}MAN SEARCH (${arg1} ${kw || '*'}):${ANSI.reset}\r\n` +
            hits.map((k) => `  ${ANSI.cyan}${k.padEnd(14)}${ANSI.reset} (1) - ${CMD_DICT[k]}`).join('\r\n');
        }
        const topic = (/^[1-8]$/.test(arg1) && parts[2]) ? parts[2].toLowerCase() : arg1.toLowerCase();
        const page = MAN_PAGES[topic];
        if (page) {
          return page.map((line, i) => {
            if (i === 0) return `${ANSI.bold}${ANSI.gold}${line}${ANSI.reset}`;
            if (/^[A-Z0-9\s\-()]+$/.test(line) && line.trim()) return `${ANSI.bold}${ANSI.cyan}${line}${ANSI.reset}`;
            return `${ANSI.white}${line}${ANSI.reset}`;
          }).join('\r\n');
        }
        if (CMD_DICT[topic]) {
          return `${ANSI.bold}${ANSI.gold}${topic.toUpperCase()}(1) — RHEL 10.0 Manual Summary${ANSI.reset}\r\n  NAME: ${topic} — ${CMD_DICT[topic]}\r\n  TIP: Try 'man cd', 'man vim', 'man man', 'man nmcli', 'man nmtui', or 'man -k <keyword>'.`;
        }
        return `${ANSI.red}No manual entry for ${topic} (try: man cd, man vim, man man, man nmcli, man nmtui)${ANSI.reset}`;
      }
      if (bin === 'vimtutor') {
        return `${ANSI.gold}VIMTUTOR QUICK LAUNCH:${ANSI.reset} Type ${ANSI.cyan}vim /tmp/vimlab/server.conf${ANSI.reset} to open the guided interactive Vim Editor with full Mode & Keystroke controls!`;
      }
      if (bin === 'whoami') return `${ANSI.green}${this.user}${ANSI.reset}`;
      if (bin === 'id') {
        return this.user === 'root'
          ? 'uid=0(root) gid=0(root) groups=0(root) context=unconfined_u:unconfined_r:unconfined_t:s0-s0:c0.c1023'
          : `uid=1001(${this.user}) gid=1001(${this.user}) groups=1001(${this.user}),10(wheel)`;
      }
      if (bin === 'uname') return 'Linux node1.domain.example.com 6.12.0-55.el10.x86_64 #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux';

      if (bin === 'cd') {
        const arg = parts[1] || '~';
        const dest = arg === '-' ? (this.prevCwd || this.cwd) : this.resolvePath(arg);
        if (this.dirs.has(dest)) {
          this.prevCwd = this.cwd;
          this.cwd = dest;
          return arg === '-' ? `${ANSI.cyan}${this.cwd}${ANSI.reset}` : '';
        }
        return `${ANSI.red}bash: cd: ${parts[1]}: No such file or directory${ANSI.reset}`;
      }

      if (bin === 'mkdir') {
        const targets = parts.slice(1).filter((p) => !p.startsWith('-'));
        for (const t of targets) {
          const full = this.resolvePath(t);
          this.ensureParentDirs(full);
          this.dirs.add(full);
        }
        return targets.length ? `${ANSI.green}Created directory: ${targets.join(', ')}${ANSI.reset}` : '';
      }

      if (bin === 'touch') {
        const targets = parts.slice(1).filter((p) => !p.startsWith('-'));
        for (const t of targets) {
          const full = this.resolvePath(t);
          this.ensureParentDirs(full);
          if (!this.files[full]) {
            this.files[full] = { content: '', mode: '-rw-r--r--', context: 'user_tmp_t' };
          }
        }
        return targets.length ? `${ANSI.green}Updated file timestamp: ${targets.join(', ')}${ANSI.reset}` : '';
      }

      if (bin === 'cp') {
        const args = parts.slice(1).filter((p) => !p.startsWith('-'));
        if (args.length >= 2) {
          const src = this.resolvePath(args[0]);
          const dst = this.resolvePath(args[1]);
          this.ensureParentDirs(dst);
          const content = this.files[src]?.content || '';
          this.files[dst] = { content, mode: this.files[src]?.mode || '-rw-r--r--', context: 'user_tmp_t' };
          return `${ANSI.green}Copied ${args[0]} -> ${args[1]}${ANSI.reset}`;
        }
      }

      if (bin === 'chmod') {
        const modeArg = parts[1];
        const targetArg = parts[2];
        if (modeArg && targetArg) {
          const full = this.resolvePath(targetArg);
          this.ensureParentDirs(full);
          if (!this.files[full]) this.files[full] = { content: '', mode: '-rw-r--r--', context: 'user_tmp_t' };
          if (modeArg === '755' || modeArg === '+x' || modeArg === 'u+x') {
            this.files[full].mode = '-rwxr-xr-x';
          } else if (modeArg === '600') {
            this.files[full].mode = '-rw-------';
          } else if (modeArg === '644') {
            this.files[full].mode = '-rw-r--r--';
          }
          return `${ANSI.green}Mode of '${targetArg}' changed to ${modeArg} (${this.files[full].mode})${ANSI.reset}`;
        }
      }

      if (bin === 'ls') {
        const flags = parts.slice(1).filter((p) => p.startsWith('-')).join('');
        const target = parts.slice(1).find((p) => !p.startsWith('-'));
        const showAll = flags.includes('a');
        const longFmt = flags.includes('l');
        const showCtx = flags.includes('Z');
        return this.listDir(target, showAll, longFmt, showCtx);
      }

      if (bin === 'cat') {
        const target = parts[1];
        if (!target) return '';
        const full = this.resolvePath(target);
        if (this.files[full]) {
          return this.files[full].content.replace(/\n$/, '').replace(/\n/g, '\r\n');
        }
        return `${ANSI.red}cat: ${target}: No such file or directory${ANSI.reset}`;
      }

      if (bin === 'echo') {
        const redir = trimmed.match(/^echo\s+(.+?)\s*(>>?)\s*(\S+)$/);
        if (redir) {
          const text = redir[1].replace(/^['"]|['"]$/g, '') + '\n';
          const append = redir[2] === '>>';
          const full = this.resolvePath(redir[3]);
          this.ensureParentDirs(full);
          if (append && this.files[full]) this.files[full].content += text;
          else this.files[full] = { content: text, mode: '-rw-r--r--', context: 'user_tmp_t' };
          return '';
        }
        return parts.slice(1).join(' ').replace(/^['"]|['"]$/g, '');
      }

      return null; // Not handled by virtual FS -> fall through to RHEL 10 service simulator
    }
  }

  /**
   * xterm.js Interactive Terminal Wrapper
   */
  class Rhel10XtermShell {
    constructor(hostEl, options = {}) {
      this.hostEl = hostEl;
      this.decoderEl = options.decoderEl || null;
      this.onExecute = options.onExecute || (() => {});
      this.isExam = Boolean(options.isExam);

      this.os = new Rhel10VirtualOS('node1', 'root');
      this.buffer = '';
      this.cursor = 0;
      this.history = [];
      this.historyIdx = 0;
      this.locked = false;
      this.lockMessage = 'Click "Start Time Trial" above to unlock terminal input.';
      this.hideDecoder = false;

      this.term = null;
      this.fitAddon = null;
      this.resizeObserver = null;

      this.initXterm();
    }

    initXterm() {
      if (!this.hostEl || typeof window.Terminal === 'undefined') return;
      this.hostEl.innerHTML = '';

      this.term = new window.Terminal({
        cursorBlink: true,
        cursorStyle: 'block',
        fontFamily: "'JetBrains Mono', 'Cascadia Code', Consolas, monospace",
        fontSize: 13.5,
        lineHeight: 1.32,
        scrollback: 1500,
        convertEol: true,
        theme: {
          background: '#05080f',
          foreground: '#e2e8f0',
          cursor: '#34d399',
          cursorAccent: '#05080f',
          selectionBackground: 'rgba(56, 189, 248, 0.35)',
          black: '#0f172a',
          red: '#f87171',
          green: '#34d399',
          yellow: '#fbbf24',
          blue: '#60a5fa',
          magenta: '#c084fc',
          cyan: '#38bdf8',
          white: '#f1f5f9',
          brightBlack: '#64748b',
          brightRed: '#ef4444',
          brightGreen: '#10b981',
          brightYellow: '#f59e0b',
          brightBlue: '#93c5fd',
          brightMagenta: '#d8b4fe',
          brightCyan: '#7dd3fc',
          brightWhite: '#ffffff'
        }
      });

      if (window.FitAddon && window.FitAddon.FitAddon) {
        this.fitAddon = new window.FitAddon.FitAddon();
        this.term.loadAddon(this.fitAddon);
      }

      this.term.open(this.hostEl);
      this.fit();

      if (typeof ResizeObserver !== 'undefined') {
        this.resizeObserver = new ResizeObserver(() => this.fit());
        this.resizeObserver.observe(this.hostEl);
      }
      window.addEventListener('resize', () => this.fit());

      // Click anywhere in host focuses xterm
      this.hostEl.addEventListener('mousedown', () => this.focus());

      this.term.onData((data) => this.handleData(data));
    }

    fit() {
      if (!this.fitAddon || !this.term) return;
      try {
        if (this.hostEl.offsetWidth > 40 && this.hostEl.offsetHeight > 40) {
          this.fitAddon.fit();
        }
      } catch (_) {}
    }

    focus() {
      if (this.term) {
        this.fit();
        this.term.focus();
      }
    }

    setLocked(locked, msg) {
      this.locked = Boolean(locked);
      if (msg) this.lockMessage = msg;
    }

    setDecoderHidden(hidden) {
      this.hideDecoder = Boolean(hidden);
      this.updateFlagDecoder();
    }

    getPromptAnsi() {
      const sym = this.os.user === 'root' ? '#' : '$';
      const userCol = this.os.user === 'root' ? ANSI.crimson : ANSI.cyan;
      const dir = this.os.getPromptShortDir();
      return `${ANSI.muted}[${userCol}${ANSI.bold}${this.os.user}${ANSI.reset}${ANSI.muted}@${ANSI.green}${this.os.node}${ANSI.reset} ${ANSI.gold}${dir}${ANSI.muted}]${ANSI.white}${sym}${ANSI.reset} `;
    }

    getPromptPlain() {
      const sym = this.os.user === 'root' ? '#' : '$';
      return `[${this.os.user}@${this.os.node} ${this.os.getPromptShortDir()}]${sym} `;
    }

    resetSession(node = 'node1', user = 'root', bannerLines = []) {
      this.os.reset(node, user);
      this.buffer = '';
      this.cursor = 0;
      if (!this.term) return;
      this.term.reset();
      bannerLines.forEach((entry) => {
        if (typeof entry === 'string') {
          this.writeln(entry, 'info');
        } else {
          this.writeln(entry.text, entry.kind || 'info');
        }
      });
      this.writePrompt();
      this.updateFlagDecoder();
    }

    writePrompt() {
      if (!this.term) return;
      this.term.write(this.getPromptAnsi());
    }

    writeln(text, kind = 'info') {
      if (!this.term || text === undefined || text === null) return;
      const color = kind === 'ok' ? ANSI.green
        : kind === 'err' ? ANSI.red
        : kind === 'cmd' ? ANSI.cyan
        : kind === 'gold' ? ANSI.gold
        : kind === 'dim' ? ANSI.muted
        : ANSI.white;
      const lines = String(text).split(/\r?\n/);
      lines.forEach((line) => {
        this.term.writeln(`${color}${line}${ANSI.reset}`);
      });
    }

    printSystemNote(text, kind = 'ok') {
      if (!this.term) return;
      this.term.write('\r\x1b[2K');
      this.writeln(text, kind);
      this.redrawInputLine();
    }

    redrawInputLine() {
      if (!this.term) return;
      this.term.write('\r\x1b[2K' + this.getPromptAnsi() + this.buffer);
      const back = this.buffer.length - this.cursor;
      if (back > 0) this.term.write(`\x1b[${back}D`);
    }

    insertCommand(cmd) {
      if (this.locked) {
        this.printSystemNote(`! ${this.lockMessage}`, 'gold');
        return;
      }
      this.buffer = cmd;
      this.cursor = cmd.length;
      this.redrawInputLine();
      this.updateFlagDecoder();
      this.focus();
    }

    handleData(data) {
      if (!this.term) return;

      if (this.locked) {
        if (data === '\r' || data.length === 1) {
          this.printSystemNote(`! ${this.lockMessage}`, 'gold');
        }
        return;
      }

      // Handle special escape sequences
      if (data === '\x1b[A') { // Up arrow (history back)
        if (this.historyIdx > 0) {
          this.historyIdx--;
          this.buffer = this.history[this.historyIdx] || '';
          this.cursor = this.buffer.length;
          this.redrawInputLine();
          this.updateFlagDecoder();
        }
        return;
      }
      if (data === '\x1b[B') { // Down arrow (history forward)
        if (this.historyIdx < this.history.length - 1) {
          this.historyIdx++;
          this.buffer = this.history[this.historyIdx] || '';
        } else {
          this.historyIdx = this.history.length;
          this.buffer = '';
        }
        this.cursor = this.buffer.length;
        this.redrawInputLine();
        this.updateFlagDecoder();
        return;
      }
      if (data === '\x1b[D') { // Left arrow
        if (this.cursor > 0) {
          this.cursor--;
          this.term.write('\x1b[D');
        }
        return;
      }
      if (data === '\x1b[C') { // Right arrow
        if (this.cursor < this.buffer.length) {
          this.cursor++;
          this.term.write('\x1b[C');
        }
        return;
      }
      if (data === '\x01' || data === '\x1b[H') { // Ctrl+A / Home
        this.cursor = 0;
        this.redrawInputLine();
        return;
      }
      if (data === '\x05' || data === '\x1b[F') { // Ctrl+E / End
        this.cursor = this.buffer.length;
        this.redrawInputLine();
        return;
      }
      if (data === '\x15') { // Ctrl+U (clear line)
        this.buffer = '';
        this.cursor = 0;
        this.redrawInputLine();
        this.updateFlagDecoder();
        return;
      }
      if (data === '\x03') { // Ctrl+C
        this.term.write('^C\r\n');
        this.buffer = '';
        this.cursor = 0;
        this.writePrompt();
        this.updateFlagDecoder();
        return;
      }
      if (data === '\x0c') { // Ctrl+L (clear screen)
        this.term.clear();
        this.redrawInputLine();
        return;
      }
      if (data === '\t') { // Tab Autocomplete
        this.handleTabComplete();
        return;
      }
      if (data === '\x1b[3~') { // Delete key
        if (this.cursor < this.buffer.length) {
          this.buffer = this.buffer.slice(0, this.cursor) + this.buffer.slice(this.cursor + 1);
          this.redrawInputLine();
          this.updateFlagDecoder();
        }
        return;
      }
      if (data === '\x7f' || data === '\b') { // Backspace
        if (this.cursor > 0) {
          this.buffer = this.buffer.slice(0, this.cursor - 1) + this.buffer.slice(this.cursor);
          this.cursor--;
          this.redrawInputLine();
          this.updateFlagDecoder();
        }
        return;
      }
      if (data === '\r' || data === '\n') { // Enter
        this.term.write('\r\n');
        const cmd = this.buffer.trim();
        this.buffer = '';
        this.cursor = 0;
        if (cmd) {
          this.history.push(cmd);
          this.historyIdx = this.history.length;
          if (cmd === 'clear') {
            this.term.clear();
          } else if (cmd === 'history') {
            this.history.forEach((h, i) => this.writeln(`  ${String(i + 1).padStart(3)}  ${h}`, 'dim'));
          } else {
            this.onExecute(cmd, this);
          }
        }
        this.writePrompt();
        this.updateFlagDecoder();
        return;
      }

      // Ignore unknown escape sequences
      if (data.startsWith('\x1b')) return;

      // Normal printable characters (including multi-char paste)
      const clean = data.replace(/[\r\n]+/g, ' ');
      this.buffer = this.buffer.slice(0, this.cursor) + clean + this.buffer.slice(this.cursor);
      this.cursor += clean.length;
      this.redrawInputLine();
      this.updateFlagDecoder();
    }

    handleTabComplete() {
      const beforeCursor = this.buffer.slice(0, this.cursor);
      const tokens = beforeCursor.split(/\s+/);
      let candidates = [];
      let replaceLen = 0;

      if (tokens.length <= 1) {
        const word = tokens[0] || '';
        replaceLen = word.length;
        candidates = AUTOCOMPLETE_CMDS.filter((c) => c.startsWith(word)).map((c) => c + ' ');
      } else {
        const bin = tokens[0];
        const last = tokens[tokens.length - 1] || '';
        replaceLen = last.length;

        // Subcommand hints first if on token 2
        if (tokens.length === 2 && SUBCOMMAND_HINTS[bin]) {
          candidates = SUBCOMMAND_HINTS[bin].filter((s) => s.startsWith(last));
        }
        // Filesystem path completion
        const fsMatches = this.os.getCompletions(last);
        candidates = Array.from(new Set(candidates.concat(fsMatches)));
      }

      if (candidates.length === 0) return;

      if (candidates.length === 1) {
        const completion = candidates[0];
        this.buffer = beforeCursor.slice(0, beforeCursor.length - replaceLen) + completion + this.buffer.slice(this.cursor);
        this.cursor = beforeCursor.length - replaceLen + completion.length;
        this.redrawInputLine();
        this.updateFlagDecoder();
      } else {
        // Longest common prefix
        let prefix = candidates[0];
        for (const c of candidates) {
          while (!c.startsWith(prefix)) prefix = prefix.slice(0, -1);
        }
        if (prefix.length > replaceLen) {
          this.buffer = beforeCursor.slice(0, beforeCursor.length - replaceLen) + prefix + this.buffer.slice(this.cursor);
          this.cursor = beforeCursor.length - replaceLen + prefix.length;
          this.redrawInputLine();
        } else {
          this.term.write('\r\n');
          this.writeln(candidates.join('   '), 'cyan');
          this.redrawInputLine();
        }
        this.updateFlagDecoder();
      }
    }

    updateFlagDecoder() {
      if (!this.decoderEl) return;
      if (this.hideDecoder) {
        this.decoderEl.classList.add('hidden');
        return;
      }
      this.decoderEl.classList.remove('hidden');

      const trimmed = this.buffer.trim();
      if (!trimmed) {
        this.decoderEl.innerHTML = `<span class="dec-label">LIVE COMMAND DECODER</span><span class="dec-hint">Start typing any Linux command (or press <kbd>Tab</kbd> to autocomplete) — every command &amp; flag will be explained here in plain English.</span>`;
        return;
      }

      const tokens = trimmed.split(/\s+/);
      const bin = tokens[0];
      const pills = [];

      if (CMD_DICT[bin]) {
        pills.push(`<span class="dec-pill dec-cmd"><strong>${bin}</strong>: ${CMD_DICT[bin]}</span>`);
      } else {
        pills.push(`<span class="dec-pill dec-arg"><strong>${bin}</strong>: Command</span>`);
      }

      for (let i = 1; i < Math.min(tokens.length, 6); i++) {
        const tok = tokens[i];
        if (FLAG_DICT[tok]) {
          pills.push(`<span class="dec-pill dec-flag"><strong>${tok}</strong>: ${FLAG_DICT[tok]}</span>`);
        } else if (tok.startsWith('/')) {
          pills.push(`<span class="dec-pill dec-path"><strong>${tok}</strong>: Absolute path</span>`);
        } else if (tok.startsWith('-')) {
          pills.push(`<span class="dec-pill dec-flag"><strong>${tok}</strong>: Option flag</span>`);
        }
      }

      this.decoderEl.innerHTML = `<span class="dec-label">DECODED</span>${pills.join('')}`;
    }
  }

  window.Rhel10XtermShell = Rhel10XtermShell;
  window.Rhel10ANSI = ANSI;
})();
