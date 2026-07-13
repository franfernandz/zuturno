"use client";

import { useActionState, useEffect, useRef } from "react";
import {
  Box,
  Field,
  NativeSelect,
  Input,
  Text,
} from "@chakra-ui/react";
import { Button } from "@/shared/components/Button";
import { exportBookings } from "@/domains/exports/actions/export-bookings";

type Props = {
  commerceId: string;
  commerceSlug: string;
  professionals: { id: string; name: string }[];
  services: { id: string; name: string }[];
};

function getDateRangePreset(preset: string): { start: string; end: string } {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();

  switch (preset) {
    case "this_week": {
      const day = now.getDay();
      const diff = day === 0 ? 6 : day - 1;
      const monday = new Date(now);
      monday.setDate(now.getDate() - diff);
      monday.setHours(0, 0, 0, 0);
      const sunday = new Date(monday);
      sunday.setDate(monday.getDate() + 6);
      return { start: monday.toISOString().slice(0, 10), end: sunday.toISOString().slice(0, 10) };
    }
    case "this_month":
      return {
        start: new Date(year, month, 1).toISOString().slice(0, 10),
        end: new Date(year, month + 1, 0).toISOString().slice(0, 10),
      };
    case "last_month":
      return {
        start: new Date(year, month - 1, 1).toISOString().slice(0, 10),
        end: new Date(year, month, 0).toISOString().slice(0, 10),
      };
    default:
      return { start: "", end: "" };
  }
}

export function ExportForm({ commerceId, commerceSlug, professionals, services }: Props) {
  const [state, formAction, pending] = useActionState(exportBookings, {
    error: null,
    base64: null,
    filename: null,
    count: 0,
  });

  const startRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (state.base64 && state.filename) {
      const link = document.createElement("a");
      link.href = `data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,${state.base64}`;
      link.download = state.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }, [state.base64, state.filename]);

  function applyPreset(preset: string) {
    const range = getDateRangePreset(preset);
    if (startRef.current) startRef.current.value = range.start;
    if (endRef.current) endRef.current.value = range.end;
  }

  return (
    <Box>
      <form action={formAction}>
        <input type="hidden" name="commerce_id" value={commerceId} />
        <input type="hidden" name="slug" value={commerceSlug} />

        <Box mb={4}>
          <Text fontSize="sm" fontWeight="medium" mb={2}>
            Selección rápida
          </Text>
          <Box display="flex" gap={2} flexWrap="wrap">
            {[
              { value: "this_week", label: "Esta semana" },
              { value: "this_month", label: "Este mes" },
              { value: "last_month", label: "Mes pasado" },
            ].map((preset) => (
              <Button
                key={preset.value}
                size="sm"
                variant="secondary"
                type="button"
                onClick={() => applyPreset(preset.value)}
              >
                {preset.label}
              </Button>
            ))}
          </Box>
        </Box>

        <Box display="flex" gap={4} mb={4} flexWrap="wrap">
          <Field.Root required>
            <Field.Label>Desde</Field.Label>
            <Input type="date" name="start_date" size="sm" ref={startRef} />
          </Field.Root>
          <Field.Root required>
            <Field.Label>Hasta</Field.Label>
            <Input type="date" name="end_date" size="sm" ref={endRef} />
          </Field.Root>
        </Box>

        <Box display="flex" gap={4} mb={6} flexWrap="wrap">
          <Field.Root>
            <Field.Label>Estado</Field.Label>
            <NativeSelect.Root size="sm">
              <NativeSelect.Field name="status">
                <option value="">Todos los estados</option>
                <option value="pending">Pendiente</option>
                <option value="confirmed">Confirmada</option>
                <option value="in_progress">En curso</option>
                <option value="completed">Completada</option>
                <option value="cancelled">Cancelada</option>
              </NativeSelect.Field>
            </NativeSelect.Root>
          </Field.Root>

          <Field.Root>
            <Field.Label>Profesional</Field.Label>
            <NativeSelect.Root size="sm">
              <NativeSelect.Field name="professional_id">
                <option value="">Todos los profesionales</option>
                {professionals.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </NativeSelect.Field>
            </NativeSelect.Root>
          </Field.Root>

          <Field.Root>
            <Field.Label>Servicio</Field.Label>
            <NativeSelect.Root size="sm">
              <NativeSelect.Field name="service_id">
                <option value="">Todos los servicios</option>
                {services.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </NativeSelect.Field>
            </NativeSelect.Root>
          </Field.Root>
        </Box>

        {state.error && (
          <Text color="red.500" fontSize="sm" mb={3}>{state.error}</Text>
        )}

        {state.count > 0 && !pending && (
          <Text color="green.600" fontSize="sm" mb={3}>
            {state.count} reservas exportadas. La descarga debería comenzar automáticamente.
          </Text>
        )}

        <Button type="submit" loading={pending}>
          Descargar XLSX
        </Button>
      </form>
    </Box>
  );
}
