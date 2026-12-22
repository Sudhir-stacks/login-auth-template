# Reusable Glassmorphism Authentication Template

A clean, general-purpose **Login, Sign Up & Password Reset** template featuring **Nocturnal Botanical Glassmorphism**, ultra-sharp HD typography, a single-screen (`100vh`) no-scroll layout, fluid water ripple/wobble interactions, and real **Supabase Auth** integration ready for GitHub Pages.

## Files
- `index.html` — Semantic HTML5 structure, Supabase JS v2 CDN, inline SVG icons, and all auth views (`Sign In`, `Sign Up`, `Reset Password`, `Check Inbox`, `Create New Password`, `Password Updated`, and logged-in `Dashboard`).
- `style.css` — Color tokens, frosted glass card with layered offset borders, crisp HD text rendering, background-isolated water ripple/wobble animations, and `100vh` single-screen layout.
- `config.js` — Single file to configure `APP_NAME`, `SUPABASE_URL`, and `SUPABASE_ANON_KEY`.
- `script.js` — Supabase Auth integration (`signUp`, `signInWithPassword`, `resetPasswordForEmail`, `updateUser`, `signInWithOAuth`, `signOut`), validation, password strength meter, and ripple physics.
- `SETUP_BACKEND.md` — Step-by-step instructions to connect a free Supabase backend and deploy to GitHub Pages.

## Quick Customization
1. Rename your app in one line inside `index.html` (`<span class="brand-name" id="brand-name">MyApp</span>`) and `config.js` (`APP_NAME`).
2. Add your Supabase URL and `anon` key to `config.js` (see [SETUP_BACKEND.md](./SETUP_BACKEND.md)).
3. Open `index.html` with a local static server or deploy directly to GitHub Pages.
