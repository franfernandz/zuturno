"use client";

import { useActionState } from "react";
import { Box, Text, Field, Input as ChakraInput, Textarea, Grid } from "@chakra-ui/react";
import { Button } from "@/shared/components/Button";
import { Input } from "@/shared/components/Input";
import { saveService } from "@/domains/services/actions/save-service";
import type { Service } from "@/domains/services/types";

type Props = {
  commerceId: string;
  service?: Service;
  onSuccess?: () => void;
};

export function ServiceForm({ commerceId, service, onSuccess }: Props) {
  const [state, formAction, pending] = useActionState(
    async (prev: { error: string | null }, formData: FormData) => {
      const result = await saveService(prev, formData);
      if (!result.error && onSuccess) {
        onSuccess();
      }
      return result;
    },
    { error: null as string | null },
  );

  return (
    <form action={formAction} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      <input type="hidden" name="commerce_id" value={commerceId} />
      {service ? <input type="hidden" name="service_id" value={service.id} /> : null}

      <Input
        label="Nombre del servicio"
        name="name"
        defaultValue={service?.name}
        placeholder="ej. Corte de pelo"
        required
      />
      <Field.Root orientation="vertical">
        <Field.Label htmlFor="description">Descripción</Field.Label>
        <Textarea
          id="description"
          name="description"
          rows={2}
          defaultValue={service?.description ?? ""}
          placeholder="Descripción opcional"
        />
      </Field.Root>
      <Grid gridTemplateColumns="repeat(2, 1fr)" gap={4}>
        <Field.Root orientation="vertical">
          <Field.Label htmlFor="duration_minutes">Duración (minutos)</Field.Label>
          <ChakraInput
            id="duration_minutes"
            name="duration_minutes"
            type="number"
            min={1}
            defaultValue={service?.duration_minutes ?? 30}
            required
          />
        </Field.Root>
        <Field.Root orientation="vertical">
          <Field.Label htmlFor="price">Precio ($)</Field.Label>
          <ChakraInput
            id="price"
            name="price"
            type="number"
            step="0.01"
            min={0}
            defaultValue={service?.price?.toString() ?? ""}
            placeholder="0.00"
          />
        </Field.Root>
      </Grid>
      <Grid gridTemplateColumns="repeat(2, 1fr)" gap={4}>
        <Field.Root orientation="vertical">
          <Field.Label htmlFor="buffer_before_minutes">Margen antes (min)</Field.Label>
          <ChakraInput
            id="buffer_before_minutes"
            name="buffer_before_minutes"
            type="number"
            min={0}
            defaultValue={service?.buffer_before_minutes ?? 0}
          />
        </Field.Root>
        <Field.Root orientation="vertical">
          <Field.Label htmlFor="buffer_after_minutes">Margen después (min)</Field.Label>
          <ChakraInput
            id="buffer_after_minutes"
            name="buffer_after_minutes"
            type="number"
            min={0}
            defaultValue={service?.buffer_after_minutes ?? 0}
          />
        </Field.Root>
      </Grid>
      {state?.error ? (
        <Text color="red.600" fontSize="sm" role="alert">
          {state.error}
        </Text>
      ) : null}
      <Button type="submit" loading={pending}>
        {service ? "Actualizar servicio" : "Crear servicio"}
      </Button>
    </form>
  );
}
