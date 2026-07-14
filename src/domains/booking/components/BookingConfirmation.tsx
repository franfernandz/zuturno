"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { Box, Text, Badge, HStack } from "@chakra-ui/react";
import { Button } from "@/shared/components/Button";
import { publicCancelBooking } from "@/domains/booking/actions/public-cancel-booking";
import { publicConfirmBooking } from "@/domains/booking/actions/public-confirm-booking";
import type { BookingWithRelations } from "@/domains/booking/types";

const STATUS_LABELS: Record<string, string> = {
  pending: "Pendiente",
  confirmed: "Confirmada",
  in_progress: "En curso",
  completed: "Completada",
  cancelled: "Cancelada",
};

const STATUS_COLORS: Record<string, string> = {
  pending: "yellow",
  confirmed: "blue",
  in_progress: "green",
  completed: "gray",
  cancelled: "red",
};

export function BookingConfirmation({
  booking,
  commerceSlug,
}: {
  booking: BookingWithRelations;
  commerceSlug: string;
}) {
  const router = useRouter();
  const start = new Date(booking.start_datetime);
  const end = new Date(booking.end_datetime);

  const [confirmState, confirmAction, confirmPending] = useActionState(
    async (prev: { error: string | null }, fd: FormData) => {
      const result = await publicConfirmBooking(prev, fd);
      if (!result.error) router.refresh();
      return result;
    },
    { error: null as string | null },
  );

  const [cancelState, cancelAction, cancelPending] = useActionState(
    async (prev: { error: string | null }, fd: FormData) => {
      const result = await publicCancelBooking(prev, fd);
      if (!result.error) router.refresh();
      return result;
    },
    { error: null as string | null },
  );

  const canConfirm = booking.status === "pending";
  const canCancel = booking.status !== "cancelled" && booking.status !== "completed";

  return (
    <Box>
      <Box textAlign="center" mb={6}>
        <Text fontSize="2xl" fontWeight="semibold" color="gray.900">
          Confirmación de Reserva
        </Text>
        <Text fontSize="sm" color="gray.500" mt={1}>
          {booking.service?.name ?? "Servicio"} — {booking.professional?.name ?? "Profesional"}
        </Text>
      </Box>

      <Box
        borderWidth={1}
        borderColor="gray.200"
        rounded="lg"
        p={6}
        display="flex"
        flexDir="column"
        gap={3}
      >
        <Box display="flex" justifyContent="space-between">
          <Text fontWeight="medium" color="gray.700">Servicio</Text>
          <Text color="gray.900">{booking.service?.name ?? "Servicio"}</Text>
        </Box>
        <Box display="flex" justifyContent="space-between">
          <Text fontWeight="medium" color="gray.700">Fecha</Text>
          <Text color="gray.900">
            {start.toLocaleDateString("es", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </Text>
        </Box>
        <Box display="flex" justifyContent="space-between">
          <Text fontWeight="medium" color="gray.700">Horario</Text>
          <Text color="gray.900">
            {start.toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" })} —{" "}
            {end.toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" })}
          </Text>
        </Box>
        <Box display="flex" justifyContent="space-between">
          <Text fontWeight="medium" color="gray.700">Cliente</Text>
          <Text color="gray.900">{booking.customer?.name ?? "Cliente"}</Text>
        </Box>
        {booking.customer.email && (
          <Box display="flex" justifyContent="space-between">
            <Text fontWeight="medium" color="gray.700">Correo</Text>
            <Text color="gray.900">{booking.customer.email}</Text>
          </Box>
        )}
        {booking.customer.phone && (
          <Box display="flex" justifyContent="space-between">
            <Text fontWeight="medium" color="gray.700">Teléfono</Text>
            <Text color="gray.900">{booking.customer.phone}</Text>
          </Box>
        )}
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Text fontWeight="medium" color="gray.700">Estado</Text>
          <Badge colorPalette={STATUS_COLORS[booking.status] ?? "gray"}>
            {STATUS_LABELS[booking.status] ?? booking.status}
          </Badge>
        </Box>
      </Box>

      {booking.status === "pending" && (
        <Box mt={4} p={4} bg="blue.50" rounded="lg" textAlign="center">
          <Text fontSize="sm" color="blue.800" mb={2}>
            Tu reserva está pendiente de confirmación.
          </Text>
        </Box>
      )}

      {(canConfirm || canCancel) && (
        <HStack gap={3} mt={6} justify="center">
          {canConfirm && (
            <form action={confirmAction}>
              <input type="hidden" name="booking_id" value={booking.id} />
              <Button type="submit" loading={confirmPending}>
                Confirmar Reserva
              </Button>
            </form>
          )}
          {canCancel && (
            <form action={cancelAction}>
              <input type="hidden" name="booking_id" value={booking.id} />
              <Button
                type="submit"
                variant="danger"
                loading={cancelPending}
              >
                Cancelar Reserva
              </Button>
            </form>
          )}
        </HStack>
      )}

      {(confirmState?.error ?? cancelState?.error) && (
        <Text color="red.600" fontSize="sm" mt={3} textAlign="center" role="alert">
          {confirmState?.error ?? cancelState?.error}
        </Text>
      )}

      <Box textAlign="center" mt={6}>
        <Button
          variant="ghost"
          onClick={() => router.push(`/${commerceSlug}`)}
        >
          Volver a {booking.service?.name ?? "la reserva"}
        </Button>
      </Box>
    </Box>
  );
}
