"use client";

import { useActionState } from "react";
import { Field, Input, Stack, Text, Box } from "@chakra-ui/react";
import { useRouter } from "next/navigation";
import { createBooking } from "@/domains/booking/actions/create-booking";
import { Button } from "@/shared/components/Button";
import { BookingProgress } from "@/domains/booking/components/BookingProgress";

type PublicBookingFormProps = {
  commerceSlug: string;
  commerceId: string;
  services: { id: string; name: string; duration_minutes: number; price: number | null }[];
  professionals: { id: string; name: string }[];
  preselectedServiceId?: string;
  preselectedProfessionalId?: string;
  preselectedStart?: string;
};

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  const date = d.toLocaleDateString("es", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const time = d.toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" });
  return `${date} · ${time}`;
}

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
      fd.set("service_id", preselectedServiceId ?? "");
      fd.set("professional_id", preselectedProfessionalId ?? "");
      fd.set("start_datetime", preselectedStart ?? "");
      const result = await createBooking(_prev, fd);
      if (!result.error && result.bookingId) {
        router.push(`/${commerceSlug}/book/confirm/${result.bookingId}`);
      }
      return result;
    },
    { error: null, bookingId: undefined },
  );

  const selectedService = services.find((s) => s.id === preselectedServiceId);
  const selectedProfessional = professionals.find((p) => p.id === preselectedProfessionalId);

  return (
    <Box>
      <BookingProgress
        steps={[
          { label: "Selección", done: true },
          { label: "Tus datos", done: false },
        ]}
        current={1}
      />

      {preselectedStart && (
        <Box
          borderWidth={1}
          borderColor="gray.200"
          rounded="lg"
          p={4}
          mb={6}
          display="flex"
          flexDir="column"
          gap={2}
        >
          <Box display="flex" justifyContent="space-between">
            <Text fontSize="sm" color="gray.500">Servicio</Text>
            <Text fontSize="sm" fontWeight="medium" color="gray.900">
              {selectedService?.name ?? "—"}
              {selectedService?.price != null ? ` · $${selectedService.price}` : ""}
            </Text>
          </Box>
          <Box display="flex" justifyContent="space-between">
            <Text fontSize="sm" color="gray.500">Profesional</Text>
            <Text fontSize="sm" fontWeight="medium" color="gray.900">
              {selectedProfessional?.name ?? "—"}
            </Text>
          </Box>
          <Box display="flex" justifyContent="space-between">
            <Text fontSize="sm" color="gray.500">Horario</Text>
            <Text fontSize="sm" fontWeight="medium" color="gray.900">
              {formatDateTime(preselectedStart)}
            </Text>
          </Box>
          <Box mt={1}>
            <button
              type="button"
              onClick={() => router.push(`/${commerceSlug}`)}
              style={{
                fontSize: "13px",
                color: "var(--brand, #18181b)",
                textDecoration: "underline",
                cursor: "pointer",
                background: "none",
                border: "none",
                padding: 0,
              }}
            >
              Cambiar selección
            </button>
          </Box>
        </Box>
      )}

      <form
        action={formAction}
        style={{ display: "flex", flexDirection: "column", gap: "16px" }}
      >
        <Stack spaceY={4}>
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
    </Box>
  );
}
