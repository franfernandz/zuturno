import Link from "next/link";
import { Box, Heading, Text } from "@chakra-ui/react";

export default function NotFound() {
  return (
    <Box flex={1} display="flex" flexDir="column" alignItems="center" justifyContent="center" gap={4} px={6} py={24} textAlign="center">
      <Heading size="lg" fontWeight="semibold" color="gray.900">
        Página no encontrada
      </Heading>
      <Text fontSize="sm" color="gray.500">
        La página que buscas no existe.
      </Text>
      <Link
        href="/"
        style={{
          borderRadius: "8px",
          background: "var(--chakra-colors-gray-900)",
          color: "white",
          padding: "8px 16px",
          fontSize: "14px",
          fontWeight: 500,
        }}
      >
        Ir al inicio
      </Link>
    </Box>
  );
}
