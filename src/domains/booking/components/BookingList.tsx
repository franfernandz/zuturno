import type { BookingWithRelations } from "@/domains/booking/types";
import { BookingCard } from "@/domains/booking/components/BookingCard";
import { Stack, Text } from "@chakra-ui/react";

export function BookingList({
  bookings,
  showActions,
}: {
  bookings: BookingWithRelations[];
  showActions?: boolean;
}) {
  if (bookings.length === 0) {
    return (
      <Text color="fg.muted" textAlign="center" py={8}>
        No se encontraron reservas.
      </Text>
    );
  }

  return (
    <Stack spaceY={4}>
      {bookings.map((b) => (
        <BookingCard key={b.id} booking={b} showActions={showActions} />
      ))}
    </Stack>
  );
}
