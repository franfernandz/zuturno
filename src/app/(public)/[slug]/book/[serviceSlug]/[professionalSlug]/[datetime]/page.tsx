import { notFound } from "next/navigation";
import { getCommerceBySlug } from "@/domains/commerce/lib/get-commerce";
import { getServicesByCommerce } from "@/domains/services/lib/get-services";
import { getProfessionalsByCommerce } from "@/domains/professionals/lib/get-professionals";
import { slugify } from "@/shared/lib/slug";
import { Box, Heading, Text, Container } from "@chakra-ui/react";
import { BookingForm } from "@/domains/booking/components/BookingForm";

type Props = {
  params: Promise<{
    slug: string;
    serviceSlug: string;
    professionalSlug: string;
    datetime: string;
  }>;
};

function parseDatetime(raw: string): string | null {
  const match = raw.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})Z$/);
  if (!match) return null;
  const [, y, m, d, h, min] = match;
  const iso = `${y}-${m}-${d}T${h}:${min}:00.000Z`;
  const date = new Date(iso);
  return isNaN(date.getTime()) ? null : iso;
}

export default async function BookPage({ params }: Props) {
  const { slug, serviceSlug, professionalSlug, datetime } = await params;

  const start = parseDatetime(datetime);
  if (!start) notFound();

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

  const matchedService = activeServices.find((s) => slugify(s.name) === serviceSlug);
  const matchedProfessional = activeProfessionals.find((p) => slugify(p.name) === professionalSlug);

  if (!matchedService || !matchedProfessional) notFound();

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
        preselectedServiceId={matchedService.id}
        preselectedProfessionalId={matchedProfessional.id}
        preselectedStart={start}
      />
    </Container>
  );
}
