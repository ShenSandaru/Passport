# Passport — Unsplash Image Proxy (Cloudflare Worker)

A lightweight, standalone Cloudflare Worker that securely proxies destination photo searches to the [Unsplash Search Photos API](https://unsplash.com/documentation#search-photos) for the Passport React Native application.

Your `UNSPLASH_ACCESS_KEY` stays strictly on Cloudflare's servers as an encrypted Worker secret and is **never** included in the Expo app bundle or `EXPO_PUBLIC_*` variables.

---

## Endpoint

`GET /search?query=Japan%20travel%20landscape`

### Normalized JSON Response (compatible with `countryImageService.ts`)

```json
{
  "imageUrl": "https://images.unsplash.com/photo-...?...small",
  "heroImageUrl": "https://images.unsplash.com/photo-...?...regular",
  "photographer": "Photographer Name",
  "photographerUrl": "https://unsplash.com/@photographer?utm_source=passport_travel_app&utm_medium=referral",
  "photoPageUrl": "https://unsplash.com/photos/...?utm_source=passport_travel_app&utm_medium=referral",
  "alt": "Mount Fuji at sunset",
  "provider": "Unsplash"
}
```

- `imageUrl` uses Unsplash's `urls.small` (optimized for country cards).
- `heroImageUrl` uses Unsplash's `urls.regular` (optimized for Country Details hero).
- All image URLs are hotlinked directly from Unsplash's CDN without rehosting or modification, per [Unsplash Hotlinking Guidelines](https://help.unsplash.com/en/articles/2511271-guideline-hotlinking-images).
- Attribution URLs include `utm_source=passport_travel_app&utm_medium=referral`, per [Unsplash Attribution Guidelines](https://help.unsplash.com/en/articles/2511315-guideline-attribution).
- Note: Unsplash Demo apps have a default limit of **50 requests/hour**; Cloudflare edge caching (24h) + client-side memory and 7-day AsyncStorage caching minimize upstream calls.

---

## Prerequisites

1. A free [Cloudflare](https://dash.cloudflare.com/) account.
2. An [Unsplash Developer](https://unsplash.com/developers) application and its **Access Key**.
3. Node.js 18+ installed.

---

## 1. Install Wrangler

Install Cloudflare's CLI globally (or run via `npx wrangler`):

```bash
npm install -g wrangler
```

Authenticate Wrangler with your Cloudflare account:

```bash
wrangler login
```

---

## 2. Configure the Worker

Navigate into the Worker folder:

```bash
cd workers/unsplash-image-proxy
```

Review `wrangler.toml`:

```toml
name = "passport-unsplash-proxy"
main = "src/index.ts"
compatibility_date = "2025-01-01"
```

**Never** place `UNSPLASH_ACCESS_KEY` inside `wrangler.toml`.

---

## 3. Add `UNSPLASH_ACCESS_KEY` as a Cloudflare Secret

```bash
wrangler secret put UNSPLASH_ACCESS_KEY
```

Paste your Unsplash Access Key when prompted.

*(Optional — for local development with `wrangler dev`, create a git-ignored `.dev.vars` file inside `workers/unsplash-image-proxy/` containing `UNSPLASH_ACCESS_KEY=your_access_key_here`.)*

---

## 4. Deploy the Worker

```bash
wrangler deploy
```

Wrangler will print your deployed URL, for example:

```text
https://passport-unsplash-proxy.<your-subdomain>.workers.dev
```

Verify it works:

```bash
curl "https://passport-unsplash-proxy.<your-subdomain>.workers.dev/search?query=Japan%20travel%20landscape"
```

---

## 5. Connect the Expo App

In the root Passport Expo project (`d:\Programming\Passport\Passport`), create or update `.env` (ensure `.env` is in `.gitignore`) with your deployed Worker `/search` URL:

```env
EXPO_PUBLIC_IMAGE_PROXY_URL=https://passport-unsplash-proxy.<your-subdomain>.workers.dev/search
```

Restart Expo with a cleared cache:

```bash
npx expo start --clear
```

> **Security reminder:** Only put the public Worker URL in `EXPO_PUBLIC_IMAGE_PROXY_URL`. Never put `UNSPLASH_ACCESS_KEY` in any `EXPO_PUBLIC_*` variable or commit it to Git.
