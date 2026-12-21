# Vishu Das Portfolio

## Windows / Trae

1. Extract the ZIP first. Open Vishu-Portfolio in Trae, where START.cmd and package.json sit together.
2. Install Node.js 22.13+ or 24 LTS if needed. Restart Trae after installing.
3. Double-click START.cmd or run `npm.cmd run dev` in the terminal. Mac/Linux users can run `npm run dev`. No npm install is needed.
4. Open the address printed in the terminal. The default is http://127.0.0.1:3000 and the server picks another port if busy. Keep the terminal open. Ctrl+C stops it.
5. Edit files in public and refresh the page. Restart after changing server code. Live Server and file:// do not run the API.

## Where to edit

- Home in public/index.html, About in public/about/index.html, Contact in public/contact/index.html.
- Work in public/work/index.html. Case studies in public/work/<project>/index.html and branding in public/work/branding/<project>/index.html.
- Styles, fonts, images, GIFs, video and JavaScript are in public. Look for tree.js, sprint.js, lab.js and os.js for the interactive features.
- server.js runs the local preview. api/[kind].js handles the four API routes locally and on Vercel.
- original-cloudflare is a reference copy of the previous platform source. It shares the assets in public, excluding HTML. The original platform's private runtime, bindings and credentials are excluded. Edit the top-level public folder for this version.

## Live data

Default mode forwards requests to the original public portfolio API on vishu-das-scroll-reveal-preview.blackduet32.chatgpt.site. Keep that site public and reachable. An internet connection is required. Local submissions are real and may trigger email. Existing data stays in Supabase. A successful save does not guarantee email delivery. Older sticker files are served by the original Cloudflare site. A 502 or 503 can mean the hosted API is unavailable or blocked.

## GitHub and Vercel

Push the project folder contents including api, public, package.json and vercel.json to a private repository. Import it on Vercel with the folder containing package.json as the root. Use Other, no build command, output public. Deploy and check nested pages and interactions before sharing. Push changes to the production branch for automatic deployments. The original site must remain online for default mode.

## Optional independent backend

Skip this section for the default setup. No production keys, visitor records or private storage are in this archive.

For the existing function, direct mode requires the original matching gateway key. If you already have it, copy .env.example to .env.local, set PORTFOLIO_GATEWAY_KEY and PORTFOLIO_NOTIFICATION_TO to your recipient and restart. Set the same variables in Vercel. Leave PORTFOLIO_FUNCTION_URL empty for the existing project. Never commit .env.local.

For a NEW empty Supabase project only, run supabase/new-project.sql in its SQL editor. This is a minimal compatible schema, not a database backup. The bundled portfolio-live function uses an environment variable for the gateway digest. Generate a long random server secret and its SHA-256 hex digest locally with
```sh
node -e "const c=require('node:crypto');const k=c.randomBytes(32).toString('hex');console.log('Server key',k,'Supabase digest',c.createHash('sha256').update(k).digest('hex'))"
```
Store the key only as PORTFOLIO_GATEWAY_KEY on the Node server. Set GATEWAY_SHA256 to the digest and RESEND_API_KEY to the provider key in Supabase Edge Function secrets. Deploy portfolio-live from the project root using the included supabase/config.toml. The function validates x-gateway itself. Do not overwrite the live function. Set PORTFOLIO_FUNCTION_URL to your new HTTPS function endpoint and PORTFOLIO_NOTIFICATION_TO to your Resend account email. For other recipients configure a verified sender in the function. New uploads are stored in Supabase. Migrate historic R2 images separately before retiring the old site.
