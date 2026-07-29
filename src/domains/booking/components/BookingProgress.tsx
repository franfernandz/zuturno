"use client";

import { Box, Text } from "@chakra-ui/react";

type Step = {
  label: string;
  done: boolean;
};

type Props = {
  steps: Step[];
  current: number;
};

export function BookingProgress({ steps, current }: Props) {
  return (
    <Box display="flex" alignItems="center" gap={2} mb={6}>
      {steps.map((step, i) => {
        const isActive = i === current;
        const isDone = step.done;
        return (
          <Box key={step.label} display="flex" alignItems="center" gap={2}>
            {i > 0 && (
              <Box
                width="24px"
                height="1px"
                bg={isDone || isActive ? "var(--brand, gray.900)" : "gray.200"}
              />
            )}
            <Box display="flex" alignItems="center" gap={1.5}>
              <Box
                width="24px"
                height="24px"
                borderRadius="full"
                display="flex"
                alignItems="center"
                justifyContent="center"
                fontSize="xs"
                fontWeight="semibold"
                bg={
                  isDone
                    ? "var(--brand, gray.900)"
                    : isActive
                      ? "var(--brand, gray.900)"
                      : "gray.100"
                }
                color={isDone || isActive ? "white" : "gray.400"}
              >
                {isDone ? "✓" : i + 1}
              </Box>
              <Text
                fontSize="sm"
                fontWeight={isActive ? "semibold" : "medium"}
                color={isActive ? "gray.900" : isDone ? "gray.600" : "gray.400"}
              >
                {step.label}
              </Text>
            </Box>
          </Box>
        );
      })}
    </Box>
  );
}
