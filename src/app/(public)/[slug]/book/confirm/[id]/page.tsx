import { notFound } from "next/navigation";
import { getCommerceBySlug } from "@/domains/commerce/lib/get-commerce";
import { getBookingById } from "@/domains/booking/lib/get-bookings";
import { Box, Container } from "@chakra-ui/react";
import { BookingConfirmation } from "@/domains/booking/components/BookingConfirmation";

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

  return (
    <Container maxW="600px" py={12} px={6}>
      <Box>
        <BookingConfirmation booking={booking} commerceSlug={slug} commerceName={commerce.name} />
      </Box>
    </Container>
  );
}
