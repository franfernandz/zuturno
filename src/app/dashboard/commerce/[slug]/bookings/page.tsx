import { notFound } from "next/navigation";
import { getCommerceBySlug } from "@/domains/commerce/lib/get-commerce";
import { getBookingsByCommerce } from "@/domains/booking/lib/get-bookings";
import { requireCommerceAccess } from "@/domains/auth/lib/get-user";
import { Box, Heading, Text, Container, Tabs } from "@chakra-ui/react";
import { BookingList } from "@/domains/booking/components/BookingList";

type Props = {
  params: Promise<{ slug: string }>;
};

export default async function DashboardBookingsPage({ params }: Props) {
  const { slug } = await params;
  const commerce = await getCommerceBySlug(slug);
  if (!commerce) notFound();

  await requireCommerceAccess(commerce.id);

  const allBookings = await getBookingsByCommerce(commerce.id);

  const pending = allBookings.filter((b) => b.status === "pending");
  const confirmed = allBookings.filter((b) => b.status === "confirmed");
  const inProgress = allBookings.filter((b) => b.status === "in_progress");
  const completed = allBookings.filter((b) => b.status === "completed");
  const cancelled = allBookings.filter((b) => b.status === "cancelled");

  return (
    <Container maxW="960px">
      <Box mb={6}>
        <Heading size="lg" fontWeight="semibold" color="gray.900">
          Reservas
        </Heading>
        <Text fontSize="sm" color="gray.500" mt={1}>
          Gestiona las citas de {commerce.name}
        </Text>
      </Box>

      <Tabs.Root defaultValue="pending">
        <Tabs.List>
          <Tabs.Trigger value="pending">
            Pendientes ({pending.length})
          </Tabs.Trigger>
          <Tabs.Trigger value="confirmed">
            Confirmadas ({confirmed.length})
          </Tabs.Trigger>
          <Tabs.Trigger value="in_progress">
            En curso ({inProgress.length})
          </Tabs.Trigger>
          <Tabs.Trigger value="completed">
            Completadas ({completed.length})
          </Tabs.Trigger>
          <Tabs.Trigger value="cancelled">
            Canceladas ({cancelled.length})
          </Tabs.Trigger>
          <Tabs.Indicator />
        </Tabs.List>

        <Tabs.Content value="pending">
          <BookingList bookings={pending} showActions />
        </Tabs.Content>
        <Tabs.Content value="confirmed">
          <BookingList bookings={confirmed} showActions />
        </Tabs.Content>
        <Tabs.Content value="in_progress">
          <BookingList bookings={inProgress} showActions />
        </Tabs.Content>
        <Tabs.Content value="completed">
          <BookingList bookings={completed} />
        </Tabs.Content>
        <Tabs.Content value="cancelled">
          <BookingList bookings={cancelled} />
        </Tabs.Content>
      </Tabs.Root>
    </Container>
  );
}
