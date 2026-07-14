import { Text, Badge, IconButton } from "@chakra-ui/react";
import { CardBox } from "@/shared/components/CardBox";
import { deleteRuleForm } from "@/domains/availability/actions/delete-rule";
import { DAY_NAMES } from "@/domains/availability/types";
import type { AvailabilityRule } from "@/domains/availability/types";

type Props = {
  rules: (AvailabilityRule & { professional_name: string })[];
};

export function WeeklyRulesList({ rules }: Props) {
  if (rules.length === 0) {
    return (
      <CardBox p={8} textAlign="center">
        <Text fontSize="sm" color="gray.400">
          No hay horarios semanales aún. Agrega horarios para cada profesional arriba.
        </Text>
      </CardBox>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
      {rules.map((rule) => (
        <CardBox
          key={rule.id}
          px={4}
          py={3}
          display="flex"
          alignItems="center"
          justifyContent="space-between"
          mx={0}
          my={0}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <Text fontSize="sm" fontWeight="medium" color="gray.900">
              {rule.professional_name}
            </Text>
            <Badge colorPalette="blue">
              {DAY_NAMES[rule.day_of_week as keyof typeof DAY_NAMES] ?? "?"}
            </Badge>
            <Text fontSize="sm" color="gray.600">
              {rule.start_time} – {rule.end_time}
            </Text>
          </div>
          <form action={deleteRuleForm}>
            <input type="hidden" name="rule_id" value={rule.id} />
            <IconButton
              type="submit"
              variant="ghost"
              size="sm"
              aria-label="Eliminar horario"
            >
              🗑
            </IconButton>
          </form>
        </CardBox>
      ))}
    </div>
  );
}
