"use client";

import { useActionState } from "react";
import { Text } from "@chakra-ui/react";
import { Button } from "@/shared/components/Button";
import { Input } from "@/shared/components/Input";
import { updateProfile } from "@/domains/commerce/actions/update-profile";
import type { Commerce } from "@/domains/commerce/types";

type Props = {
  commerce: Commerce;
};

export function ProfileForm({ commerce }: Props) {
  const [state, formAction, pending] = useActionState(updateProfile, {
    error: null as string | null,
  });

  return (
    <form action={formAction} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      <Input
        label="Nombre del comercio"
        name="name"
        defaultValue={commerce.name}
        required
      />
      {state?.error ? (
        <Text color="red.600" fontSize="sm" role="alert">
          {state.error}
        </Text>
      ) : null}
      <Button type="submit" loading={pending}>
        Guardar perfil
      </Button>
    </form>
  );
}
