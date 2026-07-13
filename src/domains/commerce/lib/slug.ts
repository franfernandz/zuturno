function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function randomSuffix(): string {
  return Math.random().toString(36).slice(2, 6);
}

export async function generateSlug(name: string): Promise<string> {
  const base = slugify(name);

  const supabase = (await import("@/infra/supabase/server")).createClient();
  const client = await supabase;

  const { data: existing } = await client
    .from("commerces")
    .select("slug")
    .eq("slug", base)
    .maybeSingle();

  if (!existing) return base;

  for (let i = 0; i < 10; i++) {
    const candidate = `${base}-${randomSuffix()}`;
    const { data: taken } = await client
      .from("commerces")
      .select("slug")
      .eq("slug", candidate)
      .maybeSingle();

    if (!taken) return candidate;
  }

  return `${base}-${Date.now()}`;
}
