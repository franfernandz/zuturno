import { Text, IconButton } from "@chakra-ui/react";
import { CardBox } from "@/shared/components/CardBox";
import { deleteBlockedTimeForm } from "@/domains/availability/actions/delete-blocked-time";
import type { BlockedTime } from "@/domains/availability/types";

type Props = {
  blockedTimes: (BlockedTime & { professional_name: string })[];
};

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function BlockedTimeList({ blockedTimes }: Props) {
  if (blockedTimes.length === 0) {
    return (
      <CardBox p={8} textAlign="center">
        <Text fontSize="sm" color="gray.400">
          No hay bloqueos de agenda aún.
        </Text>
      </CardBox>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
      {blockedTimes.map((bt) => (
        <CardBox
          key={bt.id}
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
              {bt.professional_name}
            </Text>
            <Text fontSize="sm" color="gray.600">
              {formatDate(bt.start_datetime)} – {formatDate(bt.end_datetime)}
            </Text>
            {bt.reason ? (
              <Text fontSize="xs" color="gray.400">
                ({bt.reason})
              </Text>
            ) : null}
          </div>

          <form action={deleteBlockedTimeForm}>
            <input type="hidden" name="blocked_time_id" value={bt.id} />
            <IconButton
              type="submit"
              variant="ghost"
              size="sm"
              aria-label="Eliminar bloqueo"
            >
              🗑
            </IconButton>
          </form>
        </CardBox>
      ))}
    </div>
  );
}
