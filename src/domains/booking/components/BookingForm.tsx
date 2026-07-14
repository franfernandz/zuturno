"use client";

import { useActionState } from "react";
import {
  Field,
  Input,
  NativeSelect,
  Stack,
  Text,
} from "@chakra-ui/react";
import { useRouter } from "next/navigation";
import { createBooking } from "@/domains/booking/actions/create-booking";
import { Button } from "@/shared/components/Button";

type PublicBookingFormProps = {
  commerceSlug: string;
  commerceId: string;
  services: { id: string; name: string; duration_minutes: number; price: number | null }[];
  professionals: { id: string; name: string }[];
  preselectedServiceId?: string;
  preselectedProfessionalId?: string;
  preselectedStart?: string;
};

export function BookingForm({
  commerceSlug,
  commerceId,
  services,
  professionals,
  preselectedServiceId,
  preselectedProfessionalId,
  preselectedStart,
}: PublicBookingFormProps) {
  const router = useRouter();

  const [state, formAction, pending] = useActionState(
    async (_prev: { error: string | null; bookingId?: string }, fd: FormData) => {
      fd.set("commerce_id", commerceId);
      const result = await createBooking(_prev, fd);
      if (!result.error && result.bookingId) {
        router.push(`/${commerceSlug}/book/${result.bookingId}`);
      }
      return result;
    },
    { error: null, bookingId: undefined },
  );

  const defaultDatetime = preselectedStart
    ? new Date(preselectedStart).toISOString().slice(0, 16)
    : undefined;

  return (
    <form action={formAction} style={{ maxWidth: "448px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "16px" }}>
      <Stack spaceY={4}>
        <Field.Root required>
          <Field.Label>Servicio</Field.Label>
          <NativeSelect.Root defaultValue={preselectedServiceId ?? ""}>
            <NativeSelect.Field name="service_id">
              <option value="" disabled>
                Selecciona un servicio
              </option>
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.duration_minutes} min
                  {s.price != null ? ` — $${s.price}` : ""})
                </option>
              ))}
            </NativeSelect.Field>
          </NativeSelect.Root>
        </Field.Root>

        <Field.Root required>
          <Field.Label>Profesional</Field.Label>
          <NativeSelect.Root defaultValue={preselectedProfessionalId ?? ""}>
            <NativeSelect.Field name="professional_id">
              <option value="" disabled>
                Selecciona un profesional
              </option>
              {professionals.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </NativeSelect.Field>
          </NativeSelect.Root>
        </Field.Root>

        <Field.Root required>
          <Field.Label>Fecha y Hora</Field.Label>
          <Input
            type="datetime-local"
            name="start_datetime"
            defaultValue={defaultDatetime}
            min={new Date().toISOString().slice(0, 16)}
          />
        </Field.Root>

        <Field.Root required>
          <Field.Label>Tu Nombre</Field.Label>
          <Input name="customer_name" placeholder="Juan Pérez" />
        </Field.Root>

        <Field.Root required>
          <Field.Label>Correo electrónico</Field.Label>
          <Input name="customer_email" type="email" placeholder="juan@ejemplo.com" />
        </Field.Root>

        <Field.Root>
          <Field.Label>Teléfono</Field.Label>
          <Input name="customer_phone" type="tel" placeholder="+56 9 1234 5678" />
        </Field.Root>

        <Field.Root>
          <Field.Label>Notas</Field.Label>
          <Input name="notes" placeholder="¿Alguna solicitud especial?" />
        </Field.Root>
      </Stack>

      {state.error && (
        <Text color="fg.error" textStyle="sm">
          {state.error}
        </Text>
      )}

      <Button type="submit" loading={pending} width="100%">
        Crear Reserva
      </Button>
    </form>
  );
}
