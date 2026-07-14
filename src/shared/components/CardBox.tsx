"use client";

import { Box, BoxProps } from "@chakra-ui/react";
import { forwardRef } from "react";

type CardBoxProps = BoxProps & {
  noHover?: boolean;
}

export const CardBox = forwardRef<HTMLDivElement, CardBoxProps>(
  ({ noHover, children, transition, _hover, ...props }, ref) => {
    const hoverProps = noHover ? {} : {
      transition: transition || "box-shadow 0.2s, transform 0.2s",
      _hover: _hover || { boxShadow: "lg", transform: "translateY(-2px)" },
    };

    return (
      <Box
        ref={ref}
        borderWidth="1px"
        borderColor="gray.200"
        rounded="lg"
        p={4}
        bg="white"
        {...hoverProps}
        {...props}
      >
        {children}
      </Box>
    );
  },
);

CardBox.displayName = "CardBox";
