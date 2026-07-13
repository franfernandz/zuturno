"use client";

import { Box, Heading, Text, Button } from "@chakra-ui/react";

type ErrorBoundaryProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export function ErrorBoundary({ error, reset }: ErrorBoundaryProps) {
  return (
    <Box
      flex={1}
      display="flex"
      flexDir="column"
      alignItems="center"
      justifyContent="center"
      gap={4}
      px={6}
      py={24}
      textAlign="center"
    >
      <Box
        w={12}
        h={12}
        display="flex"
        alignItems="center"
        justifyContent="center"
        rounded="full"
        bg="red.100"
      >
        <Text color="red.600" fontSize="xl">
          !
        </Text>
      </Box>
      <Heading size="lg" color="gray.900">
        Algo salió mal
      </Heading>
      <Text color="gray.500" maxW="md" fontSize="sm">
        {error.message ?? "Ocurrió un error inesperado. Por favor, inténtalo de nuevo."}
      </Text>
      {error.digest ? (
        <Text color="gray.400" fontSize="xs">
          ID de error: {error.digest}
        </Text>
      ) : null}
      <Button variant="solid" colorPalette="gray" onClick={reset}>
        Intentar de nuevo
      </Button>
    </Box>
  );
}
