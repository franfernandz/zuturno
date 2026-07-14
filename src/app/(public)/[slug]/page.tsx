import { notFound } from "next/navigation";
import { getCommerceBySlug } from "@/domains/commerce/lib/get-commerce";
import { getServicesByCommerce } from "@/domains/services/lib/get-services";
import { getProfessionalsByCommerce } from "@/domains/professionals/lib/get-professionals";
import { Box, Heading, Text, Container, Stack, Badge, Separator, Tag } from "@chakra-ui/react";
import { PublicBookingWidget } from "@/domains/booking/components/PublicBookingWidget";
import { CardBox } from "@/shared/components/CardBox";

type Props = {
  params: Promise<{ slug: string }>;
};

export default async function CommercePublicPage({ params }: Props) {
  const { slug } = await params;
  const commerce = await getCommerceBySlug(slug);

  if (!commerce) {
    notFound();
  }

  const [services, professionals] = await Promise.all([
    getServicesByCommerce(commerce.id),
    getProfessionalsByCommerce(commerce.id),
  ]);

  const activeServices = services.filter((s) => s.active);
  const activeProfessionals = professionals.filter((p) => p.active);

  return (
    <Container maxW="720px" py={12} px={6}>
      <Stack gap={10}>
        <Box>
          <Heading size="2xl" fontWeight="bold" color="gray.900">
            {commerce.name}
          </Heading>
          {(commerce.city || commerce.state || commerce.country) && (
            <Text fontSize="sm" color="gray.400" mt={1}>
              {[commerce.city, commerce.state, commerce.country]
                .filter(Boolean)
                .join(", ")}
            </Text>
          )}
          <Box display="flex" gap={3} mt={4}>
            {commerce.contact_email ? (
              <Text fontSize="sm" color="gray.500">
                {commerce.contact_email}
              </Text>
            ) : null}
            {commerce.contact_phone ? (
              <Text fontSize="sm" color="gray.500">
                {commerce.contact_phone}
              </Text>
            ) : null}
          </Box>
        </Box>

        <Separator />

        {activeServices.length > 0 && activeProfessionals.length > 0 ? (
          <Box
            borderWidth={1}
            borderColor="gray.200"
            rounded="xl"
            p={6}
            bg="gray.50"
          >
            <PublicBookingWidget
              commerceSlug={slug}
              services={services}
              professionals={professionals}
            />
          </Box>
        ) : null}

        <Separator />

        <Box>
          <Heading size="md" fontWeight="semibold" color="gray.900" mb={4}>
            Servicios
          </Heading>
          {activeServices.length === 0 ? (
            <Text fontSize="sm" color="gray.400">
              No hay servicios disponibles aún.
            </Text>
          ) : (
            <Stack gap={3}>
              {activeServices.map((service) => (
                <CardBox key={service.id} display="flex" flexDir="row" justifyContent="space-between" alignItems="center">
                  <Box>
                    <Text fontWeight="medium" color="gray.900">
                      {service.name}
                    </Text>
                    <Text fontSize="sm" color="gray.500">
                      {service.duration_minutes} min
                      {service.description
                        ? ` · ${service.description}`
                        : ""}
                    </Text>
                  </Box>
                  <Text fontWeight="semibold" color="gray.900">
                    {service.price != null
                      ? `$${service.price.toFixed(2)}`
                      : ""}
                  </Text>
                </CardBox>
              ))}
            </Stack>
          )}
        </Box>

        <Separator />

        <Box>
          <Heading size="md" fontWeight="semibold" color="gray.900" mb={4}>
            Profesionales
          </Heading>
          {activeProfessionals.length === 0 ? (
            <Text fontSize="sm" color="gray.400">
              No hay profesionales registrados aún.
            </Text>
          ) : (
            <Stack gap={3}>
              {activeProfessionals.map((p) => (
                <CardBox key={p.id}>
                  <Text fontWeight="medium" color="gray.900">
                    {p.name}
                  </Text>
                  {p.category ? (
                    <Badge colorPalette="blue" mt={1}>
                      {p.category}
                    </Badge>
                  ) : null}
                  {p.service_ids.length > 0 ? (
                    <Box display="flex" gap={1} mt={2} flexWrap="wrap">
                      {p.service_ids.map((sid) => {
                        const s = services.find(
                          (svc) => svc.id === sid,
                        );
                        return s ? (
                          <Tag.Root key={sid} size="sm" colorPalette="gray">
                            <Tag.Label>{s.name}</Tag.Label>
                          </Tag.Root>
                        ) : null;
                      })}
                    </Box>
                  ) : null}
                </CardBox>
              ))}
            </Stack>
          )}
        </Box>
      </Stack>
    </Container>
  );
}
