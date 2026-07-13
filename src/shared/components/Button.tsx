"use client";

import {
  Button as ChakraButton,
  Spinner,
} from "@chakra-ui/react";
import { forwardRef } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

type ButtonProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  children?: React.ReactNode;
  type?: "button" | "submit" | "reset";
  width?: string;
  justifyContent?: string;
  onClick?: () => void;
};

const variantMap: Record<ButtonVariant, "solid" | "outline" | "ghost"> = {
  primary: "solid",
  secondary: "outline",
  ghost: "ghost",
  danger: "solid",
};

const colorMap: Record<ButtonVariant, string> = {
  primary: "gray",
  secondary: "gray",
  ghost: "gray",
  danger: "red",
};

const sizeMap: Record<ButtonSize, "sm" | "md" | "lg"> = {
  sm: "sm",
  md: "md",
  lg: "lg",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", size = "md", loading, children, ...props }, ref) => {
    return (
      <ChakraButton
        ref={ref}
        variant={variantMap[variant]}
        colorPalette={colorMap[variant]}
        size={sizeMap[size]}
        loading={loading}
        loadingSpinner={<Spinner />}
        {...(props as any)}
      >
        {children}
      </ChakraButton>
    );
  },
);

Button.displayName = "Button";
