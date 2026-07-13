import { Box, Text, IconButton } from "@chakra-ui/react";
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
      <Box
        borderWidth={1}
        borderColor="gray.200"
        rounded="lg"
        p={8}
        textAlign="center"
      >
        <Text fontSize="sm" color="gray.400">
          No hay bloques de tiempo aún.
        </Text>
      </Box>
    );
  }

  return (
    <Box display="flex" flexDir="column" gap={2}>
      {blockedTimes.map((bt) => (
        <Box
          key={bt.id}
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
          </Box>
          <form action={deleteBlockedTimeForm}>
            <input type="hidden" name="blocked_time_id" value={bt.id} />
            <IconButton
              type="submit"
              variant="ghost"
              size="sm"
              aria-label="Eliminar bloque de tiempo"
            >
              🗑
            </IconButton>
          </form>
        </Box>
      ))}
    </Box>
  );
}
