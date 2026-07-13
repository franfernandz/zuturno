"use client";

import { useActionState } from "react";
import { Text } from "@chakra-ui/react";
import { Button } from "@/shared/components/Button";
import { Input } from "@/shared/components/Input";
import { updateContact } from "@/domains/commerce/actions/update-contact";
import type { Commerce } from "@/domains/commerce/types";

type Props = {
  commerce: Commerce;
};

export function ContactForm({ commerce }: Props) {
  const [state, formAction, pending] = useActionState(updateContact, {
    error: null as string | null,
  });

  return (
    <form action={formAction} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      <Input
        label="Correo de contacto"
        name="contact_email"
        type="email"
        defaultValue={commerce.contact_email ?? ""}
        placeholder="contacto@ejemplo.com"
      />
      <Input
        label="Teléfono de contacto"
        name="contact_phone"
        type="tel"
        defaultValue={commerce.contact_phone ?? ""}
        placeholder="+1 234 567 890"
      />
      <Input
        label="Sitio web"
        name="website"
        type="url"
        defaultValue={commerce.website ?? ""}
        placeholder="https://ejemplo.com"
      />
      {state?.error ? (
        <Text color="red.600" fontSize="sm" role="alert">
          {state.error}
        </Text>
      ) : null}
      <Button type="submit" loading={pending}>
        Guardar contacto
      </Button>
    </form>
  );
}
