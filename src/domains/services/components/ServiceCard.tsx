"use client";

import { useState, useActionState } from "react";
import { Box, Text, Grid, Badge, IconButton } from "@chakra-ui/react";
import { toggleService } from "@/domains/services/actions/toggle-service";
import { deleteService } from "@/domains/services/actions/delete-service";
import { ServiceForm } from "@/domains/services/components/ServiceForm";
import type { Service } from "@/domains/services/types";

type Props = {
  service: Service;
  commerceId: string;
};

export function ServiceCard({ service, commerceId }: Props) {
  const [editing, setEditing] = useState(false);
  const [toggleState, toggleAction] = useActionState(toggleService, {
    error: null as string | null,
  });
  const [deleteState, deleteAction] = useActionState(deleteService, {
    error: null as string | null,
  });

  if (editing) {
    return (
      <Box borderWidth={1} borderColor="gray.200" rounded="lg" p={4}>
        <ServiceForm
          commerceId={commerceId}
          service={service}
          onSuccess={() => setEditing(false)}
        />
      </Box>
    );
  }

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
        <Grid gap={1}>
          <Text fontWeight="medium" color="gray.900">
            {service.name}
          </Text>
          <Text fontSize="sm" color="gray.500">
            {service.duration_minutes} min
            {service.buffer_before_minutes > 0
              ? ` · ${service.buffer_before_minutes}min before`
              : ""}
            {service.buffer_after_minutes > 0
              ? ` · ${service.buffer_after_minutes}min after`
              : ""}
            {service.price != null ? ` · $${service.price.toFixed(2)}` : ""}
          </Text>
          {service.description ? (
            <Text fontSize="xs" color="gray.400">
              {service.description}
            </Text>
          ) : null}
        </Grid>
        <Box display="flex" alignItems="center" gap={2}>
          <Badge colorPalette={service.active ? "green" : "gray"}>
            {service.active ? "Activo" : "Inactivo"}
          </Badge>
          <form action={toggleAction}>
            <input type="hidden" name="service_id" value={service.id} />
            <input
              type="hidden"
              name="active"
              value={(!service.active).toString()}
            />
            <IconButton
              type="submit"
              variant="ghost"
              size="sm"
              aria-label={service.active ? "Desactivar" : "Activar"}
            >
              {service.active ? "⏸" : "▶"}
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
            <input type="hidden" name="service_id" value={service.id} />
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
