"use client";

import { useState, useActionState } from "react";
import { Box, Text, Badge, IconButton, Tag } from "@chakra-ui/react";
import { toggleProfessional } from "@/domains/professionals/actions/toggle-professional";
import { deleteProfessional } from "@/domains/professionals/actions/delete-professional";
import { ProfessionalForm } from "@/domains/professionals/components/ProfessionalForm";
import type { ProfessionalWithServiceIds } from "@/domains/professionals/types";
import type { Service } from "@/domains/services/types";

type Props = {
  professional: ProfessionalWithServiceIds;
  commerceId: string;
  services: Service[];
  servicesMap: Map<string, Service>;
};

export function ProfessionalCard({
  professional,
  commerceId,
  services,
  servicesMap,
}: Props) {
  const [editing, setEditing] = useState(false);
  const [toggleState, toggleAction] = useActionState(toggleProfessional, {
    error: null as string | null,
  });
  const [deleteState, deleteAction] = useActionState(deleteProfessional, {
    error: null as string | null,
  });

  if (editing) {
    return (
      <Box borderWidth={1} borderColor="gray.200" rounded="lg" p={4}>
        <ProfessionalForm
          commerceId={commerceId}
          services={services}
          professional={professional}
          onSuccess={() => setEditing(false)}
        />
      </Box>
    );
  }

  const assignedServices = professional.service_ids
    .map((id) => servicesMap.get(id))
    .filter((s): s is Service => !!s);

  return (
    <Box
      borderWidth={1}
      borderColor="gray.200"
      rounded="lg"
      p={4}
      display="flex"
      flexDir="column"
      gap={1}
    >
      <Box display="flex" alignItems="center" justifyContent="space-between">
        <Box>
          <Text fontWeight="medium" color="gray.900">
            {professional.name}
          </Text>
          <Text fontSize="sm" color="gray.500">
            {professional.email || professional.phone
              ? [professional.email, professional.phone]
                  .filter(Boolean)
                  .join(" · ")
              : "Sin información de contacto"}
            {professional.category ? ` · ${professional.category}` : ""}
          </Text>
          {assignedServices.length > 0 ? (
            <Box display="flex" gap={1} mt={1} flexWrap="wrap">
              {assignedServices.map((s) => (
                <Tag.Root key={s.id} size="sm" colorPalette="blue">
                  <Tag.Label>{s.name}</Tag.Label>
                </Tag.Root>
              ))}
            </Box>
          ) : null}
        </Box>
        <Box display="flex" alignItems="center" gap={2}>
          <Badge colorPalette={professional.active ? "green" : "gray"}>
            {professional.active ? "Activo" : "Inactivo"}
          </Badge>
          <form action={toggleAction}>
            <input type="hidden" name="professional_id" value={professional.id} />
            <input
              type="hidden"
              name="active"
              value={(!professional.active).toString()}
            />
            <IconButton
              type="submit"
              variant="ghost"
              size="sm"
              aria-label={professional.active ? "Desactivar" : "Activar"}
            >
              {professional.active ? "⏸" : "▶"}
            </IconButton>
          </form>
          <IconButton
            variant="ghost"
            size="sm"
            aria-label="Editar"
            onClick={() => setEditing(true)}
          >
            ✏️
          </IconButton>
          <form action={deleteAction}>
            <input type="hidden" name="professional_id" value={professional.id} />
            <IconButton
              type="submit"
              variant="ghost"
              size="sm"
              aria-label="Eliminar"
            >
              🗑
            </IconButton>
          </form>
        </Box>
      </Box>
      {toggleState?.error ? (
        <Text color="red.600" fontSize="xs" role="alert">
          {toggleState.error}
        </Text>
      ) : null}
      {deleteState?.error ? (
        <Text color="red.600" fontSize="xs" role="alert">
          {deleteState.error}
        </Text>
      ) : null}
    </Box>
  );
}
