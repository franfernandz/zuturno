import { createClient } from "@/infra/supabase/server";

type CommerceSearchResult = {
  id: string;
  name: string;
  slug: string;
  city: string | null;
  state: string | null;
  country: string | null;
};

function sanitizeLike(value: string): string {
  return value.replace(/[%_.()]/g, " ").replace(/\s+/g, " ").trim();
}

export async function searchCommerces(
  query: string,
): Promise<CommerceSearchResult[]> {
  const supabase = await createClient();
  const q = sanitizeLike(query);

  if (!q) return [];

  const { data } = await supabase
    .from("commerces")
    .select("id, name, slug, city, state, country")
    .or(
      `name.ilike.%${q}%,city.ilike.%${q}%,state.ilike.%${q}%,country.ilike.%${q}%`,
    )
    .order("name", { ascending: true })
    .limit(20);

  return data ?? [];
}
