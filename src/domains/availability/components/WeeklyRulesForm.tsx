"use client";

import { useActionState } from "react";
import {
  Box,
  Text,
  Field,
  Input as ChakraInput,
  NativeSelect,
} from "@chakra-ui/react";
import { Button } from "@/shared/components/Button";
import { saveRule } from "@/domains/availability/actions/save-rule";
import { DAY_FULL_NAMES } from "@/domains/availability/types";
import type { Professional } from "@/domains/professionals/types";

type Props = {
  professionals: Professional[];
};

export function WeeklyRulesForm({ professionals }: Props) {
  const [state, formAction, pending] = useActionState(saveRule, {
    error: null as string | null,
  });

  return (
    <form
      action={formAction}
      style={{ display: "flex", flexDirection: "column", gap: "16px" }}
    >
      <Field.Root orientation="vertical">
        <Field.Label htmlFor="professional_id">Profesional</Field.Label>
        <NativeSelect.Root>
          <NativeSelect.Field
            id="professional_id"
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

      <Field.Root orientation="vertical">
        <Field.Label htmlFor="day_of_week">Día de la semana</Field.Label>
        <NativeSelect.Root>
          <NativeSelect.Field id="day_of_week" name="day_of_week">
            <option value="">Seleccionar día</option>
            {Object.entries(DAY_FULL_NAMES).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </NativeSelect.Field>
        </NativeSelect.Root>
      </Field.Root>

      <Box display="flex" gap={4}>
        <Field.Root orientation="vertical" flex={1}>
          <Field.Label htmlFor="start_time">Hora de inicio</Field.Label>
          <ChakraInput
            id="start_time"
            name="start_time"
            type="time"
            required
          />
        </Field.Root>
        <Field.Root orientation="vertical" flex={1}>
          <Field.Label htmlFor="end_time">Hora de fin</Field.Label>
          <ChakraInput id="end_time" name="end_time" type="time" required />
        </Field.Root>
      </Box>

      {state?.error ? (
        <Text color="red.600" fontSize="sm" role="alert">
          {state.error}
        </Text>
      ) : null}
      <Button type="submit" loading={pending}>
        Agregar horario
      </Button>
    </form>
  );
}
