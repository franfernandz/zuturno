import Link from "next/link";
import { Box, Heading, Text } from "@chakra-ui/react";
import { SignupForm } from "@/domains/auth/components/SignupForm";

export default function SignupPage() {
  return (
    <Box display="flex" flexDir="column" gap={6}>
      <Box display="flex" flexDir="column" gap={1} textAlign="center">
        <Heading size="lg" fontWeight="semibold" letterSpacing="tight" color="gray.900">
          Crear cuenta
        </Heading>
        <Text fontSize="sm" color="gray.500">
          Regístrate para empezar a gestionar tus turnos
        </Text>
      </Box>
      <SignupForm />
      <Text textAlign="center" fontSize="sm" color="gray.500">
        ¿Ya tienes cuenta?{" "}
        <Link
          href="/login"
          style={{ fontWeight: 500, textDecoration: "underline", textUnderlineOffset: 2 }}
        >
          Iniciar sesión
        </Link>
      </Text>
    </Box>
  );
}
