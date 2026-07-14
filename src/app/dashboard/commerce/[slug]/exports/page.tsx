import { notFound } from "next/navigation";
import { getCommerceBySlug } from "@/domains/commerce/lib/get-commerce";
import { requireCommerceAccess } from "@/domains/auth/lib/get-user";
import { getProfessionalsByCommerce } from "@/domains/professionals/lib/get-professionals";
import { getServicesByCommerce } from "@/domains/services/lib/get-services";
import { ExportForm } from "@/domains/exports/components/ExportForm";
import { Box, Heading, Text, Container } from "@chakra-ui/react";
import { CardBox } from "@/shared/components/CardBox";

type Props = {
  params: Promise<{ slug: string }>;
};

export default async function DashboardExportsPage({ params }: Props) {
  const { slug } = await params;
  const commerce = await getCommerceBySlug(slug);
  if (!commerce) notFound();

  await requireCommerceAccess(commerce.id);

  const professionals = await getProfessionalsByCommerce(commerce.id);
  const services = await getServicesByCommerce(commerce.id);

  return (
    <Container maxW="960px">
      <Box mb={6}>
        <Heading size="lg" fontWeight="semibold" color="gray.900">
          Exportar
        </Heading>
        <Text fontSize="sm" color="gray.500" mt={1}>
          Descargar reservas como XLSX de {commerce.name}
        </Text>
      </Box>

      <CardBox p={6}>
        <ExportForm
          commerceId={commerce.id}
          commerceSlug={commerce.slug}
          professionals={professionals.map((p) => ({ id: p.id, name: p.name }))}
          services={services.map((s) => ({ id: s.id, name: s.name }))}
        />
      </CardBox>
    </Container>
  );
}
