import { notFound } from "next/navigation";
import { getCommerceByOwner } from "@/domains/commerce/lib/get-commerce";
import { getProfessionalsByCommerce } from "@/domains/professionals/lib/get-professionals";
import { getRulesByCommerce } from "@/domains/availability/lib/get-rules";
import { getBlockedTimesByCommerce } from "@/domains/availability/lib/get-blocked-times";
import { WeeklyRulesList } from "@/domains/availability/components/WeeklyRulesList";
import { WeeklyRulesForm } from "@/domains/availability/components/WeeklyRulesForm";
import { BlockedTimeList } from "@/domains/availability/components/BlockedTimeList";
import { BlockedTimeForm } from "@/domains/availability/components/BlockedTimeForm";
import { Box, Heading, Text, Separator } from "@chakra-ui/react";

type Props = {
  params: Promise<{ slug: string }>;
};

export default async function AvailabilityPage({ params }: Props) {
  const { slug } = await params;
  const commerce = await getCommerceByOwner();

  if (!commerce || commerce.slug !== slug) {
    notFound();
  }

  const professionals = await getProfessionalsByCommerce(commerce.id);
  const rules = await getRulesByCommerce(commerce.id);
  const blockedTimes = await getBlockedTimesByCommerce(commerce.id);

  return (
    <Box display="flex" flexDir="column" gap={8}>
      <section>
        <Heading size="lg" fontWeight="semibold" color="gray.900">
          Gestión horaria de personal
        </Heading>
        <Text fontSize="sm" color="gray.500" mb={4}>
          Administra los horarios de tus profesionales: define horarios semanales recurrentes y bloquea días o rangos específicos para ausencias, almuerzos o feriados.
        </Text>
      </section>

      <section>
        <Heading size="md" fontWeight="semibold" color="gray.900" mb={4}>
          Horarios semanales
        </Heading>
        <WeeklyRulesList rules={rules} />
      </section>

      <Separator />

      <section>
        <Heading size="md" fontWeight="semibold" color="gray.900" mb={4}>
          Agregar horario semanal
        </Heading>
        <WeeklyRulesForm professionals={professionals} />
      </section>

      <Separator />

      <section>
        <Heading size="md" fontWeight="semibold" color="gray.900" mb={4}>
          Bloqueos de agenda
        </Heading>
        <BlockedTimeList blockedTimes={blockedTimes} />
      </section>

      <Separator />

      <section>
        <Heading size="md" fontWeight="semibold" color="gray.900" mb={4}>
          Agregar bloqueo de agenda
        </Heading>
        <BlockedTimeForm professionals={professionals} />
      </section>
    </Box>
  );
}
