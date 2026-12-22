/**
 * ============================================================================
 * Authentication Template — Backend Configuration (Supabase)
 * ============================================================================
 * Replace the two placeholder values below with your own Supabase project
 * credentials (found in Supabase Dashboard -> Settings -> API).
 *
 * SECURITY NOTE:
 * Only put your public `anon` key here. NEVER paste your `service_role` key
 * into client-side code.
 *
 * See SETUP_BACKEND.md for step-by-step instructions.
 */

const SUPABASE_URL = "https://sxzrisgzvobaefyjqhdz.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_Yk_iftelAmcUzHDrSOFlQQ_Y1INvUo4";

// Optional: override the email confirmation / password reset redirect URL.
// Leave as "" to automatically use the current page URL (recommended for GitHub Pages).
const AUTH_REDIRECT_URL = "";

// Expose configuration cleanly for script.js
window.APP_CONFIG = {
  APP_NAME: "MyApp",
  SUPABASE_URL,
  SUPABASE_ANON_KEY,
  AUTH_REDIRECT_URL,
};
