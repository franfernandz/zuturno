import { notFound } from "next/navigation";
import { getCommerceBySlug } from "@/domains/commerce/lib/get-commerce";
import { requireCommerceAccess } from "@/domains/auth/lib/get-user";
import { getServicesByCommerce } from "@/domains/services/lib/get-services";
import { getProfessionalsByCommerce } from "@/domains/professionals/lib/get-professionals";
import { getBookingsByDateRange } from "@/domains/booking/lib/get-bookings";
import { Box, Heading, Text, Container } from "@chakra-ui/react";
import { CalendarView } from "@/domains/booking/components/CalendarView";

type Props = {
  params: Promise<{ slug: string }>;
};

export default async function CalendarPage({ params }: Props) {
  const { slug } = await params;
  const commerce = await getCommerceBySlug(slug);
  if (!commerce) notFound();

  await requireCommerceAccess(commerce.id);

  const [services, professionals] = await Promise.all([
    getServicesByCommerce(commerce.id),
    getProfessionalsByCommerce(commerce.id),
  ]);

  const activeServices = services.filter((s) => s.active);
  const activeProfessionals = professionals.filter((p) => p.active);

  const today = new Date();
  const weekStart = new Date(today);
  const day = weekStart.getDay();
  const diff = weekStart.getDate() - day + (day === 0 ? -6 : 1);
  weekStart.setDate(diff);
  weekStart.setHours(0, 0, 0, 0);

  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 6);
  weekEnd.setHours(23, 59, 59, 999);

  const initialBookings = await getBookingsByDateRange(
    commerce.id,
    weekStart,
    weekEnd,
  );

  return (
    <Container maxW="1200px">
      <Box mb={6}>
        <Heading size="lg" fontWeight="semibold" color="gray.900">
          Calendario
        </Heading>
        <Text fontSize="sm" color="gray.500" mt={1}>
          Vista semanal de {commerce.name}
        </Text>
      </Box>

      <CalendarView
        commerceId={commerce.id}
        services={activeServices.map((s) => ({
          id: s.id,
          name: s.name,
          duration_minutes: s.duration_minutes,
        }))}
        professionals={activeProfessionals.map((p) => ({
          id: p.id,
          name: p.name,
        }))}
        initialBookings={initialBookings}
      />
    </Container>
  );
}
