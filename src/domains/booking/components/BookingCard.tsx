"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import type { BookingWithRelations, BookingStatus } from "@/domains/booking/types";
import { Box, Text, Stack, Badge, Button, HStack } from "@chakra-ui/react";
import { CardBox } from "@/shared/components/CardBox";
import { cancelBooking } from "@/domains/booking/actions/cancel-booking";
import { updateBookingStatus } from "@/domains/booking/actions/update-booking-status";

const statusColors: Record<string, string> = {
  pending: "yellow",
  confirmed: "blue",
  in_progress: "green",
  completed: "gray",
  cancelled: "red",
};

const statusLabels: Record<string, string> = {
  pending: "pendiente",
  confirmed: "confirmada",
  in_progress: "en curso",
  completed: "completada",
  cancelled: "cancelada",
};

type Transition = { label: string; status: BookingStatus; color: string };
const transitions: Record<string, Transition[]> = {
  pending: [
    { label: "Confirmar", status: "confirmed", color: "blue" },
  ],
  confirmed: [
    { label: "Iniciar", status: "in_progress", color: "green" },
  ],
  in_progress: [
    { label: "Completar", status: "completed", color: "gray" },
  ],
  completed: [],
  cancelled: [],
};

export function BookingCard({
  booking,
  showActions,
}: {
  booking: BookingWithRelations;
  showActions?: boolean;
}) {
  const router = useRouter();
  const [updateState, updateAction] = useActionState(
    async (prev: { error: string | null }, fd: FormData) => {
      const result = await updateBookingStatus(prev, fd);
      if (!result.error) router.refresh();
      return result;
    },
    { error: null as string | null },
  );
  const [cancelState, cancelAction] = useActionState(
    async (prev: { error: string | null }, fd: FormData) => {
      const result = await cancelBooking(prev, fd);
      if (!result.error) router.refresh();
      return result;
    },
    { error: null as string | null },
  );

  const start = new Date(booking.start_datetime);
  const end = new Date(booking.end_datetime);
  const allowed = transitions[booking.status] ?? [];
  const canCancel = showActions && booking.status !== "cancelled" && booking.status !== "completed";

  return (
    <CardBox p={4}>
      <Stack spaceY={2}>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Text fontWeight="bold">
            {booking.service.name} — {booking.professional.name}
          </Text>
          <Badge colorPalette={statusColors[booking.status] ?? "gray"}>
            {statusLabels[booking.status] ?? booking.status}
          </Badge>
        </Box>

        <Text textStyle="sm" color="fg.muted">
          {start.toLocaleDateString()} {start.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} —{" "}
          {end.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </Text>

        <Text textStyle="sm">
          {booking.customer.name}
          {booking.customer.email ? ` · ${booking.customer.email}` : ""}
          {booking.customer.phone ? ` · ${booking.customer.phone}` : ""}
        </Text>

        {booking.notes && (
          <Text textStyle="sm" fontStyle="italic" color="fg.muted">
            {booking.notes}
          </Text>
        )}

        {showActions && (allowed.length > 0 || canCancel) && (
          <HStack gap={2}>
            {allowed.map((t) => (
              <form key={t.status} action={updateAction}>
                <input type="hidden" name="booking_id" value={booking.id} />
                <input type="hidden" name="status" value={t.status} />
                <Button type="submit" size="sm" colorPalette={t.color}>
                  {t.label}
                </Button>
              </form>
            ))}
            {canCancel && (
              <form action={cancelAction}>
                <input type="hidden" name="booking_id" value={booking.id} />
                <Button
                  type="submit"
                  size="sm"
                  colorPalette="red"
                  variant="outline"
                >
                  Cancelar
                </Button>
              </form>
            )}
          </HStack>
        )}

        {(updateState?.error ?? cancelState?.error) && (
          <Text color="fg.error" textStyle="xs" role="alert">
            {updateState?.error ?? cancelState?.error}
          </Text>
        )}
      </Stack>
    </CardBox>
  );
}
