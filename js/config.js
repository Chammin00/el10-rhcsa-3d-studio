/**
 * Enterprise Linux 10 (EX200) 3D Quest Studio — Commercial Pro Configuration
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
    provider: 'api',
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

// Attach server-verified Gumroad / Lemon Squeezy / VIP activation to the live app
window.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    const app = window.rhel10App;
    if (!app) return;
    app.activateLicenseKey = async function () {
      const input = document.getElementById('license-key-input');
      const msg = document.getElementById('license-msg');
      const btn = document.getElementById('btn-activate-key');
      const key = (input?.value || '').trim();
      if (!key) {
        if (msg) { msg.textContent = 'Enter your Pro license key from Gumroad.'; msg.className = 'lic-msg err'; }
        return;
      }
      if (btn) btn.disabled = true;
      if (msg) { msg.textContent = 'Verifying license key with Gumroad...'; msg.className = 'lic-msg'; }
      try {
        const resp = await fetch('/api/verify-license', {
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
          if (msg) { msg.textContent = 'Pro Vault unlocked! All wings & the full EX200 Exam are active.'; msg.className = 'lic-msg ok'; }
          setTimeout(() => document.getElementById('upgrade-modal')?.classList.add('hidden'), 900);
        } else if (msg) {
          msg.textContent = data.error || 'Invalid license key. Check your Gumroad receipt.';
          msg.className = 'lic-msg err';
        }
      } catch (_) {
        if (msg) { msg.textContent = 'Unable to reach license server. Try again shortly.'; msg.className = 'lic-msg err'; }
      } finally {
        if (btn) btn.disabled = false;
      }
    };
  }, 50);
});
