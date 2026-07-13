import { notFound } from "next/navigation";
import { getCommerceByOwner } from "@/domains/commerce/lib/get-commerce";
import { getServicesByCommerce } from "@/domains/services/lib/get-services";
import { ProfessionalList } from "@/domains/professionals/components/ProfessionalList";
import { ProfessionalForm } from "@/domains/professionals/components/ProfessionalForm";
import { Box, Heading, Text, Separator } from "@chakra-ui/react";

type Props = {
  params: Promise<{ slug: string }>;
};

export default async function ProfessionalsPage({ params }: Props) {
  const { slug } = await params;
  const commerce = await getCommerceByOwner();

  if (!commerce || commerce.slug !== slug) {
    notFound();
  }

  const services = await getServicesByCommerce(commerce.id);

  return (
    <Box display="flex" flexDir="column" gap={8}>
      <section>
        <Heading size="lg" fontWeight="semibold" color="gray.900">
          Profesionales
        </Heading>
        <Text fontSize="sm" color="gray.500" mb={4}>
          Gestiona los profesionales que brindan servicios en tu comercio
        </Text>
        <ProfessionalList commerceId={commerce.id} />
      </section>

      <Separator />

      <section>
        <Heading size="md" fontWeight="semibold" color="gray.900" mb={4}>
          Agregar profesional
        </Heading>
        <ProfessionalForm commerceId={commerce.id} services={services} />
      </section>
    </Box>
  );
}
