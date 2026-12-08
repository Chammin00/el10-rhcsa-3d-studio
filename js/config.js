/**
 * Enterprise Linux 10 (EX200) 3D Quest Studio — Open-Source Configuration
 * 100% Free & Open-Access: All 4 Wings, 10-Module Lecture Hall, and 300-Point Practice Exam unlocked.
 */
window.STUDIO_CONFIG = {
  brandName: 'ANTIGRAVITY LABS',
  productTitle: 'RHEL 10 RHCSA (EX200) 3D Quest Studio',
  osRelease: 'Red Hat Enterprise Linux 10.0 (Coughlan)',
  kernelVersion: '6.12.0-55.el10.x86_64',
  version: '2.1.0',
  openAccessPortfolio: false,

  pricing: {
    lifetimePrice: '$39',
    lifetimeCompareAt: '$79',
    allAccessPrice: '$19/mo',
    checkoutUrlLifetime: 'https://gumroad.com/l/wsfeu',
    checkoutUrlAllAccess: 'https://gumroad.com/l/wsfeu'
  },
  licensing: {
    provider: 'api', // Verified server-side via Vercel /api/verify-license (Gumroad / Lemon Squeezy / VIP)
    verifyEndpoint: '/api/verify-license'
  },
  freeQuestIds: [
    'beg-nav-files',
    'beg-cd-vim-man',
    'beg-create-manage',
    'beg-permissions',
    'beg-dnf-basics',
    'beg-systemctl-basics',
    'rhel10-dnf5-repos',
    'rhel10-nmcli-static',
    'rhel10-lvm-create',
    'rhel10-selinux-port82',
    'rhel10-podman-quadlet'
  ],

  ranks: [
    { minXp: 0,    title: 'Linux Newcomer',         badge: 'LVL 1' },
    { minXp: 400,  title: 'RHEL 10 Apprentice',     badge: 'LVL 2' },
    { minXp: 1000, title: 'Systems Administrator',  badge: 'LVL 3' },
    { minXp: 1900, title: 'Adept Linux Engineer',   badge: 'LVL 4' },
    { minXp: 3000, title: 'RHCSA EX200 Candidate',  badge: 'LVL 5' },
    { minXp: 4500, title: 'RHEL 10 Vault Architect', badge: 'MAX' }
  ]
};
