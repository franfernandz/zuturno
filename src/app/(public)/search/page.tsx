import { Box, Heading, Text, Input, Container, Stack } from "@chakra-ui/react";
import { CardBox } from "@/shared/components/CardBox";
import Link from "next/link";
import { searchCommerces } from "@/domains/discovery/lib/search-commerces";

type Props = {
  searchParams: Promise<{ q?: string }>;
};

export default async function SearchPage({ searchParams }: Props) {
  const { q } = await searchParams;
  const results = q ? await searchCommerces(q) : [];

  return (
    <Container maxW="720px" py={12} px={6}>
      <Stack gap={8}>
        <Box>
          <Heading size="lg" fontWeight="semibold" color="gray.900" mb={2}>
            Encontrar negocio
          </Heading>
          <Text fontSize="sm" color="gray.500" mb={6}>
            Busca por nombre, ciudad, estado o país
          </Text>

          <form action="/search" method="GET">
            <Box display="flex" gap={3}>
              <Box flex={1}>
                <Input
                  name="q"
                  type="search"
                  defaultValue={q ?? ""}
                  placeholder="ej. Barbería, Miami, FL"
                  size="lg"
                />
              </Box>
              <button type="submit" style={{ display: "none" }} />
            </Box>
          </form>
        </Box>

        {q && results.length === 0 ? (
          <Box textAlign="center" py={12}>
            <Text color="gray.400">
              No se encontraron negocios para &ldquo;{q}&rdquo;
            </Text>
          </Box>
        ) : null}

        {results.length > 0 ? (
          <Stack gap={3}>
            {results.map((c) => (
              <CardBox key={c.id} asChild>
                <Link
                  href={`/${c.slug}`}
                  style={{ textDecoration: "none" }}
                >
                  <div>
                    <Text fontWeight="medium" color="gray.900">
                      {c.name}
                    </Text>
                    {c.city || c.state || c.country ? (
                      <Text fontSize="xs" color="gray.400" mt={1}>
                        {[c.city, c.state, c.country]
                          .filter(Boolean)
                          .join(", ")}
                      </Text>
                    ) : null}
                  </div>
                </Link>
              </CardBox>
            ))}
          </Stack>
        ) : null}
      </Stack>
    </Container>
  );
}
