import { Box, Text, Badge, IconButton } from "@chakra-ui/react";
import { deleteRuleForm } from "@/domains/availability/actions/delete-rule";
import { DAY_NAMES } from "@/domains/availability/types";
import type { AvailabilityRule } from "@/domains/availability/types";

type Props = {
  rules: (AvailabilityRule & { professional_name: string })[];
};

export function WeeklyRulesList({ rules }: Props) {
  if (rules.length === 0) {
    return (
      <Box
        borderWidth={1}
        borderColor="gray.200"
        rounded="lg"
        p={8}
        textAlign="center"
      >
        <Text fontSize="sm" color="gray.400">
          No hay reglas de disponibilidad aún. Agrega reglas para cada profesional arriba.
        </Text>
      </Box>
    );
  }

  return (
    <Box display="flex" flexDir="column" gap={2}>
      {rules.map((rule) => (
        <Box
          key={rule.id}
          borderWidth={1}
          borderColor="gray.200"
          rounded="md"
          px={4}
          py={3}
          display="flex"
          alignItems="center"
          justifyContent="space-between"
        >
          <Box display="flex" alignItems="center" gap={3}>
            <Text fontSize="sm" fontWeight="medium" color="gray.900">
              {rule.professional_name}
            </Text>
            <Badge colorPalette="blue">
              {DAY_NAMES[rule.day_of_week as keyof typeof DAY_NAMES] ??
                "?"}
            </Badge>
            <Text fontSize="sm" color="gray.600">
              {rule.start_time} – {rule.end_time}
            </Text>
          </Box>
          <form action={deleteRuleForm}>
            <input type="hidden" name="rule_id" value={rule.id} />
            <IconButton
              type="submit"
              variant="ghost"
              size="sm"
              aria-label="Eliminar regla"
            >
              🗑
            </IconButton>
          </form>
        </Box>
      ))}
    </Box>
  );
}
