/**
 * Vercel Serverless Function: /api/verify-license
 * Server-side Pro license verification for Gumroad, Lemon Squeezy, and private VIP keys.
 *
 * Configure any of these Environment Variables in Vercel Project Settings:
 *   - GUMROAD_PRODUCT_ID       (e.g. from your Gumroad Product -> Content -> License Keys)
 *   - LEMON_SQUEEZY_STORE_ID   (optional, if using Lemon Squeezy instead of Gumroad)
 *   - PRO_VIP_KEYS             (optional comma-separated secret keys for recruiters/beta testers)
 */

module.exports = async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    return res.status(405).json({ valid: false, error: 'Method not allowed. Use POST.' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (_) { body = {}; }
  }
  const licenseKey = String(body?.licenseKey || '').trim();
  if (!licenseKey || licenseKey.length < 6) {
    return res.status(400).json({ valid: false, error: 'Please enter a valid license key.' });
  }

  // 1. Check private server-side VIP / Recruiter keys (never exposed in client JS)
  const vipList = String(process.env.PRO_VIP_KEYS || '')
    .split(',')
    .map((k) => k.trim().toUpperCase())
    .filter(Boolean);
  if (vipList.includes(licenseKey.toUpperCase())) {
    return res.status(200).json({ valid: true, provider: 'vip', tier: 'pro' });
  }

  // 2. Verify against Gumroad Licenses API (when GUMROAD_PRODUCT_ID is configured)
  const gumroadProductId = String(process.env.GUMROAD_PRODUCT_ID || '').trim();
  if (gumroadProductId) {
    try {
      const form = new URLSearchParams();
      form.append('product_id', gumroadProductId);
      form.append('license_key', licenseKey);
      form.append('increment_uses_count', 'true');

      const resp = await fetch('https://api.gumroad.com/v2/licenses/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: form.toString()
      });
      const data = await resp.json();
      if (resp.ok && data?.success && !data?.purchase?.refunded && !data?.purchase?.chargebacked) {
        return res.status(200).json({
          valid: true,
          provider: 'gumroad',
          tier: 'pro',
          uses: data.uses || 1
        });
      }
    } catch (err) {
      return res.status(502).json({ valid: false, error: 'Gumroad verification temporarily unavailable. Try again shortly.' });
    }
  }

  // 3. Verify against Lemon Squeezy Licenses API (when LEMON_SQUEEZY_STORE_ID is configured)
  const lsStoreId = String(process.env.LEMON_SQUEEZY_STORE_ID || '').trim();
  if (lsStoreId) {
    try {
      const resp = await fetch('https://api.lemonsqueezy.com/v1/licenses/validate', {
        method: 'POST',
        headers: { 'Accept': 'application/json', 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ license_key: licenseKey }).toString()
      });
      const data = await resp.json();
      if (resp.ok && data?.valid && String(data?.meta?.store_id || '') === lsStoreId) {
        return res.status(200).json({
          valid: true,
          provider: 'lemonsqueezy',
          tier: 'pro'
        });
      }
    } catch (err) {
      return res.status(502).json({ valid: false, error: 'Lemon Squeezy verification temporarily unavailable.' });
    }
  }

  // Neither provider matched the key
  if (!gumroadProductId && !lsStoreId && vipList.length === 0) {
    return res.status(503).json({
      valid: false,
      error: 'License verification is not configured yet. Set GUMROAD_PRODUCT_ID, LEMON_SQUEEZY_STORE_ID, or PRO_VIP_KEYS in Vercel.'
    });
  }

  return res.status(401).json({ valid: false, error: 'Invalid or refunded license key.' });
};
