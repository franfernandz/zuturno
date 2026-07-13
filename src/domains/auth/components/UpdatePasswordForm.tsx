"use client";

import { useActionState } from "react";
import { Box, Text } from "@chakra-ui/react";
import { Button } from "@/shared/components/Button";
import { Input } from "@/shared/components/Input";
import { updatePassword } from "@/domains/auth/actions/reset-password";

export function UpdatePasswordForm() {
  const [state, formAction, pending] = useActionState(
    updatePassword,
    { error: null as string | null, success: false },
  );

  if (state?.success) {
    return (
      <Box bg="green.50" borderWidth={1} borderColor="green.200" px={4} py={3} rounded="lg">
        <Text color="green.800" fontSize="sm">
          Contraseña actualizada exitosamente.
        </Text>
      </Box>
    );
  }

  return (
    <form action={formAction} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      <Input
        label="Nueva contraseña"
        name="password"
        type="password"
        placeholder="Ingresa la nueva contraseña"
        required
        autoComplete="new-password"
      />
      {state?.error ? (
        <Text color="red.600" fontSize="sm" role="alert">
          {state.error}
        </Text>
      ) : null}
      <Button type="submit" loading={pending} width="full">
        Actualizar contraseña
      </Button>
    </form>
  );
}
