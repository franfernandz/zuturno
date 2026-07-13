import { getCommerceByOwner } from "@/domains/commerce/lib/get-commerce";
import { getBookingsByDateRange } from "@/domains/booking/lib/get-bookings";
import { getBlockedTimesByCommerce } from "@/domains/availability/lib/get-blocked-times";
import Link from "next/link";
import { Box, Heading, Text, HStack } from "@chakra-ui/react";
import { Avatar } from "@/shared/components/Avatar";
import { DashboardGrid } from "./DashboardGrid";

export default async function DashboardPage() {
  const commerce = await getCommerceByOwner();

  if (!commerce) {
    return (
      <Box flex={1} display="flex" flexDir="column" alignItems="center" justifyContent="center" gap={4} py={24} textAlign="center">
        <Heading size="lg" fontWeight="semibold" color="gray.900">
          Bienvenido a Zuturno
        </Heading>
        <Text maxW="sm" fontSize="sm" color="gray.500">
          Crea tu comercio para empezar a gestionar citas en línea.
        </Text>
        <Link
          href="/dashboard/commerce/new"
          style={{
            borderRadius: "8px",
            background: "var(--chakra-colors-gray-900)",
            color: "white",
            padding: "8px 16px",
            fontSize: "14px",
            fontWeight: 500,
          }}
        >
          Crear comercio
        </Link>
      </Box>
    );
  }

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayEnd = new Date(todayStart);
  todayEnd.setDate(todayEnd.getDate() + 1);

  const weekStart = new Date(todayStart);
  const weekDay = weekStart.getDay();
  const diff = weekStart.getDate() - weekDay + (weekDay === 0 ? -6 : 1);
  weekStart.setDate(diff);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 7);

  const todayBookings = await getBookingsByDateRange(commerce.id, todayStart, todayEnd);
  const weekBookings = await getBookingsByDateRange(commerce.id, weekStart, weekEnd);
  const blockedTimes = await getBlockedTimesByCommerce(commerce.id);

  return (
    <Box display="flex" flexDir="column" gap={6}>
      <HStack gap={3}>
        <Avatar name={commerce.name} logoUrl={commerce.logo_url} size={40} />
        <Box>
          <Heading size="lg" fontWeight="semibold" color="gray.900">
            {commerce.name}
          </Heading>
          <Text fontSize="sm" color="gray.500">
            {commerce.slug}
          </Text>
        </Box>
      </HStack>

      <DashboardGrid
        commerceId={commerce.id}
        commerceSlug={commerce.slug}
        todayCount={todayBookings.length}
        weekCount={weekBookings.length}
        blockedCount={blockedTimes.length}
      />
    </Box>
  );
}
