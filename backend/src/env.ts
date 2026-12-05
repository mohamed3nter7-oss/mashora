// Server-only configuration. None of these values may ever reach the browser.

function read(name: string): string {
  return (process.env[name] ?? "").trim();
}

export const env = {
  get PORT(): number {
    return Number(read("PORT") || 4000);
  },
  get SUPABASE_URL(): string {
    return read("SUPABASE_URL").replace(/\/+$/, "");
  },
  get SUPABASE_SERVICE_ROLE_KEY(): string {
    return read("SUPABASE_SERVICE_ROLE_KEY");
  },
  /** e.g. https://<workspace>.app.n8n.cloud/webhook (no trailing slash) */
  get N8N_WEBHOOK_BASE_URL(): string {
    return read("N8N_WEBHOOK_BASE_URL").replace(/\/+$/, "");
  },
  /** Value of the X-Mashoora-Secret header expected by every n8n webhook. */
  get MASHOORA_WEBHOOK_SECRET(): string {
    return read("MASHOORA_WEBHOOK_SECRET");
  },
  /** Comma-separated list of allowed browser origins. */
  get APP_ORIGINS(): string[] {
    return (read("APP_ORIGIN") || "http://localhost:5173")
      .split(",")
      .map((o) => o.trim().replace(/\/+$/, ""))
      .filter(Boolean);
  },
};

export const MAX_FILE_BYTES = 50 * 1024 * 1024; // FR-B1 / P9: 50 MB per file
export const SIGNED_URL_SECONDS = 300;
export const N8N_TIMEOUT_MS = 8000;

export function supabaseConfigured(): boolean {
  return Boolean(env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY);
}

export function n8nConfigured(): boolean {
  return Boolean(env.N8N_WEBHOOK_BASE_URL && env.MASHOORA_WEBHOOK_SECRET);
}

export function missingConfig(): string[] {
  const missing: string[] = [];
  if (!env.SUPABASE_URL) missing.push("SUPABASE_URL");
  if (!env.SUPABASE_SERVICE_ROLE_KEY) missing.push("SUPABASE_SERVICE_ROLE_KEY");
  if (!env.N8N_WEBHOOK_BASE_URL) missing.push("N8N_WEBHOOK_BASE_URL");
  if (!env.MASHOORA_WEBHOOK_SECRET) missing.push("MASHOORA_WEBHOOK_SECRET");
  return missing;
}
