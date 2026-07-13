import Link from "next/link";
import { Box, Text } from "@chakra-ui/react";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Box display="flex" flexDir="column" minH="100vh">
      <Box as="header" borderBottomWidth={1} borderColor="gray.100" px={6} py={4}>
        <Box maxW="960px" mx="auto" display="flex" alignItems="center" justifyContent="space-between">
          <Link href="/" style={{ fontWeight: "bold", fontSize: "18px", color: "var(--chakra-colors-gray-900)", textDecoration: "none" }}>
            Zuturno
          </Link>
          <Box display="flex" gap={3}>
            <Link href="/search" style={{ fontSize: "14px", color: "var(--chakra-colors-gray-600)", padding: "6px 12px", borderRadius: "6px", textDecoration: "none" }}>
              Buscar
            </Link>
            <Link href="/login" style={{ fontSize: "14px", color: "var(--chakra-colors-gray-600)", padding: "6px 12px", borderRadius: "6px", border: "1px solid var(--chakra-colors-gray-200)", textDecoration: "none" }}>
              Iniciar sesión
            </Link>
            <Link href="/signup" style={{ fontSize: "14px", color: "white", padding: "6px 16px", borderRadius: "6px", backgroundColor: "var(--chakra-colors-blue-600)", textDecoration: "none" }}>
              Comenzar
            </Link>
          </Box>
        </Box>
      </Box>

      <Box flex={1}>{children}</Box>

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
