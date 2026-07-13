"use client";

import { useActionState } from "react";
import {
  Box,
  Text,
  Field,
  Input as ChakraInput,
  Grid,
} from "@chakra-ui/react";
import { Button } from "@/shared/components/Button";
import { Input } from "@/shared/components/Input";
import { saveProfessional } from "@/domains/professionals/actions/save-professional";
import type { ProfessionalWithServiceIds } from "@/domains/professionals/types";
import type { Service } from "@/domains/services/types";

type Props = {
  commerceId: string;
  services: Service[];
  professional?: ProfessionalWithServiceIds;
  onSuccess?: () => void;
};

export function ProfessionalForm({
  commerceId,
  services,
  professional,
  onSuccess,
}: Props) {
  const [state, formAction, pending] = useActionState(
    async (prev: { error: string | null }, formData: FormData) => {
      const result = await saveProfessional(prev, formData);
      if (!result.error && onSuccess) {
        onSuccess();
      }
      return result;
    },
    { error: null as string | null },
  );

  return (
    <form
      action={formAction}
      style={{ display: "flex", flexDirection: "column", gap: "16px" }}
    >
      <input type="hidden" name="commerce_id" value={commerceId} />
      {professional ? (
        <input type="hidden" name="professional_id" value={professional.id} />
      ) : null}

      <Input
        label="Nombre del profesional"
        name="name"
        defaultValue={professional?.name}
        placeholder="ej. María García"
        required
      />
      <Grid gridTemplateColumns="repeat(2, 1fr)" gap={4}>
        <Input
          label="Correo electrónico"
          name="email"
          type="email"
          defaultValue={professional?.email ?? ""}
          placeholder="maria@ejemplo.com"
        />
        <Input
          label="Teléfono"
          name="phone"
          type="tel"
          defaultValue={professional?.phone ?? ""}
          placeholder="+56 9 1234 5678"
        />
      </Grid>
      <Field.Root orientation="vertical">
        <Field.Label htmlFor="category">Categoría</Field.Label>
        <ChakraInput
          id="category"
          name="category"
          defaultValue={professional?.category ?? ""}
          placeholder="ej. Barbero, Estilista, Manicurista"
        />
      </Field.Root>

      {services.length > 0 ? (
        <Field.Root orientation="vertical">
          <Field.Label>Servicios asignados</Field.Label>
          <Box display="flex" flexDir="column" gap={2}>
            {services.map((service) => {
              const checked = professional?.service_ids?.includes(service.id) ?? false;
              return (
                <label
                  key={service.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "8px 12px",
                    border: "1px solid var(--chakra-colors-gray-200)",
                    borderRadius: "8px",
                    cursor: "pointer",
                  }}
                >
                  <input
                    type="checkbox"
                    name="service_ids"
                    value={service.id}
                    defaultChecked={checked}
                    style={{ accentColor: "var(--brand, #18181b)" }}
                  />
                  <Box as="span">{service.name}</Box>
                  <Box as="span" fontSize="xs" color="gray.400" ml={1}>
                    ({service.duration_minutes} min
                    {service.price != null
                      ? ` · $${service.price.toFixed(2)}`
                      : ""}
                    )
                  </Box>
                </label>
              );
            })}
          </Box>
        </Field.Root>
      ) : null}

      {state?.error ? (
        <Text color="red.600" fontSize="sm" role="alert">
          {state.error}
        </Text>
      ) : null}
      <Button type="submit" loading={pending}>
        {professional ? "Actualizar profesional" : "Crear profesional"}
      </Button>
    </form>
  );
}
