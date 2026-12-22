# Supabase Backend Setup Guide

This template uses **Supabase Auth** (100% free tier, GitHub Pages compatible, no backend server required). Passwords are hashed and stored securely by Supabase — **never** in plain text or custom tables.

---

## 1. Create a Free Supabase Project
1. Go to [https://supabase.com](https://supabase.com) and click **Start your project**.
2. Sign in with GitHub or email.
3. Click **New Project**, choose a name (e.g. `my-app-auth`), set a strong database password, pick a region close to your users, and click **Create new project**.
4. Wait ~1–2 minutes for provisioning to finish.

## 2. Copy Your Project URL & Anon Key
1. In your Supabase dashboard, open **Project Settings** (gear icon, bottom left) → **API**.
2. Copy:
   - **Project URL** (looks like `https://abcdefghijklm.supabase.co`)
   - **`anon` `public` key** (a long JWT string under *Project API keys*)

> **Security Tip:** Never use the `service_role` key in frontend files. Only the public `anon` key belongs in `config.js`.

## 3. Paste Credentials into `config.js`
Open [`config.js`](./config.js) and replace the placeholders:

```js
const SUPABASE_URL = "https://YOUR-PROJECT-ID.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6...";
```

You can also customize the display name in one line:
```js
APP_NAME: "MyApp",
```
*(And update the `<span id="brand-name">` line in `index.html` for instant static rendering.)*

## 4. Configure Redirect URLs (Localhost & GitHub Pages)
1. In Supabase, go to **Authentication** → **URL Configuration**.
2. Set **Site URL** to your live URL (e.g. `https://username.github.io/your-repo/`).
3. Under **Redirect URLs**, add:
   - `http://localhost:5500/` (for local testing)
   - `https://username.github.io/your-repo/` (for GitHub Pages)
4. Click **Save**.

This ensures both **Email Confirmation** links and **Forgot Password** reset links redirect straight back to your page.

## 5. View Registered Users
1. Go to **Authentication** → **Users** in your Supabase dashboard.
2. Every user who signs up via **Create Account** appears there with their email, sign-in method, creation date, verification status, and `full_name` stored inside their user metadata.

## 6. Optional: Disable Email Confirmation for Quick Testing
- By default, Supabase asks new users to click a confirmation email before signing in.
- To test instant login/signup right away, go to **Authentication** → **Providers** → **Email** and toggle off **Confirm email** (re-enable it before launching to production).

## 7. Optional: Enable Google or Apple Account Picker (OAuth)
- Go to **Authentication** → **Providers**.
- Enable **Google** and/or **Apple** and paste the provider's OAuth Client ID & Secret.
- The **Google** button sends `prompt: "select_account"` so Google's official account chooser displays every Google ID logged into the browser.
- The **Apple** button sends `prompt: "login"` so Apple's official Sign in with Apple dialog prompts the user to choose their Apple ID.

## 8. Deploy to GitHub Pages
1. Push `index.html`, `style.css`, `script.js`, and `config.js` to a GitHub repository.
2. Open **Settings** → **Pages** → select branch `main` and folder `/ (root)` → **Save**.
3. Your live authentication page will be served over HTTPS within ~1 minute.
