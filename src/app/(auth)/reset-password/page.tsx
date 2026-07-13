import Link from "next/link";
import { Box, Heading, Text } from "@chakra-ui/react";
import { ResetPasswordForm } from "@/domains/auth/components/ResetPasswordForm";

export default function ResetPasswordPage() {
  return (
    <Box display="flex" flexDir="column" gap={6}>
      <Box display="flex" flexDir="column" gap={1} textAlign="center">
        <Heading size="lg" fontWeight="semibold" letterSpacing="tight" color="gray.900">
          Restablecer contraseña
        </Heading>
        <Text fontSize="sm" color="gray.500">
          Te enviaremos un enlace de restablecimiento
        </Text>
      </Box>
      <ResetPasswordForm />
      <Text textAlign="center" fontSize="sm" color="gray.500">
        <Link
          href="/login"
          style={{ fontWeight: 500, textDecoration: "underline", textUnderlineOffset: 2 }}
        >
          Volver a iniciar sesión
        </Link>
      </Text>
    </Box>
  );
}
