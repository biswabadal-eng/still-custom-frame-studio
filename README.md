# Still | Custom Frame Studio

Starter project for a standalone custom photo-frame storefront.

## Included
- Responsive storefront starter
- Product cards and sample frame options
- Instagram and Facebook profile links
- WhatsApp click-to-chat link
- Cloudflare Worker API health endpoint
- Cloudflare static asset configuration

## Before publishing
1. Replace sample products and images with your own licensed product photography.
2. Confirm the Instagram and Facebook profile URLs.
3. Review the WhatsApp number and pre-filled message.
4. Configure your Cloudflare account and deploy using Wrangler.
5. Add D1, R2, customer photo uploads, order management and Cashfree integration in later stages.

Social media feeds are not automatically synced in this starter. Automatic syncing requires a Meta Developer app, approved permissions, account authorization and secure token storage.

## Local development
Install Node.js, then run:

```bash
npm install
npm run dev
```

## Deploy
Authenticate with Cloudflare:

```bash
npx wrangler login
npm run deploy
```

The first deployment may ask you to confirm the Worker name and Cloudflare account.

Never put Cashfree secret keys, Meta access tokens, or other private credentials in `public/` or frontend JavaScript.
