"use client";

import { useActionState } from "react";
import { Text, Grid } from "@chakra-ui/react";
import { Button } from "@/shared/components/Button";
import { Input } from "@/shared/components/Input";
import { updateLocation } from "@/domains/commerce/actions/update-location";
import type { Commerce } from "@/domains/commerce/types";

type Props = {
  commerce: Commerce;
};

export function LocationForm({ commerce }: Props) {
  const [state, formAction, pending] = useActionState(updateLocation, {
    error: null as string | null,
  });

  return (
    <form action={formAction} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      <Input
        label="Dirección"
        name="address"
        defaultValue={commerce.address ?? ""}
        placeholder="Av. Principal 123"
      />
      <Grid gridTemplateColumns="repeat(2, 1fr)" gap={4}>
        <Input
          label="Ciudad"
          name="city"
          defaultValue={commerce.city ?? ""}
        />
        <Input
          label="Estado"
          name="state"
          defaultValue={commerce.state ?? ""}
        />
      </Grid>
      <Grid gridTemplateColumns="repeat(2, 1fr)" gap={4}>
        <Input
          label="Código postal"
          name="postal_code"
          defaultValue={commerce.postal_code ?? ""}
        />
        <Input
          label="País"
          name="country"
          defaultValue={commerce.country ?? ""}
        />
      </Grid>
      <Grid gridTemplateColumns="repeat(2, 1fr)" gap={4}>
        <Input
          label="Latitud"
          name="latitude"
          type="number"
          step="any"
          defaultValue={commerce.latitude?.toString() ?? ""}
        />
        <Input
          label="Longitud"
          name="longitude"
          type="number"
          step="any"
          defaultValue={commerce.longitude?.toString() ?? ""}
        />
      </Grid>
      {state?.error ? (
        <Text color="red.600" fontSize="sm" role="alert">
          {state.error}
        </Text>
      ) : null}
      <Button type="submit" loading={pending}>
        Guardar ubicación
      </Button>
    </form>
  );
}
