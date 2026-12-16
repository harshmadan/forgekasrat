export default async () =>
  Response.json({
    configured: Boolean(
      process.env.SUPABASE_URL && process.env.SUPABASE_PUBLISHABLE_KEY,
    ),
    supabaseUrl: process.env.SUPABASE_URL ?? null,
    supabaseAnonKey: process.env.SUPABASE_PUBLISHABLE_KEY ?? null,
  });
