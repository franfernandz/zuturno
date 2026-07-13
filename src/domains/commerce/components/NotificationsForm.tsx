"use client";

import { useActionState } from "react";
import { Text, Checkbox, Box } from "@chakra-ui/react";
import { Button } from "@/shared/components/Button";
import { updateNotifications } from "@/domains/commerce/actions/update-notifications";
import type { Commerce } from "@/domains/commerce/types";

type Props = {
  commerce: Commerce;
};

export function NotificationsForm({ commerce }: Props) {
  const [state, formAction, pending] = useActionState(updateNotifications, {
    error: null as string | null,
  });

  return (
    <form action={formAction} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      <Checkbox.Root
        name="notify_email"
        defaultChecked={commerce.notify_email}
        borderWidth={1}
        borderColor="gray.200"
        px={4}
        py={3}
        rounded="lg"
      >
        <Checkbox.HiddenInput />
        <Checkbox.Control />
        <Checkbox.Label>
          <Box display="flex" flexDir="column">
            <Box as="p" fontWeight="medium" color="gray.900" fontSize="sm">
              Notificaciones por correo
            </Box>
            <Box as="p" color="gray.500" fontSize="xs">
              Recibir notificaciones de reservas por correo
            </Box>
          </Box>
        </Checkbox.Label>
      </Checkbox.Root>
      <Checkbox.Root
        name="notify_sms"
        defaultChecked={commerce.notify_sms}
        borderWidth={1}
        borderColor="gray.200"
        px={4}
        py={3}
        rounded="lg"
      >
        <Checkbox.HiddenInput />
        <Checkbox.Control />
        <Checkbox.Label>
          <Box display="flex" flexDir="column">
            <Box as="p" fontWeight="medium" color="gray.900" fontSize="sm">
              Notificaciones por SMS
            </Box>
            <Box as="p" color="gray.500" fontSize="xs">
              Recibir notificaciones de reservas por SMS
            </Box>
          </Box>
        </Checkbox.Label>
      </Checkbox.Root>
      {state?.error ? (
        <Text color="red.600" fontSize="sm" role="alert">
          {state.error}
        </Text>
      ) : null}
      <Button type="submit" loading={pending}>
        Guardar preferencias
      </Button>
    </form>
  );
}
