import Link from "next/link";
import { Box, Heading, Text } from "@chakra-ui/react";
import { LoginForm } from "@/domains/auth/components/LoginForm";

export default function LoginPage() {
  return (
    <Box display="flex" flexDir="column" gap={6}>
      <Box display="flex" flexDir="column" gap={1} textAlign="center">
        <Heading size="lg" fontWeight="semibold" letterSpacing="tight" color="gray.900">
          Iniciar sesión
        </Heading>
        <Text fontSize="sm" color="gray.500">
          Ingresa tus credenciales para continuar
        </Text>
      </Box>
      <LoginForm />
      <Box display="flex" flexDir="column" alignItems="center" gap={2} fontSize="sm" color="gray.500">
        <Link
          href="/reset-password"
          style={{ textDecoration: "underline", textUnderlineOffset: 2 }}
        >
          ¿Olvidaste tu contraseña?
        </Link>
        <Text>
          ¿No tienes cuenta?{" "}
          <Link
            href="/signup"
            style={{ fontWeight: 500, textDecoration: "underline", textUnderlineOffset: 2 }}
          >
            Crea una
          </Link>
        </Text>
      </Box>
    </Box>
  );
}
