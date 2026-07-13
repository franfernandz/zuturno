"use client";

import { useActionState } from "react";
import { Text, Input as ChakraInput, Field } from "@chakra-ui/react";
import { Button } from "@/shared/components/Button";
import { Input } from "@/shared/components/Input";
import { updateBranding } from "@/domains/commerce/actions/update-branding";
import type { Commerce } from "@/domains/commerce/types";

type Props = {
  commerce: Commerce;
};

export function BrandingForm({ commerce }: Props) {
  const [state, formAction, pending] = useActionState(updateBranding, {
    error: null as string | null,
  });

  return (
    <form action={formAction} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      <Input
        label="URL del logo"
        name="logo_url"
        type="url"
        defaultValue={commerce.logo_url ?? ""}
        placeholder="https://ejemplo.com/logo.png"
      />
      <Field.Root orientation="vertical">
        <Field.Label htmlFor="brand_color">Color de marca</Field.Label>
        <ChakraInput
          id="brand_color"
          name="brand_color"
          type="color"
          defaultValue={commerce.brand_color ?? "#18181b"}
          h={10}
          w="full"
        />
      </Field.Root>
      {state?.error ? (
        <Text color="red.600" fontSize="sm" role="alert">
          {state.error}
        </Text>
      ) : null}
      <Button type="submit" loading={pending}>
        Guardar marca
      </Button>
    </form>
  );
}
