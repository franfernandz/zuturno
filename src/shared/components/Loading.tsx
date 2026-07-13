import { Spinner, Box, Text } from "@chakra-ui/react";

type LoadingProps = {
  size?: "sm" | "md" | "lg";
};

const sizeMap = {
  sm: "sm",
  md: "md",
  lg: "lg",
} as const;

export function Loading({ size = "md" }: LoadingProps) {
  return (
    <Box display="flex" alignItems="center" justifyContent="center" role="status" aria-label="Cargando">
      <Spinner size={sizeMap[size]} />
      <Text srOnly>Cargando...</Text>
    </Box>
  );
}

export function PageLoading() {
  return (
    <Box flex={1} display="flex" alignItems="center" justifyContent="center" py="24">
      <Loading size="lg" />
    </Box>
  );
}
