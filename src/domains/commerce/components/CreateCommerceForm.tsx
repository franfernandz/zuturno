"use client";

import { useActionState } from "react";
import { Text } from "@chakra-ui/react";
import { Button } from "@/shared/components/Button";
import { Input } from "@/shared/components/Input";
import { createCommerce } from "@/domains/commerce/actions/create-commerce";

export function CreateCommerceForm() {
  const [state, formAction, pending] = useActionState(createCommerce, {
    error: null as string | null,
  });

  return (
    <form action={formAction} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      <Input
        label="Nombre del comercio"
        name="name"
        placeholder="ej. Barbería Centro"
        required
        autoComplete="off"
      />
      {state?.error ? (
        <Text color="red.600" fontSize="sm" role="alert">
          {state.error}
        </Text>
      ) : null}
      <Button type="submit" loading={pending} width="full">
        Crear comercio
      </Button>
    </form>
  );
}
