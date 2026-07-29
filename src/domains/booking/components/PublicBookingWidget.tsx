"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Box, Text, Field, Input as ChakraInput } from "@chakra-ui/react";
import { Button } from "@/shared/components/Button";
import { slugify } from "@/shared/lib/slug";
import { getAvailableSlotsForBooking, type AvailableTimeSlot } from "@/domains/booking/actions/get-available-slots";
import type { Service } from "@/domains/services/types";
import type { ProfessionalWithServiceIds } from "@/domains/professionals/types";

type Props = {
  commerceSlug: string;
  services: Service[];
  professionals: ProfessionalWithServiceIds[];
};

function formatTime(iso: string): string {
  const d = new Date(iso);
  const hours = d.getHours();
  const minutes = d.getMinutes().toString().padStart(2, "0");
  const suffix = hours >= 12 ? "p.m." : "a.m.";
  const display = hours % 12 || 12;
  return `${display}:${minutes} ${suffix}`;
}

function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const day = date.getDate().toString().padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function todayStr(): string {
  return formatDate(new Date());
}

function utcIsoToCompact(iso: string): string {
  const d = new Date(iso);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  const h = String(d.getUTCHours()).padStart(2, "0");
  const min = String(d.getUTCMinutes()).padStart(2, "0");
  return `${y}${m}${day}T${h}${min}Z`;
}

export function PublicBookingWidget({ commerceSlug, services, professionals }: Props) {
  const router = useRouter();
  const [selectedServiceId, setSelectedServiceId] = useState("");
  const [selectedProfessionalId, setSelectedProfessionalId] = useState("");
  const [selectedDate, setSelectedDate] = useState(todayStr());
  const [slots, setSlots] = useState<AvailableTimeSlot[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);

  const selectedService = services.find((s) => s.id === selectedServiceId);

  const filteredProfessionals = selectedServiceId
    ? professionals.filter(
        (p) => p.active && p.service_ids.includes(selectedServiceId),
      )
    : professionals.filter((p) => p.active);

  useEffect(() => {
    if (!selectedProfessionalId || !selectedServiceId || !selectedDate) {
      setSlots([]);
      return;
    }
    const duration = selectedService?.duration_minutes ?? 30;
    const [y, m, d] = selectedDate.split("-").map(Number);
    let cancelled = false;
    setLoading(true);
    setSelectedSlot(null);
    getAvailableSlotsForBooking(selectedProfessionalId, y, m - 1, d, duration, new Date().getTimezoneOffset())
      .then((result) => {
        if (!cancelled) setSlots(result);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [selectedProfessionalId, selectedServiceId, selectedDate, selectedService?.duration_minutes]);

  const handleSlotClick = (slot: AvailableTimeSlot) => {
    setSelectedSlot(slot.start);
    const service = services.find((s) => s.id === selectedServiceId);
    const professional = professionals.find((p) => p.id === selectedProfessionalId);
    if (!service || !professional) return;
    const serviceSlug = slugify(service.name);
    const professionalSlug = slugify(professional.name);
    const datetime = utcIsoToCompact(slot.start);
    router.push(
      `/${commerceSlug}/book/${serviceSlug}/${professionalSlug}/${datetime}`,
    );
  };

  return (
    <Box display="flex" flexDir="column" gap={6}>
      <Box>
        <Text fontSize="lg" fontWeight="semibold" color="gray.900" mb={1}>
          Reserva tu cita
        </Text>
        <Text fontSize="sm" color="gray.500">
          Selecciona servicio, profesional, fecha y horario disponible
        </Text>
      </Box>

      <Box display="flex" flexDir="column" gap={4}>
        <Field.Root required>
          <Field.Label>Servicio</Field.Label>
          <select
            style={{
              display: "block",
              width: "100%",
              padding: "8px",
              border: "1px solid var(--chakra-colors-gray-200)",
              borderRadius: "6px",
              fontSize: "14px",
              background: "white",
            }}
            value={selectedServiceId}
            onChange={(e) => {
              setSelectedServiceId(e.target.value);
              setSelectedProfessionalId("");
              setSlots([]);
            }}
          >
            <option value="">Selecciona un servicio</option>
            {services
              .filter((s) => s.active)
              .map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.duration_minutes} min
                  {s.price != null ? ` · $${s.price.toFixed(2)}` : ""})
                </option>
              ))}
          </select>
        </Field.Root>

        <Field.Root required>
          <Field.Label>Profesional</Field.Label>
          <select
            style={{
              display: "block",
              width: "100%",
              padding: "8px",
              border: "1px solid var(--chakra-colors-gray-200)",
              borderRadius: "6px",
              fontSize: "14px",
              background: "white",
            }}
            value={selectedProfessionalId}
            onChange={(e) => {
              setSelectedProfessionalId(e.target.value);
              setSlots([]);
            }}
          >
            <option value="">Selecciona un profesional</option>
            {filteredProfessionals.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </Field.Root>

        <Field.Root required>
          <Field.Label>Fecha</Field.Label>
          <ChakraInput
            type="date"
            value={selectedDate}
            min={todayStr()}
            onChange={(e) => {
              setSelectedDate(e.target.value);
              setSelectedSlot(null);
            }}
          />
        </Field.Root>
      </Box>

      {loading ? (
        <Text fontSize="sm" color="gray.400" textAlign="center">
          Cargando horarios disponibles...
        </Text>
      ) : slots.length > 0 ? (
        <Box>
          <Text fontSize="sm" fontWeight="medium" color="gray.700" mb={2}>
            Horarios disponibles
          </Text>
          <Box display="flex" flexWrap="wrap" gap={2}>
            {slots.map((slot) => (
              <Button
                key={slot.start}
                variant={selectedSlot === slot.start ? "primary" : "secondary"}
                size="sm"
                onClick={() => handleSlotClick(slot)}
              >
                {formatTime(slot.start)}
              </Button>
            ))}
          </Box>
        </Box>
      ) : selectedProfessionalId ? (
        <Text fontSize="sm" color="gray.400" textAlign="center">
          No hay horarios disponibles para esta combinación.
        </Text>
      ) : null}
    </Box>
  );
}
