import { notFound } from "next/navigation";
import { getCommerceByOwner } from "@/domains/commerce/lib/get-commerce";
import { ServiceList } from "@/domains/services/components/ServiceList";
import { ServiceForm } from "@/domains/services/components/ServiceForm";
import { Box, Heading, Text, Separator } from "@chakra-ui/react";

type Props = {
  params: Promise<{ slug: string }>;
};

export default async function ServicesPage({ params }: Props) {
  const { slug } = await params;
  const commerce = await getCommerceByOwner();

  if (!commerce || commerce.slug !== slug) {
    notFound();
  }

  return (
    <Box display="flex" flexDir="column" gap={8}>
      <section>
        <Heading size="lg" fontWeight="semibold" color="gray.900">
          Servicios
        </Heading>
        <Text fontSize="sm" color="gray.500" mb={4}>
          Gestiona los servicios que ofrece tu comercio
        </Text>
        <ServiceList commerceId={commerce.id} />
      </section>

      <Separator />

      <section>
        <Heading size="md" fontWeight="semibold" color="gray.900" mb={4}>
          Agregar servicio
        </Heading>
        <ServiceForm commerceId={commerce.id} />
      </section>
    </Box>
  );
}
