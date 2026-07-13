export const env = {
  supabase: {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
    anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? "",
  },
  app: {
    url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
    env: process.env.NODE_ENV ?? "development",
  },
  log: {
    level: process.env.LOG_LEVEL ?? "info",
  },
} as const;

function missing(key: string): never {
  throw new Error(`Missing environment variable: ${key}`);
}

export function assertEnv(): void {
  if (!env.supabase.url) missing("NEXT_PUBLIC_SUPABASE_URL");
  if (!env.supabase.anonKey) missing("NEXT_PUBLIC_SUPABASE_ANON_KEY");
  if (!env.supabase.serviceRoleKey) missing("SUPABASE_SERVICE_ROLE_KEY");
}
