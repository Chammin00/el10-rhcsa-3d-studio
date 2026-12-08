# Monetization Setup Guide (5 Minutes to Live \$39 Sales)

Your **RHEL 10 RHCSA (EX200) 3D Quest Studio** is now **100% commercial-safe** (all `CC-BY-NC` assets removed) and wired for **server-verified license keys** via `/api/verify-license` (zero hardcoded bypass codes in client JS).

## Step 1: Create Your Product on Gumroad (Recommended — Free to Start)
1. Go to **https://gumroad.com** -> **New Product** -> **Digital Product**.
2. **Name:** `RHEL 10 RHCSA (EX200) 3D Quest Studio — Lifetime Pro License`
3. **Price:** `\$39` (compare-at `\$79`).
4. Under **Content**, toggle **Generate a unique license key per sale** ON.
5. Copy your **Product ID** (found under Product -> Content -> License Keys) and your **Checkout URL** (e.g. `https://chammin00.gumroad.com/l/rhcsa10-pro`).

*(Optional Alternative: Use **Lemon Squeezy** at https://lemonsqueezy.com and enable License Keys, then copy your Store ID.)*

## Step 2: Set Vercel Environment Variables
In your Vercel Dashboard -> **rhcsa-rhel10-3d-studio** -> **Settings -> Environment Variables**, add:

| Variable Name | Value | Purpose |
| :--- | :--- | :--- |
| `GUMROAD_PRODUCT_ID` | *(Your Gumroad Product ID)* | Validates paid Gumroad keys server-side and rejects refunded keys |
| `LEMON_SQUEEZY_STORE_ID` | *(Optional, if using Lemon Squeezy)* | Validates paid Lemon Squeezy keys server-side |
| `PRO_VIP_KEYS` | e.g. `RECRUITER-2026,CHASE-VIP` | Secret private keys for recruiters, hiring managers, or beta testers (never visible in GitHub) |

## Step 3: Paste Your Checkout URL & Redeploy
1. Open `js/config.js` and replace `checkoutUrlLifetime: 'https://gumroad.com/'` with your exact Gumroad checkout URL.
2. Push to GitHub (`git add . && git commit -m "Enable server-verified Pro licensing" && git push`) — Vercel auto-deploys both the static site and `/api/verify-license`.
