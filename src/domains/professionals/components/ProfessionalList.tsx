import { getServicesByCommerce } from "@/domains/services/lib/get-services";
import { getProfessionalsByCommerce } from "@/domains/professionals/lib/get-professionals";
import { ProfessionalCard } from "@/domains/professionals/components/ProfessionalCard";
import { Box, Text } from "@chakra-ui/react";
import type { Service } from "@/domains/services/types";

type Props = {
  commerceId: string;
};

export async function ProfessionalList({ commerceId }: Props) {
  const [professionals, services] = await Promise.all([
    getProfessionalsByCommerce(commerceId),
    getServicesByCommerce(commerceId),
  ]);

  const servicesMap = new Map<string, Service>();
  for (const s of services) {
    servicesMap.set(s.id, s);
  }

  if (professionals.length === 0) {
    return (
      <Box
        borderWidth={1}
        borderColor="gray.200"
        rounded="lg"
        p={8}
        textAlign="center"
      >
        <Text fontSize="sm" color="gray.400">
          No hay profesionales aún. Agrega tu primer profesional arriba.
        </Text>
      </Box>
    );
  }

  return (
    <Box display="flex" flexDir="column" gap={3}>
      {professionals.map((professional) => (
        <ProfessionalCard
          key={professional.id}
          professional={professional}
          commerceId={commerceId}
          services={services}
          servicesMap={servicesMap}
        />
      ))}
    </Box>
  );
}
