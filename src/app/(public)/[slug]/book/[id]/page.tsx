import { notFound } from "next/navigation";
import Link from "next/link";
import { getCommerceBySlug } from "@/domains/commerce/lib/get-commerce";
import { getBookingById } from "@/domains/booking/lib/get-bookings";
import { Box, Heading, Text, Container, Stack, Badge, Button } from "@chakra-ui/react";

type Props = {
  params: Promise<{ slug: string; id: string }>;
};

export default async function BookingConfirmationPage({ params }: Props) {
  const { slug, id } = await params;
  const commerce = await getCommerceBySlug(slug);
  if (!commerce) notFound();

  const booking = await getBookingById(id);
  if (!booking) notFound();

  if (booking.commerce_id !== commerce.id) {
    notFound();
  }

  const start = new Date(booking.start_datetime);
  const end = new Date(booking.end_datetime);

  return (
    <Container maxW="600px" py={12} px={6}>
      <Stack spaceY={6}>
        <Box textAlign="center">
          <Heading size="lg" fontWeight="semibold" color="gray.900">
            ¡Reserva Confirmada!
          </Heading>
          <Text fontSize="sm" color="gray.500" mt={1}>
            Tu cita en {commerce.name}
          </Text>
        </Box>

        <Box
          borderWidth="1px"
          borderRadius="lg"
          p={6}
          spaceY={3}
        >
          <Box display="flex" justifyContent="space-between">
            <Text fontWeight="medium">Servicio</Text>
            <Text>{booking.service.name}</Text>
          </Box>
          <Box display="flex" justifyContent="space-between">
            <Text fontWeight="medium">Profesional</Text>
            <Text>{booking.professional.name}</Text>
          </Box>
          <Box display="flex" justifyContent="space-between">
            <Text fontWeight="medium">Fecha</Text>
            <Text>{start.toLocaleDateString()}</Text>
          </Box>
          <Box display="flex" justifyContent="space-between">
            <Text fontWeight="medium">Hora</Text>
            <Text>
              {start.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} —{" "}
              {end.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </Text>
          </Box>
          <Box display="flex" justifyContent="space-between">
            <Text fontWeight="medium">Nombre</Text>
            <Text>{booking.customer.name}</Text>
          </Box>
          {booking.customer.email && (
            <Box display="flex" justifyContent="space-between">
              <Text fontWeight="medium">Correo electrónico</Text>
              <Text>{booking.customer.email}</Text>
            </Box>
          )}
          {booking.customer.phone && (
            <Box display="flex" justifyContent="space-between">
              <Text fontWeight="medium">Teléfono</Text>
              <Text>{booking.customer.phone}</Text>
            </Box>
          )}
          <Box display="flex" justifyContent="space-between">
            <Text fontWeight="medium">Estado</Text>
            <Badge colorPalette="yellow">pendiente</Badge>
          </Box>
        </Box>

        <Box textAlign="center">
          <Link href={`/${slug}`}>
            <Button variant="outline">Volver a {commerce.name}</Button>
          </Link>
        </Box>
      </Stack>
    </Container>
  );
}
