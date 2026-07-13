import { requireUser } from "@/domains/auth/lib/get-user";
import { getCommerceByOwner } from "@/domains/commerce/lib/get-commerce";
import { LogoutButton } from "./_components/LogoutButton";
import { MobileNav } from "./_components/MobileNav";
import Link from "next/link";
import { Box, Text, Separator } from "@chakra-ui/react";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();
  const commerce = await getCommerceByOwner();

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
          <Text fontSize="sm" fontWeight="medium" color="gray.900">
            Zuturno
          </Text>
          <Box as="nav" mt={8} display="flex" flexDir="column" gap={1}>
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
                  Panel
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
        <Box as="header" borderBottomWidth={1} borderColor="gray.200" bg="white" px={{ base: 14, lg: 6 }} py={4}>
          <Text fontSize="sm" color="gray.500">
            {commerce ? commerce.name : "Panel"}
          </Text>
        </Box>
        <Box as="main" flex={1} p={6}>
          {children}
        </Box>
      </Box>
    </Box>
  );
}
