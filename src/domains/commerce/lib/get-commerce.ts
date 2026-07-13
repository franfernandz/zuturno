import { createClient } from "@/infra/supabase/server";
import type { Commerce } from "@/domains/commerce/types";

export async function getCommerceByOwner(): Promise<Commerce | null> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("commerces")
    .select("*")
    .eq("owner_user_id", user.id)
    .maybeSingle();

  return data;
}

export async function getCommerceBySlug(
  slug: string,
): Promise<Commerce | null> {
  const supabase = await createClient();

  const { data } = await supabase
    .from("commerces")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  return data;
}

export async function requireCommerceByOwner(): Promise<Commerce> {
  const commerce = await getCommerceByOwner();
  if (!commerce) {
    const { redirect } = await import("next/navigation");
    redirect("/dashboard/commerce/new");
    throw new Error("redirect");
  }
  return commerce;
}
