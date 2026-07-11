import { useEffect, useState } from "react";

// Reloj que se actualiza cada 15 segundos.
export function useNow(intervalMs = 15000): Date {
  const [now, setNow] = useState<Date>(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}
