import Link from "next/link";
import { Box, Heading, Text, Container, Stack } from "@chakra-ui/react";

const linkButtonStyle = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "6px 16px",
  borderRadius: "6px",
  fontSize: "14px",
  fontWeight: "500",
  textDecoration: "none",
};

export default function HomePage() {
  return (
    <Box display="flex" flexDir="column" minH="100vh">
      <Box as="header" borderBottomWidth={1} borderColor="gray.100" px={6} py={4}>
        <Box maxW="960px" mx="auto" display="flex" alignItems="center" justifyContent="space-between">
          <Text fontWeight="bold" fontSize="lg" color="gray.900">
            Zuturno
          </Text>
          <Box display="flex" gap={3}>
            <Link href="/search" style={{ ...linkButtonStyle, color: "var(--chakra-colors-gray-600)" }}>
              Buscar
            </Link>
            <Link href="/login" style={{ ...linkButtonStyle, color: "var(--chakra-colors-gray-600)", border: "1px solid var(--chakra-colors-gray-200)" }}>
              Iniciar sesión
            </Link>
            <Link href="/signup" style={{ ...linkButtonStyle, color: "white", backgroundColor: "var(--chakra-colors-blue-600)" }}>
              Comenzar
            </Link>
          </Box>
        </Box>
      </Box>

      <Box flex={1} display="flex" alignItems="center" justifyContent="center" px={6}>
        <Container maxW="720px" textAlign="center">
          <Stack gap={6}>
            <Heading size="4xl" fontWeight="bold" letterSpacing="tight" color="gray.900">
              Gestión de turnos, simplificada.
            </Heading>
            <Text fontSize="lg" color="gray.500" lineHeight="relaxed">
              Zuturno ayuda a pequeños negocios a gestionar citas, profesionales y horarios — para que te enfoques en lo que importa.
            </Text>
            <Box display="flex" justifyContent="center" gap={4}>
              <Link href="/signup" style={{ ...linkButtonStyle, color: "white", backgroundColor: "var(--chakra-colors-blue-600)", fontSize: "16px", padding: "10px 24px" }}>
                Empieza gratis
              </Link>
              <Link href="/search" style={{ ...linkButtonStyle, color: "var(--chakra-colors-gray-600)", border: "1px solid var(--chakra-colors-gray-200)", fontSize: "16px", padding: "10px 24px" }}>
                Encontrar negocio
              </Link>
            </Box>
          </Stack>
        </Container>
      </Box>

      <Box as="footer" borderTopWidth={1} borderColor="gray.100" px={6} py={6}>
        <Box maxW="960px" mx="auto" textAlign="center">
          <Text fontSize="xs" color="gray.400">
            &copy; {new Date().getFullYear()} Zuturno. Todos los derechos reservados.
          </Text>
        </Box>
      </Box>
    </Box>
  );
}
