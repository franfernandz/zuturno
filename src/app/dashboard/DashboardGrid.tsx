import { Box, Text, Heading } from "@chakra-ui/react";
import Link from "next/link";

type CardProps = {
  title: string;
  value: string | number;
  description: string;
  href?: string;
};

function InfoCard({ title, value, description, href }: CardProps) {
  const content = (
    <Box
      borderWidth="1px"
      borderRadius="lg"
      p={5}
      bg="white"
      transition="box-shadow 0.2s, transform 0.2s"
      _hover={{ boxShadow: "lg", transform: "translateY(-2px)" }}
      cursor={href ? "pointer" : "default"}
    >
      <Text fontSize="sm" color="gray.500" mb={1}>
        {title}
      </Text>
      <Heading size="2xl" fontWeight="bold" color="gray.900" mb={1}>
        {value}
      </Heading>
      <Text fontSize="xs" color="gray.400">
        {description}
      </Text>
    </Box>
  );

  if (href) {
    return (
      <Link href={href} style={{ textDecoration: "none", display: "block" }}>
        {content}
      </Link>
    );
  }

  return content;
}

type Props = {
  commerceId: string;
  commerceSlug: string;
  todayCount: number;
  weekCount: number;
  blockedCount: number;
};

export function DashboardGrid({ commerceId, commerceSlug, todayCount, weekCount, blockedCount }: Props) {
  return (
    <Box
      display="grid"
      gridTemplateColumns={{ base: "1fr", md: "1fr 1fr" }}
      gap={4}
    >
      <InfoCard
        title="Turnos del día"
        value={todayCount}
        description="Reservas para hoy"
        href={`/dashboard/commerce/${commerceSlug}/calendar`}
      />
      <InfoCard
        title="Turnos de la semana"
        value={weekCount}
        description="Reservas para esta semana"
        href={`/dashboard/commerce/${commerceSlug}/calendar`}
      />
      <InfoCard
        title="Descargar reporte"
        value="XLSX"
        description="Exportar reservas a Excel"
        href={`/dashboard/commerce/${commerceSlug}/exports`}
      />
      <InfoCard
        title="Bloqueos de agenda"
        value={blockedCount}
        description="Bloqueos cargados en profesionales"
        href={`/dashboard/commerce/${commerceSlug}/availability`}
      />
    </Box>
  );
}
