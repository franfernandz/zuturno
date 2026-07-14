import { notFound } from "next/navigation";
import { getCommerceBySlug } from "@/domains/commerce/lib/get-commerce";
import { getServicesByCommerce } from "@/domains/services/lib/get-services";
import { getProfessionalsByCommerce } from "@/domains/professionals/lib/get-professionals";
import { Box, Heading, Text, Container } from "@chakra-ui/react";
import { BookingForm } from "@/domains/booking/components/BookingForm";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ service?: string; professional?: string; start?: string }>;
};

export default async function BookPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { service: preselectedServiceId, professional: preselectedProfessionalId, start: preselectedStart } = await searchParams;

  const commerce = await getCommerceBySlug(slug);
  if (!commerce) notFound();

  const [services, professionals] = await Promise.all([
    getServicesByCommerce(commerce.id),
    getProfessionalsByCommerce(commerce.id),
  ]);

  const activeServices = services.filter((s) => s.active);
  const activeProfessionals = professionals.filter((p) => p.active);

  if (activeServices.length === 0) {
    return (
      <Container maxW="720px" py={12} px={6}>
        <Text color="fg.muted" textAlign="center">
          Este negocio no tiene servicios disponibles para reservar aún.
        </Text>
      </Container>
    );
  }

  return (
    <Container maxW="720px" py={12} px={6}>
      <Box mb={8}>
        <Heading size="lg" fontWeight="semibold" color="gray.900">
          Reservar en {commerce.name}
        </Heading>
        <Text fontSize="sm" color="gray.500" mt={1}>
          Completa los detalles para reservar tu cita.
        </Text>
      </Box>

      <BookingForm
        commerceSlug={slug}
        commerceId={commerce.id}
        services={activeServices.map((s) => ({
          id: s.id,
          name: s.name,
          duration_minutes: s.duration_minutes,
          price: s.price,
        }))}
        professionals={activeProfessionals.map((p) => ({
          id: p.id,
          name: p.name,
        }))}
        preselectedServiceId={preselectedServiceId}
        preselectedProfessionalId={preselectedProfessionalId}
        preselectedStart={preselectedStart}
      />
    </Container>
  );
}
