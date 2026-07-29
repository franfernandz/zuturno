"use client";

import { useState, useActionState } from "react";
import { Box, Text, Field, Input as ChakraInput, NativeSelect } from "@chakra-ui/react";
import { Button } from "@/shared/components/Button";
import { saveRules } from "@/domains/availability/actions/save-rules";
import type { Professional } from "@/domains/professionals/types";

type Props = {
  professionals: Professional[];
};

const DAYS = [
  { value: 1, short: "Lun" },
  { value: 2, short: "Mar" },
  { value: 3, short: "Mié" },
  { value: 4, short: "Jue" },
  { value: 5, short: "Vie" },
  { value: 6, short: "Sáb" },
  { value: 0, short: "Dom" },
];

const WEEKDAY_ONLY = [1, 2, 3, 4, 5];
const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];

export function WeeklyRulesForm({ professionals }: Props) {
  const [state, formAction, pending] = useActionState(saveRules, {
    error: null as string | null,
  });
  const [selectedDays, setSelectedDays] = useState<number[]>([]);

  const toggleDay = (day: number) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
    );
  };

  const selectPreset = (days: number[]) => {
    setSelectedDays(days);
  };

  const handleSubmit = (formData: FormData) => {
    formData.delete("days");
    for (const day of selectedDays) {
      formData.append("days", day.toString());
    }
    formAction(formData);
  };

  return (
    <form
      action={handleSubmit}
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
        <Field.Label>Días de la semana</Field.Label>
        <Box display="flex" gap={2} flexWrap="wrap">
          {DAYS.map((day) => (
            <button
              key={day.value}
              type="button"
              onClick={() => toggleDay(day.value)}
              style={{
                padding: "6px 12px",
                borderRadius: "6px",
                border: "1px solid",
                borderColor: selectedDays.includes(day.value)
                  ? "var(--brand, #18181b)"
                  : "var(--chakra-colors-gray-200)",
                background: selectedDays.includes(day.value)
                  ? "var(--brand, #18181b)"
                  : "white",
                color: selectedDays.includes(day.value) ? "white" : "gray.700",
                fontSize: "14px",
                fontWeight: 500,
                cursor: "pointer",
                transition: "all 0.15s",
              }}
            >
              {day.short}
            </button>
          ))}
        </Box>
        <Box display="flex" gap={2} mt={1}>
          <button
            type="button"
            onClick={() => selectPreset(WEEKDAY_ONLY)}
            style={{
              padding: "4px 10px",
              borderRadius: "4px",
              border: "1px solid var(--chakra-colors-gray-200)",
              background:
                JSON.stringify(selectedDays.sort()) ===
                JSON.stringify(WEEKDAY_ONLY.sort())
                  ? "var(--brand, #18181b)"
                  : "white",
              color:
                JSON.stringify(selectedDays.sort()) ===
                JSON.stringify(WEEKDAY_ONLY.sort())
                  ? "white"
                  : "gray.500",
              fontSize: "12px",
              cursor: "pointer",
            }}
          >
            Lun-Vie
          </button>
          <button
            type="button"
            onClick={() => selectPreset(ALL_DAYS)}
            style={{
              padding: "4px 10px",
              borderRadius: "4px",
              border: "1px solid var(--chakra-colors-gray-200)",
              background:
                JSON.stringify(selectedDays.sort()) ===
                JSON.stringify(ALL_DAYS.sort())
                  ? "var(--brand, #18181b)"
                  : "white",
              color:
                JSON.stringify(selectedDays.sort()) ===
                JSON.stringify(ALL_DAYS.sort())
                  ? "white"
                  : "gray.500",
              fontSize: "12px",
              cursor: "pointer",
            }}
          >
            Todos
          </button>
        </Box>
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
      <Button type="submit" loading={pending} disabled={selectedDays.length === 0}>
        Agregar horarios
      </Button>
    </form>
  );
}
