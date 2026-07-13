import { createClient } from "@/infra/supabase/server";
import { notFound } from "next/navigation";

export async function getUser() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export async function requireUser() {
  const user = await getUser();
  if (!user) {
    const { redirect } = await import("next/navigation");
    redirect("/login");
    throw new Error("redirect");
  }
  return user;
}

export async function requireCommerceAccess(commerceId: string) {
  const user = await requireUser();

  const supabase = await createClient();
  const { data: commerce } = await supabase
    .from("commerces")
    .select("id")
    .eq("id", commerceId)
    .eq("owner_user_id", user.id)
    .maybeSingle();

  if (!commerce) {
    notFound();
  }
}
