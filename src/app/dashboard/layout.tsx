import { requireUser } from "@/domains/auth/lib/get-user";
import { getCommerceByOwner } from "@/domains/commerce/lib/get-commerce";
import { Avatar } from "@/shared/components/Avatar";
import { LogoutButton } from "./_components/LogoutButton";
import { MobileNav } from "./_components/MobileNav";
import Link from "next/link";
import { Box, Text, Separator, HStack } from "@chakra-ui/react";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();
  const commerce = await getCommerceByOwner();

  const brandColor = commerce?.brand_color ?? "#18181b";

  return (
    <Box display="flex" minH="100vh">
      <Box
        w={64}
        display={{ base: "none", lg: "flex" }}
        flexDir="column"
        borderRightWidth={1}
        borderColor="gray.200"
        bg="gray.50"
      >
        <Box display="flex" flexDir="column" px={4} py={6}>
          {commerce ? (
            <HStack gap={2} mb={6}>
              <Avatar name={commerce.name} logoUrl={commerce.logo_url} size={36} />
              <Box>
                <Text fontSize="sm" fontWeight="medium" color="gray.900" lineClamp={1}>
                  {commerce.name}
                </Text>
                <Text fontSize="2xs" color="gray.400" lineClamp={1}>
                  {commerce.slug}
                </Text>
              </Box>
            </HStack>
          ) : (
            <Text fontSize="sm" fontWeight="medium" color="gray.900" mb={6}>
              Zuturno
            </Text>
          )}
          <Box as="nav" display="flex" flexDir="column" gap={1}>
            {commerce ? (
              <>
                <Link
                  href="/dashboard"
                  style={{
                    display: "block",
                    padding: "8px 12px",
                    borderRadius: "6px",
                    fontSize: "14px",
                    color: "var(--chakra-colors-gray-600)",
                    textDecoration: "none",
                  }}
                >
                  Panel Principal
                </Link>
                <Link
                  href={`/dashboard/commerce/${commerce.slug}/services`}
                  style={{
                    display: "block",
                    padding: "8px 12px",
                    borderRadius: "6px",
                    fontSize: "14px",
                    color: "var(--chakra-colors-gray-600)",
                    textDecoration: "none",
                  }}
                >
                  Servicios
                </Link>
                <Link
                  href={`/dashboard/commerce/${commerce.slug}/professionals`}
                  style={{
                    display: "block",
                    padding: "8px 12px",
                    borderRadius: "6px",
                    fontSize: "14px",
                    color: "var(--chakra-colors-gray-600)",
                    textDecoration: "none",
                  }}
                >
                  Profesionales
                </Link>
                <Link
                  href={`/dashboard/commerce/${commerce.slug}/availability`}
                  style={{
                    display: "block",
                    padding: "8px 12px",
                    borderRadius: "6px",
                    fontSize: "14px",
                    color: "var(--chakra-colors-gray-600)",
                    textDecoration: "none",
                  }}
                >
                  Disponibilidad
                </Link>
                <Link
                  href={`/dashboard/commerce/${commerce.slug}/calendar`}
                  style={{
                    display: "block",
                    padding: "8px 12px",
                    borderRadius: "6px",
                    fontSize: "14px",
                    color: "var(--chakra-colors-gray-600)",
                    textDecoration: "none",
                  }}
                >
                  Calendario
                </Link>
                <Link
                  href={`/dashboard/commerce/${commerce.slug}/bookings`}
                  style={{
                    display: "block",
                    padding: "8px 12px",
                    borderRadius: "6px",
                    fontSize: "14px",
                    color: "var(--chakra-colors-gray-600)",
                    textDecoration: "none",
                  }}
                >
                  Reservas
                </Link>
                <Link
                  href={`/dashboard/commerce/${commerce.slug}/exports`}
                  style={{
                    display: "block",
                    padding: "8px 12px",
                    borderRadius: "6px",
                    fontSize: "14px",
                    color: "var(--chakra-colors-gray-600)",
                    textDecoration: "none",
                  }}
                >
                  Exportaciones
                </Link>
                <Link
                  href={`/dashboard/commerce/${commerce.slug}/settings`}
                  style={{
                    display: "block",
                    padding: "8px 12px",
                    borderRadius: "6px",
                    fontSize: "14px",
                    color: "var(--chakra-colors-gray-600)",
                    textDecoration: "none",
                  }}
                >
                  Configuración
                </Link>
              </>
            ) : null}
          </Box>
        </Box>
        <Box mt="auto" px={4} py={6}>
          <Text mb={2} fontSize="xs" color="gray.400" overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap">
            {user.email}
          </Text>
          <LogoutButton />
        </Box>
      </Box>
      <Box display="flex" flex={1} flexDir="column" position="relative">
        <MobileNav
          commerceSlug={commerce?.slug ?? null}
          commerceName={commerce?.name ?? null}
          userEmail={user.email ?? ""}
        />
        <Box as="header" borderBottomWidth={1} borderColor="gray.200" bg="white" px={{ base: 14, lg: 6 }} py={3}>
          <HStack gap={2}>
            {commerce ? (
              <Avatar name={commerce.name} logoUrl={commerce.logo_url} size={28} />
            ) : null}
            <Text fontSize="sm" color="gray.500">
              {commerce ? commerce.name : "Panel Principal"}
            </Text>
          </HStack>
        </Box>
        <Box
          as="main"
          flex={1}
          p={6}
          css={{
            "--brand": brandColor,
          }}
        >
          <style>{`
            [data-scope="button"][data-color-palette="blue"] {
              --chakra-colorPalette-solid: ${brandColor};
              --chakra-colorPalette-subtle: color-mix(in srgb, ${brandColor} 20%, white);
              --chakra-colorPalette-muted: color-mix(in srgb, ${brandColor} 15%, white);
              --chakra-colorPalette-fg: ${brandColor};
              --chakra-colorPalette-border: color-mix(in srgb, ${brandColor} 40%, gray);
              --chakra-colorPalette-emphasized: ${brandColor};
            }
            [data-scope="badge"][data-color-palette="blue"] {
              --chakra-colorPalette-solid: ${brandColor};
              --chakra-colorPalette-subtle: color-mix(in srgb, ${brandColor} 20%, white);
              --chakra-colorPalette-muted: color-mix(in srgb, ${brandColor} 15%, white);
              --chakra-colorPalette-fg: ${brandColor};
            }
            [data-scope="tag"][data-color-palette="blue"] {
              --chakra-colorPalette-solid: ${brandColor};
              --chakra-colorPalette-subtle: color-mix(in srgb, ${brandColor} 20%, white);
              --chakra-colorPalette-muted: color-mix(in srgb, ${brandColor} 15%, white);
              --chakra-colorPalette-fg: ${brandColor};
            }
          `}</style>
          {children}
        </Box>
      </Box>
    </Box>
  );
}
