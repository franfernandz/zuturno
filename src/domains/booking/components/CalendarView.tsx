"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useActionState, startTransition } from "react";
import {
  Box,
  Button as ChakraButton,
  HStack,
  Text,
  VStack,
  Badge,
  Heading,
  Stack,
  Field,
  Input,
  NativeSelect,
} from "@chakra-ui/react";
import { Button } from "@/shared/components/Button";
import { CardBox } from "@/shared/components/CardBox";
import { getCalendarBookings } from "@/domains/booking/actions/get-calendar-bookings";
import { updateBookingStatus } from "@/domains/booking/actions/update-booking-status";
import { cancelBooking } from "@/domains/booking/actions/cancel-booking";
import { deleteBooking } from "@/domains/booking/actions/delete-booking";
import { createBooking } from "@/domains/booking/actions/create-booking";
import { exportWeeklyIcs } from "@/domains/booking/actions/export-weekly-ics";
import { useToast } from "@/shared/components/ToastProvider";
import type { BookingWithRelations } from "@/domains/booking/types";

const START_HOUR = 8;
const END_HOUR = 20;
const TOTAL_SLOTS = (END_HOUR - START_HOUR) * 2;
const SLOT_H = 44;

const timeSlots = Array.from({ length: TOTAL_SLOTS }, (_, i) => {
  const hour = Math.floor(i / 2) + START_HOUR;
  const minute = (i % 2) * 30;
  return `${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`;
});

const DAY_NAMES = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

function getWeekStart(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function formatDate(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function slotIndex(dt: Date): number {
  const h = dt.getHours() + dt.getMinutes() / 60;
  return Math.round((h - START_HOUR) * 2);
}

function pixelTop(dt: Date): number {
  return slotIndex(dt) * SLOT_H;
}

function pixelHeight(minutes: number): number {
  return (minutes / 30) * SLOT_H;
}

function fmtTime(d: Date): string {
  const h = d.getHours();
  const m = d.getMinutes();
  const period = h >= 12 ? "p.m." : "a.m.";
  const hour12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${hour12}:${m.toString().padStart(2, "0")} ${period}`;
}

const STATUS_COLORS: Record<string, string> = {
  pending: "yellow",
  confirmed: "blue",
  in_progress: "green",
  completed: "gray",
  cancelled: "red",
};

type Props = {
  commerceId: string;
  services: { id: string; name: string; duration_minutes: number }[];
  professionals: { id: string; name: string }[];
  initialBookings?: BookingWithRelations[];
};

export function CalendarView({
  commerceId,
  services,
  professionals,
  initialBookings,
}: Props) {
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [selectedBooking, setSelectedBooking] =
    useState<BookingWithRelations | null>(null);
  const [showNewForm, setShowNewForm] = useState(false);
  const [prefillTime, setPrefillTime] = useState("");

  const weekStart = useMemo(() => getWeekStart(currentDate), [currentDate]);
  const days = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const d = new Date(weekStart);
        d.setDate(d.getDate() + i);
        return d;
      }),
    [weekStart],
  );

  const [fetchState, fetchAction] = useActionState(getCalendarBookings, {
    error: null as string | null,
    bookings: initialBookings ?? [],
  });

  const [updateState, updateAction] = useActionState(updateBookingStatus, {
    error: null as string | null,
  });

  const [cancelState, cancelAction] = useActionState(cancelBooking, {
    error: null as string | null,
  });

  const [deleteState, deleteAction] = useActionState(deleteBooking, {
    error: null as string | null,
  });

  const [createState, createAction] = useActionState(
    createBooking,
    { error: null, bookingId: undefined } as { error: null; bookingId: undefined },
  );

  const [exportState, exportAction] = useActionState(exportWeeklyIcs, {
    error: null as string | null,
    icsContent: null as string | null,
  });

  const weekLabel = `${days[0].toLocaleDateString("en", { month: "short", day: "numeric" })} — ${days[6].toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" })}`;

  const { toast } = useToast();
  const shownBookingRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (createState.bookingId && createState.bookingId !== shownBookingRef.current) {
      shownBookingRef.current = createState.bookingId;
      setShowNewForm(false);
      setSelectedBooking(null);
      queueMicrotask(() => {
        toast("Reserva creada exitosamente", "success");
      });
      startTransition(() => fetchBookings(currentDate));
    }
  }, [createState.bookingId, currentDate, toast]);

  useEffect(() => {
    if (cancelState.error === null) {
      setSelectedBooking(null);
      startTransition(() => fetchBookings(currentDate));
    }
  }, [cancelState, currentDate]);

  useEffect(() => {
    if (deleteState.error === null) {
      setSelectedBooking(null);
      startTransition(() => fetchBookings(currentDate));
    }
  }, [deleteState, currentDate]);

  useEffect(() => {
    if (updateState.error === null) {
      startTransition(() => fetchBookings(currentDate));
    }
  }, [updateState, currentDate]);

  useEffect(() => {
    if (exportState.icsContent) {
      const blob = new Blob([exportState.icsContent], { type: "text/calendar;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      window.open(
        `https://calendar.google.com/calendar/u/0/r/day?tab=wc`,
        "_blank",
      );
      const a = document.createElement("a");
      a.href = url;
      a.download = `reservas-${weekLabel.replace(/\s/g, "-")}.ics`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    }
  }, [exportState.icsContent, weekLabel]);

  function fetchBookings(date: Date) {
    const fd = new FormData();
    const start = getWeekStart(date);
    const end = new Date(start);
    end.setDate(end.getDate() + 6);
    end.setHours(23, 59, 59, 999);
    fd.set("commerce_id", commerceId);
    fd.set("start_date", start.toISOString());
    fd.set("end_date", end.toISOString());
    fetchAction(fd);
  }

  const goToPrevWeek = useCallback(() => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() - 7);
    setCurrentDate(d);
    startTransition(() => fetchBookings(d));
  }, [currentDate]);

  const goToNextWeek = useCallback(() => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() + 7);
    setCurrentDate(d);
    startTransition(() => fetchBookings(d));
  }, [currentDate]);

  const goToToday = useCallback(() => {
    const d = new Date();
    setCurrentDate(d);
    startTransition(() => fetchBookings(d));
  }, []);

  const bookings = fetchState.bookings;

  const dayBookings = useMemo(() => {
    const map: Record<string, BookingWithRelations[]> = {};
    for (const b of bookings) {
      const key = formatDate(new Date(b.start_datetime));
      if (!map[key]) map[key] = [];
      map[key].push(b);
    }
    return map;
  }, [bookings]);

  function handleSlotClick(day: Date, timeIndex: number) {
    const hour = Math.floor(timeIndex / 2) + START_HOUR;
    const minute = (timeIndex % 2) * 30;
    const local = new Date(day);
    local.setHours(hour, minute, 0, 0);
    const pad = (n: number) => n.toString().padStart(2, "0");
    const y = local.getFullYear();
    const m = pad(local.getMonth() + 1);
    const d = pad(local.getDate());
    const h = pad(local.getHours());
    const min = pad(local.getMinutes());
    setPrefillTime(`${y}-${m}-${d}T${h}:${min}`);
    setShowNewForm(true);
    setSelectedBooking(null);
  }

  function handleBookingClick(booking: BookingWithRelations) {
    setSelectedBooking(selectedBooking?.id === booking.id ? null : booking);
    setShowNewForm(false);
  }

  const gridHeight = TOTAL_SLOTS * SLOT_H;

  return (
    <VStack align="stretch" spaceY={4}>
      {/* Toolbar */}
      <Box
        display="flex"
        alignItems="center"
        justifyContent="space-between"
        flexWrap="wrap"
        gap={2}
      >
        <HStack gap={2}>
          <ChakraButton size="sm" variant="outline" onClick={goToPrevWeek}>
            ← Ant
          </ChakraButton>
          <ChakraButton size="sm" variant="outline" onClick={goToToday}>
            Hoy
          </ChakraButton>
          <ChakraButton size="sm" variant="outline" onClick={goToNextWeek}>
            Sig →
          </ChakraButton>
          <Text fontWeight="medium" fontSize="sm" minW="200px">
            {weekLabel}
          </Text>
          <form action={exportAction} style={{ display: "inline-flex" }}>
            <input type="hidden" name="commerce_id" value={commerceId} />
            <input type="hidden" name="start_date" value={days[0].toISOString()} />
            <input type="hidden" name="end_date" value={(() => {
              const end = new Date(days[6]);
              end.setHours(23, 59, 59, 999);
              return end.toISOString();
            })()} />
            <ChakraButton type="submit" size="sm" colorPalette="orange">
              Añadir agenda semanal a Google Calendar
            </ChakraButton>
          </form>
          {exportState.error && (
            <Text color="fg.error" fontSize="xs" role="alert">
              {exportState.error}
            </Text>
          )}
        </HStack>
        <Button
          size="sm"
          onClick={() => {
            setShowNewForm(!showNewForm);
            setSelectedBooking(null);
          }}
        >
          {showNewForm ? "Cancelar" : "+ Nueva Reserva"}
        </Button>
      </Box>

      {fetchState.error && (
        <Text color="fg.error" fontSize="sm">
          {fetchState.error}
        </Text>
      )}

      {/* New Booking Form */}
      {showNewForm && (
        <CardBox p={4} bg="gray.50" noHover>
          <Heading size="sm" mb={3}>
            Nueva Reserva Manual
          </Heading>
          <form action={createAction}>
            <input type="hidden" name="commerce_id" value={commerceId} />
            <Stack spaceY={3} maxW="md">
              <Field.Root required>
                <Field.Label>Servicio</Field.Label>
                <NativeSelect.Root>
                  <NativeSelect.Field name="service_id">
                    <option value="" disabled>
                      Seleccionar servicio
                    </option>
                    {services.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.duration_minutes} min)
                      </option>
                    ))}
                  </NativeSelect.Field>
                </NativeSelect.Root>
              </Field.Root>

              <Field.Root required>
                <Field.Label>Profesional</Field.Label>
                <NativeSelect.Root>
                  <NativeSelect.Field name="professional_id">
                    <option value="" disabled>
                      Seleccionar profesional
                    </option>
                    {professionals.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </NativeSelect.Field>
                </NativeSelect.Root>
              </Field.Root>

              <Field.Root required>
                <Field.Label>Hora de inicio</Field.Label>
                <Input
                  type="datetime-local"
                  name="start_datetime"
                  defaultValue={prefillTime}
                />
              </Field.Root>

              <Field.Root required>
                <Field.Label>Nombre del cliente</Field.Label>
                <Input name="customer_name" placeholder="Nombre del cliente" />
              </Field.Root>

              <Field.Root required>
                <Field.Label>Correo electrónico</Field.Label>
                <Input name="customer_email" type="email" />
              </Field.Root>

              <Field.Root>
                <Field.Label>Teléfono</Field.Label>
                <Input name="customer_phone" type="tel" />
              </Field.Root>

              <Field.Root>
                <Field.Label>Notas</Field.Label>
                <Input name="notes" />
              </Field.Root>

              <Button type="submit" size="sm">
                Crear Reserva
              </Button>

              {createState.error && (
                <Text color="fg.error" fontSize="sm">
                  {createState.error}
                </Text>
              )}
            </Stack>
          </form>
        </CardBox>
      )}

      {/* Calendar Grid */}
      <Box overflowX="auto" borderWidth="1px" borderRadius="lg">
        {/* Day headers */}
        <Box
          display="grid"
          gridTemplateColumns={`80px repeat(7, 1fr)`}
          minW="700px"
          borderBottomWidth="2px"
        >
          <Box />
          {days.map((d, i) => (
            <Box key={i} p={1} textAlign="center" bg="gray.50">
              <Text textStyle="xs" fontWeight="bold">
                {DAY_NAMES[i]}
              </Text>
              <Text textStyle="xs" color="fg.muted">
                {d.getDate()}
              </Text>
            </Box>
          ))}
        </Box>

        {/* Time + Day columns */}
        <Box display="grid" gridTemplateColumns={`80px repeat(7, 1fr)`} minW="700px">
          {/* Time labels */}
          <Box>
            {timeSlots.map(
              (t, i) =>
                i % 2 === 0 && (
                  <Box
                    key={t}
                    height={`${SLOT_H * 2}px`}
                    borderBottomWidth="1px"
                    px={1}
                    textStyle="xs"
                    color="fg.muted"
                    lineHeight={`${SLOT_H * 2}px`}
                  >
                    {t}
                  </Box>
                ),
            )}
          </Box>

          {/* Day columns with bookings */}
          {days.map((day, dayIdx) => {
            const dateKey = formatDate(day);
            const dayBks = dayBookings[dateKey] ?? [];

            return (
              <Box
                key={dayIdx}
                position="relative"
                height={`${gridHeight}px`}
                borderLeftWidth="1px"
              >
                {/* Slot background rows for grid lines */}
                {timeSlots.map((_t, i) => (
                  <Box
                    key={i}
                    height={`${SLOT_H}px`}
                    borderBottomWidth="1px"
                    cursor="pointer"
                    _hover={{ bg: "gray.50" }}
                    onClick={() => handleSlotClick(day, i)}
                  />
                ))}

                {/* Bookings */}
                {dayBks.map((b) => {
                  const bStart = new Date(b.start_datetime);
                  const bEnd = new Date(b.end_datetime);
                  const dur =
                    (bEnd.getTime() - bStart.getTime()) / 60000;
                  const top = pixelTop(bStart);
                  const h = pixelHeight(dur);
                  const isSelected = selectedBooking?.id === b.id;

                  return (
                    <Box
                      key={b.id}
                      position="absolute"
                      top={`${top}px`}
                      left="2px"
                      right="2px"
                      height={`${h}px`}
                      bg={`${STATUS_COLORS[b.status] ?? "gray"}.100`}
                      borderLeftWidth="3px"
                      borderLeftColor={
                        `${STATUS_COLORS[b.status] ?? "gray"}.500`
                      }
                      borderRadius="sm"
                      px={1}
                      cursor="pointer"
                      overflow="hidden"
                      zIndex={isSelected ? 10 : 2}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleBookingClick(b);
                      }}
                      _hover={{ opacity: 0.85 }}
                      title={`${b.service.name} — ${b.customer.name}`}
                      {...(isSelected
                        ? {
                            boxShadow: "0 0 0 2px var(--chakra-colors-blue-500)",
                            borderColor: "blue.500",
                            borderWidth: "1px",
                          }
                        : {})}
                    >
                      <Text
                        textStyle="xs"
                        fontWeight="bold"
                        lineHeight="1.2"
                        css={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                      >
                        {b.service.name}
                      </Text>
                      <Text
                        textStyle="2xs"
                        lineHeight="1.2"
                        color="fg.muted"
                        css={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                      >
                                                {fmtTime(bStart)}{" "}
                        — {b.customer.name}
                      </Text>
                    </Box>
                  );
                })}
              </Box>
            );
          })}
        </Box>
      </Box>

      {/* Selected Booking Detail */}
      {selectedBooking && (
        <CardBox p={4}>
          <Heading size="sm" mb={3}>
            Detalles de la Reserva
          </Heading>
          <VStack align="stretch" spaceY={2}>
            <Box display="flex" justifyContent="space-between">
              <Text fontWeight="medium">Servicio</Text>
              <Text>{selectedBooking.service.name}</Text>
            </Box>
            <Box display="flex" justifyContent="space-between">
              <Text fontWeight="medium">Profesional</Text>
              <Text>{selectedBooking.professional.name}</Text>
            </Box>
            <Box display="flex" justifyContent="space-between">
              <Text fontWeight="medium">Cliente</Text>
              <Text>
                {selectedBooking.customer.name}
                {selectedBooking.customer.email
                  ? ` · ${selectedBooking.customer.email}`
                  : ""}
              </Text>
            </Box>
            <Box display="flex" justifyContent="space-between">
              <Text fontWeight="medium">Hora</Text>
              <Text>
                {fmtTime(new Date(selectedBooking.start_datetime))}{" "}
                —{" "}
                {fmtTime(new Date(selectedBooking.end_datetime))}
              </Text>
            </Box>
            <Box display="flex" justifyContent="space-between">
              <Text fontWeight="medium">Estado</Text>
              <Badge colorPalette={STATUS_COLORS[selectedBooking.status] ?? "gray"}>
                {selectedBooking.status}
              </Badge>
            </Box>
          </VStack>

          {(updateState.error ?? cancelState.error ?? deleteState.error) && (
            <Text color="fg.error" fontSize="sm" mt={2}>
              {updateState.error ?? cancelState.error ?? deleteState.error}
            </Text>
          )}

          {selectedBooking.status !== "cancelled" &&
            selectedBooking.status !== "completed" && (
              <HStack gap={2} mt={3}>
                {selectedBooking.status === "pending" && (
                  <form action={updateAction}>
                    <input
                      type="hidden"
                      name="booking_id"
                      value={selectedBooking.id}
                    />
                    <input type="hidden" name="status" value="confirmed" />
                    <Button type="submit" size="sm">
                      Confirmar
                    </Button>
                  </form>
                )}
                {selectedBooking.status === "confirmed" && (
                  <form action={updateAction}>
                    <input
                      type="hidden"
                      name="booking_id"
                      value={selectedBooking.id}
                    />
                    <input type="hidden" name="status" value="in_progress" />
                    <ChakraButton type="submit" size="sm" colorPalette="green">
                      Iniciar
                    </ChakraButton>
                  </form>
                )}
                {selectedBooking.status === "in_progress" && (
                  <form action={updateAction}>
                    <input
                      type="hidden"
                      name="booking_id"
                      value={selectedBooking.id}
                    />
                    <input type="hidden" name="status" value="completed" />
                    <ChakraButton type="submit" size="sm" colorPalette="gray">
                      Completar
                    </ChakraButton>
                  </form>
                )}
                <form action={cancelAction}>
                  <input
                    type="hidden"
                    name="booking_id"
                    value={selectedBooking.id}
                  />
                  <ChakraButton
                    type="submit"
                    size="sm"
                    colorPalette="red"
                    variant="outline"
                  >
                    Cancelar
                  </ChakraButton>
                </form>
              </HStack>
            )}

          {selectedBooking.status === "cancelled" && (
            <HStack gap={2} mt={3}>
              <form action={deleteAction}>
                <input
                  type="hidden"
                  name="booking_id"
                  value={selectedBooking.id}
                />
                <ChakraButton type="submit" size="sm" colorPalette="red">
                  Eliminar
                </ChakraButton>
              </form>
            </HStack>
          )}
        </CardBox>
      )}
    </VStack>
  );
}
