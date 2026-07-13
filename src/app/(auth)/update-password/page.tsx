import { Box, Heading, Text } from "@chakra-ui/react";
import { UpdatePasswordForm } from "@/domains/auth/components/UpdatePasswordForm";

export default function UpdatePasswordPage() {
  return (
    <Box display="flex" flexDir="column" gap={6}>
      <Box display="flex" flexDir="column" gap={1} textAlign="center">
        <Heading size="lg" fontWeight="semibold" letterSpacing="tight" color="gray.900">
          Actualizar contraseña
        </Heading>
        <Text fontSize="sm" color="gray.500">
          Ingresa tu nueva contraseña
        </Text>
      </Box>
      <UpdatePasswordForm />
    </Box>
  );
}
