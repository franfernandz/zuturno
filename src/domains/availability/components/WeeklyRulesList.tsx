import { Text, Box } from "@chakra-ui/react";
import { CardBox } from "@/shared/components/CardBox";
import { deleteRuleForm } from "@/domains/availability/actions/delete-rule";
import { DAY_NAMES, DAY_FULL_NAMES } from "@/domains/availability/types";
import type { AvailabilityRule } from "@/domains/availability/types";

type Props = {
  rules: (AvailabilityRule & { professional_name: string })[];
};

type RuleGroup = {
  professionalId: string;
  professionalName: string;
  schedules: {
    startTime: string;
    endTime: string;
    days: number[];
    ruleIds: string[];
  }[];
};

function groupRules(rules: (AvailabilityRule & { professional_name: string })[]): RuleGroup[] {
  const byProfessional = new Map<string, { name: string; rules: AvailabilityRule[] }>();

  for (const rule of rules) {
    const existing = byProfessional.get(rule.professional_id);
    if (existing) {
      existing.rules.push(rule);
    } else {
      byProfessional.set(rule.professional_id, {
        name: rule.professional_name,
        rules: [rule],
      });
    }
  }

  const groups: RuleGroup[] = [];
  for (const [professionalId, { name, rules: profRules }] of byProfessional) {
    const byTime = new Map<string, { days: number[]; ruleIds: string[] }>();

    for (const rule of profRules) {
      const key = `${rule.start_time}-${rule.end_time}`;
      const existing = byTime.get(key);
      if (existing) {
        existing.days.push(rule.day_of_week);
        existing.ruleIds.push(rule.id);
      } else {
        byTime.set(key, { days: [rule.day_of_week], ruleIds: [rule.id] });
      }
    }

    const schedules = Array.from(byTime.entries()).map(([key, { days, ruleIds }]) => {
      const [startTime, endTime] = key.split("-");
      return { startTime, endTime, days: days.sort((a, b) => a - b), ruleIds };
    });

    groups.push({ professionalId, professionalName: name, schedules });
  }

  return groups;
}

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

  const groups = groupRules(rules);

  return (
    <Box display="flex" flexDirection="column" gap={4}>
      {groups.map((group) => (
        <CardBox key={group.professionalId} p={4}>
          <Text fontSize="md" fontWeight="semibold" color="gray.900" mb={3}>
            {group.professionalName}
          </Text>
          <Box display="flex" flexDirection="column" gap={3}>
            {group.schedules.map((schedule) => (
              <Box key={`${schedule.startTime}-${schedule.endTime}`}>
                <Text fontSize="xs" fontWeight="medium" color="gray.500" mb={1.5}>
                  {schedule.startTime} – {schedule.endTime}
                </Text>
                <Box display="flex" gap={1.5} flexWrap="wrap">
                  {schedule.days.map((day, i) => (
                    <form key={schedule.ruleIds[i]} action={deleteRuleForm}>
                      <input type="hidden" name="rule_id" value={schedule.ruleIds[i]} />
                      <button
                        type="submit"
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "4px",
                          padding: "4px 10px",
                          borderRadius: "6px",
                          border: "1px solid var(--chakra-colors-gray-200)",
                          background: "white",
                          fontSize: "13px",
                          color: "gray.700",
                          cursor: "pointer",
                        }}
                        aria-label={`Eliminar ${DAY_FULL_NAMES[day as keyof typeof DAY_FULL_NAMES]}`}
                      >
                        {DAY_NAMES[day as keyof typeof DAY_NAMES]}
                        <span style={{ fontSize: "11px", color: "gray.400" }}>×</span>
                      </button>
                    </form>
                  ))}
                </Box>
              </Box>
            ))}
          </Box>
        </CardBox>
      ))}
    </Box>
  );
}
