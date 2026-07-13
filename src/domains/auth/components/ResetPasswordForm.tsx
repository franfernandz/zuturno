"use client";

import { useActionState } from "react";
import { Box, Text } from "@chakra-ui/react";
import { Button } from "@/shared/components/Button";
import { Input } from "@/shared/components/Input";
import { requestPasswordReset } from "@/domains/auth/actions/reset-password";

export function ResetPasswordForm() {
  const [state, formAction, pending] = useActionState(
    requestPasswordReset,
    { error: null as string | null, success: false },
  );

  if (state?.success) {
    return (
      <Box bg="green.50" borderWidth={1} borderColor="green.200" px={4} py={3} rounded="lg">
        <Text color="green.800" fontSize="sm">
          Revisa tu correo electrónico para el enlace de restablecimiento.
        </Text>
      </Box>
    );
  }

  return (
    <form action={formAction} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      <Text color="gray.500" fontSize="sm">
        Ingresa tu correo y te enviaremos un enlace de restablecimiento.
      </Text>
      <Input
        label="Correo electrónico"
        name="email"
        type="email"
        placeholder="tu@ejemplo.com"
        required
        autoComplete="email"
      />
      {state?.error ? (
        <Text color="red.600" fontSize="sm" role="alert">
          {state.error}
        </Text>
      ) : null}
      <Button type="submit" loading={pending} width="full">
        Enviar enlace
      </Button>
    </form>
  );
}
