# TR-004b — Calendar Navigation useActionState Transition Warning

## Tipo

Bugfix

---

## Síntoma

Al navegar entre semanas en el calendario del dashboard (botones ← Ant, Hoy, Sig), se muestra el error en consola:

```
An async function with useActionState was called outside of a transition.
This is likely not what you intended (for example, isPending will not update correctly).
Either call the returned function inside startTransition, or pass it to an `action` or `formAction` prop.
```

## Causa raíz

`useActionState` devuelve un `fetchAction` que es un dispatch de server action. Llamar `fetchAction(fd)` directamente desde un `onClick` o un `useEffect` está fuera de una transición de React. React 19 requiere que los dispatches de `useActionState` se llamen dentro de `startTransition` o como `action`/`formAction` para que `isPending` se actualice correctamente.

## Solución

Envolver todas las llamadas a `fetchBookings()` (que internamente llama a `fetchAction(fd)`) en `startTransition`:

- `goToPrevWeek` → `startTransition(() => fetchBookings(d))`
- `goToNextWeek` → `startTransition(() => fetchBookings(d))`
- `goToToday` → `startTransition(() => fetchBookings(d))`
- `useEffect` (post creación de reserva) → `startTransition(() => fetchBookings(currentDate))`

## Archivos modificados

- `src/domains/booking/components/CalendarView.tsx` — import `startTransition` + wrap calls

## QA

- Build: ✅
- Lint: ✅

## Restricciones

- No modificar el schema
- No crear migraciones
