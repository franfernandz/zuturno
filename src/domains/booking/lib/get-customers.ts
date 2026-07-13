import { createClient } from "@/infra/supabase/server";
import type { Customer } from "@/domains/booking/types";

export async function findCustomerByPhone(
  commerceId: string,
  phone: string,
): Promise<Customer | null> {
  const supabase = await createClient();

  const { data } = await supabase
    .from("customers")
    .select("*")
    .eq("commerce_id", commerceId)
    .eq("phone", phone)
    .maybeSingle();

  return data;
}

export async function findCustomerByEmail(
  commerceId: string,
  email: string,
): Promise<Customer | null> {
  const supabase = await createClient();

  const { data } = await supabase
    .from("customers")
    .select("*")
    .eq("commerce_id", commerceId)
    .eq("email", email)
    .maybeSingle();

  return data;
}

export async function upsertCustomer(
  commerceId: string,
  name: string,
  email?: string | null,
  phone?: string | null,
): Promise<Customer> {
  const supabase = await createClient();

  if (phone) {
    const existing = await findCustomerByPhone(commerceId, phone);
    if (existing) {
      const { data } = await supabase
        .from("customers")
        .update({ name, email: email ?? existing.email })
        .eq("id", existing.id)
        .select("*")
        .single();

      return data ?? existing;
    }
  }

  if (email) {
    const existing = await findCustomerByEmail(commerceId, email);
    if (existing) {
      const { data } = await supabase
        .from("customers")
        .update({ name, phone: phone ?? existing.phone })
        .eq("id", existing.id)
        .select("*")
        .single();

      return data ?? existing;
    }
  }

  const { data } = await supabase
    .from("customers")
    .insert({
      commerce_id: commerceId,
      name,
      email: email ?? null,
      phone: phone ?? null,
    })
    .select("*")
    .single();

  if (!data) throw new Error("Failed to create customer");
  return data;
}
