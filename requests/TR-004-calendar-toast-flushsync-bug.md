# TR-004 — Calendar Toast flushSync Bug

## Tipo

Bugfix

---

## Síntoma

Al crear una reserva desde el calendario del dashboard, se muestra el error:

```
flushSync was called from inside a lifecycle method. React cannot flush when React
is already rendering. Consider moving this call to a scheduler task or micro task.
src/shared/components/ToastProvider.tsx (37:13) @ toast
```

La reserva se crea correctamente, pero el toast de éxito causa un loop infinito de re-renders y toasts.

## Causa raíz

El `useEffect` en `CalendarView.tsx` (línea 121) observa `createState.bookingId`. Cuando `useActionState` completa la server action, React re-renderiza el componente. El efecto dispara `toast()` que llama a `toaster.create()` de Chakra UI (Ark UI), el cual internamente usa `queueMicrotask` → `flushSync` para forzar una actualización sincrónica del DOM del toast. Como React ya está en medio de su ciclo de renderizado (procesando el efecto), `flushSync` lanza el error.

Además, como el cambio de estado del toast causa un re-render, el efecto se dispara de nuevo porque `createState.bookingId` sigue presente, causando un loop infinito de toasts.

## Solución

1. Agregar un `useRef` (`shownBookingRef`) para trackear qué `bookingId` ya mostró el toast, evitando loops.
2. Envolver `toast()` en `queueMicrotask()` para salir del ciclo de render de React antes de llamar a `toaster.create()`.

## Archivos modificados

- `src/domains/booking/components/CalendarView.tsx` — fix del useEffect

## QA

- Build: ✅ (compila sin errores)
- Lint: ✅ (sin errores nuevos, solo warnings pre-existentes)
- Functional: el toast se muestra una sola vez, sin errores de flushSync

## Restricciones

- No modificar el schema
- No crear migraciones
