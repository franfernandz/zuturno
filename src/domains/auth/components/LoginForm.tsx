"use client";

import { useEffect, useActionState } from "react";
import { useRouter } from "next/navigation";
import { Text } from "@chakra-ui/react";
import { Button } from "@/shared/components/Button";
import { Input } from "@/shared/components/Input";
import { login } from "@/domains/auth/actions/login";

type LoginState = { error: string | null; success?: boolean };

export function LoginForm() {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<LoginState, FormData>(
    login,
    { error: null },
  );

  useEffect(() => {
    if (state?.success) {
      router.push("/dashboard");
    }
  }, [state?.success, router]);

  return (
    <form action={formAction} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      <Input
        label="Correo electrónico"
        name="email"
        type="email"
        placeholder="tu@ejemplo.com"
        required
        autoComplete="email"
      />
      <Input
        label="Contraseña"
        name="password"
        type="password"
        placeholder="Ingresa tu contraseña"
        required
        autoComplete="current-password"
      />
      {state?.error ? (
        <Text color="red.600" fontSize="sm" role="alert">
          {state.error}
        </Text>
      ) : null}
      <Button type="submit" loading={pending} width="full">
        Iniciar sesión
      </Button>
    </form>
  );
}
