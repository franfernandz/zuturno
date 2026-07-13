"use client";

import { useState, useEffect, useActionState } from "react";
import { Box, Text, HStack } from "@chakra-ui/react";
import { Button } from "@/shared/components/Button";
import { Input } from "@/shared/components/Input";
import { createCommerceWizard } from "@/domains/onboarding/actions/create-commerce-wizard";
import { ServiceForm } from "@/domains/services/components/ServiceForm";
import { ProfessionalForm } from "@/domains/professionals/components/ProfessionalForm";
import type { Service } from "@/domains/services/types";

type StepDef = {
  label: string;
  description: string;
};

const STEPS: StepDef[] = [
  { label: "Comercio", description: "Crea tu comercio" },
  { label: "Servicios", description: "Agrega al menos 1 servicio" },
  { label: "Profesionales", description: "Agrega al menos 1 profesional" },
];

function StepIndicator({ currentStep }: { currentStep: number }) {
  return (
    <Box>
      <HStack gap={0} mb={2}>
        {STEPS.map((step, i) => (
          <Box
            key={i}
            flex={1}
            h={1.5}
            bg={i <= currentStep ? "var(--brand, #18181b)" : "gray.200"}
            rounded={i === 0 ? "full" : undefined}
            borderLeftRadius={i === 0 ? "full" : 0}
            borderRightRadius={i === STEPS.length - 1 ? "full" : 0}
          />
        ))}
      </HStack>
      <HStack gap={0} justify="space-between">
        {STEPS.map((step, i) => (
          <Box key={i} textAlign="center" flex={1}>
            <Text
              fontSize="xs"
              fontWeight={i === currentStep ? "semibold" : "medium"}
              color={i <= currentStep ? "var(--brand, #18181b)" : "gray.400"}
            >
              {step.label}
            </Text>
          </Box>
        ))}
      </HStack>
      <Box mt={1} textAlign="center">
        <Text fontSize="sm" color="gray.500">
          Paso {currentStep + 1} de {STEPS.length}: {STEPS[currentStep].description}
        </Text>
      </Box>
    </Box>
  );
}

function StepCommerce({
  onCommerce,
}: {
  onCommerce: (commerceId: string, slug: string) => void;
}) {
  const [state, formAction, pending] = useActionState(
    createCommerceWizard as (
      prev: { error: string | null; commerceId: string | null; slug: string | null },
      formData: FormData,
    ) => Promise<{ error: string | null; commerceId: string | null; slug: string | null }>,
    { error: null, commerceId: null, slug: null },
  );

  if (state.commerceId && state.slug) {
    onCommerce(state.commerceId, state.slug);
  }

  return (
    <Box display="flex" flexDir="column" gap={4}>
      <Box textAlign="center" mb={4}>
        <Text fontSize="xl" fontWeight="semibold" color="gray.900">
          Crear tu comercio
        </Text>
        <Text fontSize="sm" color="gray.500">
          Configura tu negocio para empezar a recibir reservas
        </Text>
      </Box>
      <form action={formAction} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        <Input
          label="Nombre del comercio"
          name="name"
          placeholder="ej. Barbería Centro"
          required
          autoComplete="off"
        />
        {state?.error ? (
          <Text color="red.600" fontSize="sm" role="alert">
            {state.error}
          </Text>
        ) : null}
        <Button type="submit" loading={pending} width="full">
          Crear comercio
        </Button>
      </form>
    </Box>
  );
}

function StepServices({
  commerceId,
  onComplete,
  onBack,
}: {
  commerceId: string;
  onComplete?: () => void;
  onBack: () => void;
}) {
  const [count, setCount] = useState(0);

  return (
    <Box display="flex" flexDir="column" gap={6}>
      <Box textAlign="center">
        <Text fontSize="xl" fontWeight="semibold" color="gray.900">
          Agregar servicios
        </Text>
        <Text fontSize="sm" color="gray.500">
          {count > 0
            ? `Tienes ${count} servicio${count !== 1 ? "s" : ""} creado${count !== 1 ? "s" : ""}`
            : "Crea al menos un servicio que ofrecerás"}
        </Text>
      </Box>

      <Box borderWidth={1} borderColor="gray.200" rounded="lg" p={4}>
        <ServiceForm
          commerceId={commerceId}
          onSuccess={() => setCount((c) => c + 1)}
        />
      </Box>

      <HStack gap={3} justify="space-between">
        <Button variant="ghost" onClick={onBack}>
          Volver
        </Button>
        <Button onClick={onComplete} disabled={count < 1}>
          Continuar
        </Button>
      </HStack>
    </Box>
  );
}

function StepProfessionals({
  commerceId,
  onBack,
}: {
  commerceId: string;
  onBack: () => void;
}) {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [count, setCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    import("@/domains/onboarding/actions/get-commerce-services").then(
      (mod) => {
        if (cancelled) return;
        mod.getCommerceServices(commerceId).then((result) => {
          if (!cancelled) {
            setServices(result);
            setLoading(false);
          }
        });
      },
    );
    return () => { cancelled = true; };
  }, [commerceId]);

  return (
    <Box display="flex" flexDir="column" gap={6}>
      <Box textAlign="center">
        <Text fontSize="xl" fontWeight="semibold" color="gray.900">
          Agregar profesionales
        </Text>
        <Text fontSize="sm" color="gray.500">
          {count > 0
            ? `Tienes ${count} profesional${count !== 1 ? "es" : ""} creado${count !== 1 ? "s" : ""}`
            : "Asigna al menos un profesional a tus servicios"}
        </Text>
      </Box>

      {loading ? (
        <Text fontSize="sm" color="gray.400" textAlign="center">
          Cargando servicios...
        </Text>
      ) : services.length === 0 ? (
        <Box textAlign="center" py={8}>
          <Text fontSize="sm" color="gray.500">
            No hay servicios disponibles. Crea al menos un servicio primero.
          </Text>
          <Box mt={4}>
            <Button variant="ghost" onClick={onBack}>
              Volver a servicios
            </Button>
          </Box>
        </Box>
      ) : (
        <Box borderWidth={1} borderColor="gray.200" rounded="lg" p={4}>
          <ProfessionalForm
            commerceId={commerceId}
            services={services}
            onSuccess={() => setCount((c) => c + 1)}
          />
        </Box>
      )}

      <HStack gap={3} justify="space-between">
        <Button variant="ghost" onClick={onBack}>
          Volver
        </Button>
        <Button
          onClick={() => {
            window.location.href = "/dashboard";
          }}
        >
          Ir al panel
        </Button>
      </HStack>
    </Box>
  );
}

export function OnboardingWizard() {
  const [currentStep, setCurrentStep] = useState(0);
  const [commerceId, setCommerceId] = useState<string | null>(null);

  return (
    <Box mx="auto" maxW="2xl" py={12}>
      <StepIndicator currentStep={currentStep} />

      <Box mt={10}>
        {currentStep === 0 && (
          <StepCommerce
            onCommerce={(id) => {
              setCommerceId(id);
              setCurrentStep(1);
            }}
          />
        )}
        {currentStep === 1 && commerceId && (
          <StepServices
            commerceId={commerceId}
            onComplete={() => setCurrentStep(2)}
            onBack={() => setCurrentStep(0)}
          />
        )}
        {currentStep === 2 && commerceId && (
          <StepProfessionals
            commerceId={commerceId}
            onBack={() => setCurrentStep(1)}
          />
        )}
      </Box>
    </Box>
  );
}
