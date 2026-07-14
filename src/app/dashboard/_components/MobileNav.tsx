"use client";

import { useState } from "react";
import {
  Box,
  DrawerBackdrop,
  DrawerBody,
  DrawerCloseTrigger,
  DrawerContent,
  DrawerHeader,
  DrawerPositioner,
  DrawerRoot,
  DrawerTrigger,
  IconButton,
  Separator,
  Text,
} from "@chakra-ui/react";
import { LogoutButton } from "./LogoutButton";
import Link from "next/link";

type NavLink = { href: string; label: string };

type Props = {
  commerceSlug: string | null;
  commerceName: string | null;
  userEmail: string;
};

export function MobileNav({ commerceSlug, commerceName, userEmail }: Props) {
  const [open, setOpen] = useState(false);

  const links: NavLink[] = commerceSlug
    ? [
        { href: "/dashboard", label: "Panel Principal" },
        { href: `/dashboard/commerce/${commerceSlug}/services`, label: "Servicios" },
        { href: `/dashboard/commerce/${commerceSlug}/professionals`, label: "Profesionales" },
        { href: `/dashboard/commerce/${commerceSlug}/availability`, label: "Disponibilidad" },
        { href: `/dashboard/commerce/${commerceSlug}/calendar`, label: "Calendario" },
        { href: `/dashboard/commerce/${commerceSlug}/bookings`, label: "Reservas" },
        { href: `/dashboard/commerce/${commerceSlug}/exports`, label: "Exportaciones" },
        { href: `/dashboard/commerce/${commerceSlug}/settings`, label: "Configuración" },
      ]
    : [];

  return (
    <Box display={{ base: "block", lg: "none" }}>
      <DrawerRoot open={open} onOpenChange={({ open }) => setOpen(open)} placement="start">
        <DrawerBackdrop />
        <DrawerTrigger asChild>
          <IconButton
            variant="ghost"
            size="sm"
            position="absolute"
            top={3}
            left={3}
            zIndex={10}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 12h18M3 6h18M3 18h18" />
            </svg>
          </IconButton>
        </DrawerTrigger>
        <DrawerPositioner>
          <DrawerContent>
            <DrawerHeader>
              <Text fontSize="sm" fontWeight="medium">
                Zuturno
              </Text>
              <DrawerCloseTrigger />
            </DrawerHeader>
            <DrawerBody display="flex" flexDir="column" gap={1}>
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  style={{
                    display: "block",
                    padding: "8px 12px",
                    borderRadius: "6px",
                    fontSize: "14px",
                    color: "var(--chakra-colors-gray-600)",
                    textDecoration: "none",
                  }}
                >
                  {link.label}
                </Link>
              ))}
              <Box mt="auto" pt={6}>
                <Separator mb={4} />
                <Text mb={2} fontSize="xs" color="gray.400" overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap">
                  {userEmail}
                </Text>
                <LogoutButton />
              </Box>
            </DrawerBody>
          </DrawerContent>
        </DrawerPositioner>
      </DrawerRoot>
    </Box>
  );
}
