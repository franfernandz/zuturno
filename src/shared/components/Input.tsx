"use client";

import { forwardRef } from "react";
import { Input as ChakraInput, Field } from "@chakra-ui/react";

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  error?: string;
};

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, id, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");

    return (
      <Field.Root orientation="vertical">
        {label ? (
          <Field.Label htmlFor={inputId}>{label}</Field.Label>
        ) : null}
        <ChakraInput ref={ref} id={inputId} {...(props as any)} />
        {error ? (
          <Field.ErrorText>{error}</Field.ErrorText>
        ) : null}
      </Field.Root>
    );
  },
);

Input.displayName = "Input";
