import { createClient } from "@supabase/supabase-js";

const DEFAULT_SUPABASE_URL = "https://ihzbnneelnrrvgmrwlkg.supabase.co";
const DEFAULT_SUPABASE_ANON_KEY =
  "sb_publishable_KaoQm4WdW9PC3IImK1zGWg_-FiqYkF1";

function sanitizeEnvValue(raw: string | undefined): string {
  if (typeof raw !== "string") return "";
  let cleaned = raw.trim();
  // Strip accidental surrounding brackets or quotes (even if nested or unbalanced)
  while (
    cleaned.length > 0 &&
    ((cleaned.startsWith("[") && cleaned.endsWith("]")) ||
      (cleaned.startsWith('"') && cleaned.endsWith('"')) ||
      (cleaned.startsWith("'") && cleaned.endsWith("'")))
  ) {
    cleaned = cleaned.slice(1, -1).trim();
  }
  cleaned = cleaned.replace(/^[\[\]"']+|[\[\]"']+$/g, "").trim();
  return cleaned;
}

function isValidHttpUrl(value: string): boolean {
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

const rawEnvUrl = sanitizeEnvValue(import.meta.env.VITE_SUPABASE_URL);
const rawEnvKey =
  sanitizeEnvValue(import.meta.env.VITE_SUPABASE_ANON_KEY) ||
  sanitizeEnvValue(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY);

const supabaseUrl = rawEnvUrl || sanitizeEnvValue(DEFAULT_SUPABASE_URL);
const supabaseAnonKey =
  rawEnvKey || sanitizeEnvValue(DEFAULT_SUPABASE_ANON_KEY);

if (!supabaseUrl || !isValidHttpUrl(supabaseUrl)) {
  console.error(
    `[Zaiqa Supabase] Missing or malformed VITE_SUPABASE_URL: "${supabaseUrl}". Expected a valid https:// Supabase project URL.`
  );
}

if (!supabaseAnonKey || supabaseAnonKey.length < 16) {
  console.error(
    "[Zaiqa Supabase] Missing or malformed VITE_SUPABASE_ANON_KEY. Expected a valid Supabase publishable or anon key."
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
});
