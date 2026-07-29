"use client";

import { useState, useRef, useActionState } from "react";
import { Text, Input as ChakraInput, Field, Image, Box, HStack } from "@chakra-ui/react";
import { Button } from "@/shared/components/Button";
import { Input } from "@/shared/components/Input";
import { updateBranding } from "@/domains/commerce/actions/update-branding";
import { uploadLogo } from "@/domains/commerce/actions/upload-logo";
import type { Commerce } from "@/domains/commerce/types";

type Props = {
  commerce: Commerce;
};

export function BrandingForm({ commerce }: Props) {
  const [preview, setPreview] = useState<string | null>(commerce.logo_url);
  const fileRef = useRef<HTMLInputElement>(null);

  const [brandingState, brandingAction, brandingPending] = useActionState(updateBranding, {
    error: null as string | null,
  });

  const [uploadState, uploadAction, uploadPending] = useActionState(uploadLogo, {
    error: null as string | null,
  });

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => setPreview(ev.target?.result as string);
      reader.readAsDataURL(file);
    }
  }

  return (
    <Box display="flex" flexDir="column" gap={6}>
      <form
        action={uploadAction}
        style={{ display: "flex", flexDirection: "column", gap: "12px" }}
      >
        <Field.Root orientation="vertical">
          <Field.Label>Logo del comercio</Field.Label>
          {preview && (
            <Image
              src={preview}
              alt="Logo preview"
              boxSize="120px"
              objectFit="contain"
              borderWidth={1}
              borderColor="gray.200"
              rounded="md"
              p={1}
            />
          )}
          <input
            ref={fileRef}
            type="file"
            name="logo_file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            onChange={handleFileChange}
            style={{
              fontSize: "14px",
              color: "var(--chakra-colors-gray-600)",
            }}
          />
        </Field.Root>
        {uploadState?.error && (
          <Text color="red.600" fontSize="sm" role="alert">
            {uploadState.error}
          </Text>
        )}
        <HStack gap={3}>
          <Button type="submit" loading={uploadPending} size="sm">
            Subir logo
          </Button>
          {preview && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setPreview(null);
                if (fileRef.current) fileRef.current.value = "";
              }}
            >
              Quitar
            </Button>
          )}
        </HStack>
      </form>

      <form action={brandingAction} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        {commerce.logo_url && (
          <Input
            label="URL del logo (opcional)"
            name="logo_url"
            type="url"
            defaultValue={commerce.logo_url ?? ""}
            placeholder="https://ejemplo.com/logo.png"
          />
        )}
        <Field.Root orientation="vertical">
          <Field.Label htmlFor="brand_color">Color de marca</Field.Label>
          <ChakraInput
            id="brand_color"
            name="brand_color"
            type="color"
            defaultValue={commerce.brand_color ?? "#18181b"}
            h={10}
            w="full"
          />
        </Field.Root>
        {brandingState?.error ? (
          <Text color="red.600" fontSize="sm" role="alert">
            {brandingState.error}
          </Text>
        ) : null}
        <Button type="submit" loading={brandingPending}>
          Guardar marca
        </Button>
      </form>
    </Box>
  );
}
