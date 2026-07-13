import { Box, Text, Heading } from "@chakra-ui/react";
import { getServicesByCommerce } from "@/domains/services/lib/get-services";
import { ServiceCard } from "@/domains/services/components/ServiceCard";

type Props = {
  commerceId: string;
};

export async function ServiceList({ commerceId }: Props) {
  const services = await getServicesByCommerce(commerceId);

  if (services.length === 0) {
    return (
      <Box textAlign="center" py={12}>
        <Heading size="md" color="gray.500" fontWeight="normal">
          No hay servicios aún
        </Heading>
        <Text fontSize="sm" color="gray.400" mt={2}>
          Crea tu primer servicio para empezar a recibir reservas.
        </Text>
      </Box>
    );
  }

  return (
    <Box display="flex" flexDir="column" gap={3}>
      {services.map((service) => (
        <ServiceCard key={service.id} service={service} commerceId={commerceId} />
      ))}
    </Box>
  );
}
