"use client";

import { useFormStatus } from "react-dom";
import { Button } from "@/shared/components/Button";
import { logout } from "@/domains/auth/actions/logout";

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button
      variant="ghost"
      size="sm"
      type="submit"
      loading={pending}
      width="full"
      justifyContent="flex-start"
    >
      Cerrar sesión
    </Button>
  );
}

export function LogoutButton() {
  return (
    <form action={logout}>
      <SubmitButton />
    </form>
  );
}
