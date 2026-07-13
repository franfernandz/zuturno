import { redirect } from "next/navigation";
import { getCommerceByOwner } from "@/domains/commerce/lib/get-commerce";
import { CreateCommerceForm } from "@/domains/commerce/components/CreateCommerceForm";
import { Box, Heading, Text } from "@chakra-ui/react";

export default async function CreateCommercePage() {
  const existing = await getCommerceByOwner();

  if (existing) {
    redirect(`/dashboard/commerce/${existing.slug}/settings`);
  }

  return (
    <Box mx="auto" maxW="md" py={12}>
      <Box mb={8} display="flex" flexDir="column" gap={1} textAlign="center">
        <Heading size="lg" fontWeight="semibold" letterSpacing="tight" color="gray.900">
          Crear tu comercio
        </Heading>
        <Text fontSize="sm" color="gray.500">
          Configura tu negocio para empezar a recibir reservas
        </Text>
      </Box>
      <CreateCommerceForm />
    </Box>
  );
}
