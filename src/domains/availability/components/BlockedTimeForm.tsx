"use client";

import { useActionState } from "react";
import { Box, Text, Field, Input as ChakraInput, NativeSelect } from "@chakra-ui/react";
import { Button } from "@/shared/components/Button";
import { saveBlockedTime } from "@/domains/availability/actions/save-blocked-time";
import type { Professional } from "@/domains/professionals/types";

type Props = {
  professionals: Professional[];
};

export function BlockedTimeForm({ professionals }: Props) {
  const [state, formAction, pending] = useActionState(saveBlockedTime, {
    error: null as string | null,
  });

  return (
    <form
      action={formAction}
      style={{ display: "flex", flexDirection: "column", gap: "16px" }}
    >
      <Field.Root orientation="vertical">
        <Field.Label htmlFor="bt_professional_id">Profesional</Field.Label>
        <NativeSelect.Root>
          <NativeSelect.Field
            id="bt_professional_id"
            name="professional_id"
          >
            <option value="">Seleccionar profesional</option>
            {professionals.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </NativeSelect.Field>
        </NativeSelect.Root>
      </Field.Root>

      <Box display="flex" gap={4}>
        <Field.Root orientation="vertical" flex={1}>
          <Field.Label htmlFor="start_datetime">Inicio</Field.Label>
          <ChakraInput
            id="start_datetime"
            name="start_datetime"
            type="datetime-local"
            required
          />
        </Field.Root>
        <Field.Root orientation="vertical" flex={1}>
          <Field.Label htmlFor="end_datetime">Fin</Field.Label>
          <ChakraInput
            id="end_datetime"
            name="end_datetime"
            type="datetime-local"
            required
          />
        </Field.Root>
      </Box>

      <Field.Root orientation="vertical">
        <Field.Label htmlFor="reason">Motivo</Field.Label>
        <ChakraInput
          id="reason"
          name="reason"
          placeholder="ej. Almuerzo, Feriado, Capacitación"
        />
      </Field.Root>

      {state?.error ? (
        <Text color="red.600" fontSize="sm" role="alert">
          {state.error}
        </Text>
      ) : null}
      <Button type="submit" loading={pending}>
        Agregar bloque de tiempo
      </Button>
    </form>
  );
}
