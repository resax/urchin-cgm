# PRD — App de Turnos de Vigilancia ("Mi Puesto")

## Problema original
3 vigilantes (Canero/Exterior, Ampliación, Interior) que según hora y puesto deben saber
en qué zona estar. Se quiere una app Android con un widget que cambie de color y muestre
la hora de inicio y fin en cada zona. 3 móviles, cada uno configurable con su puesto.
Sin login.

## Decisiones del usuario
- Empezar por app completa con "widget dentro de la app" (widget de escritorio Android después del build).
- Selección de turno MANUAL con botones (no auto-detección).
- Cada móvil elige su puesto una vez; cambiable en Ajustes.
- Colores iguales a la tabla original.
- Festivos: el usuario los marca en un calendario dentro de la app.

## Arquitectura
- **Solo frontend** (Expo Router). Sin backend, sin login. Estado local con AsyncStorage
  vía `@/src/utils/storage`.
- Datos del cuadrante en `/app/frontend/src/data/schedule.ts` (5 turnos, 3 puestos).
- Lógica: `getShiftState` calcula la zona activa según la hora, el bloque contiguo de la
  misma zona (hora inicio/fin) y la zona siguiente. Turnos de noche cruzan medianoche.

## Pantallas
- `index.tsx`: selector de puesto (primera vez), cabecera con reloj, selector de turnos,
  widget grande a color con zona + horario, tarjeta "a continuación", cuadrante completo
  del puesto con fila activa resaltada, banner de festivo.
- `settings.tsx`: cambiar puesto, acceso a festivos, info sobre el widget de escritorio.
- `holidays.tsx`: calendario mensual para marcar/desmarcar festivos.

## Colores de zona
GARITA rojo, AZUL azul, NARANJA naranja, AMARILLA amarillo, VALLADO gris,
COMIDA/CENA negro, ONDA INTERIOR verde, sin ronda gris oscuro.

## Implementado (2026-06)
- [x] Selección de puesto persistente por móvil
- [x] 5 turnos manuales con selector horizontal
- [x] Widget grande con color + rango horario + tag (A/B) + zona siguiente
- [x] Cuadrante completo por puesto con fila activa
- [x] Calendario de festivos + banner

## Implementado (2026-07)
- [x] Detección AUTOMÁTICA del turno según fecha/hora/festivos (chip "Automático" por
      defecto). Regla de noche: la noche pertenece al día en que empieza (19:00→07:00).
      Fri→noche_vie, Sat/festivo→noche_sab, Sun→noche_dom, L-J→noche_lj, día finde/festivo→dia_finde.
      Entre semana de día = "Sin turno". El usuario solo elige su puesto; los turnos manuales
      siguen disponibles como override.
- [x] Zonas NARANJA y AMARILLA unificadas en "RONDA EXTERIOR" (naranja) — AMARILLA se
      normaliza a NARANJA en baseKey. CENA ahora verde.
- [x] Pantalla de Personalización (/customize) desde Ajustes: renombrar los 3 puestos,
      renombrar y recolorear cada zona (paleta de 10 colores, texto legible automático),
      guardado automático en local (config store) + botón Restablecer. Config aplicada en
      toda la app vía parámetro `zones` en los helpers.

## Implementado (2026-07, cont.)
- [x] Editor de horarios del cuadrante (/editor): editar zona/hora por tramo, añadir/borrar
      filas, restablecer turno. Guardado en local (custom_schedule) aplicado con setSchedule.
- [x] Eliminados los botones de turno de la principal: ahora SIEMPRE detección automática
      (barra informativa detected-bar). Selector de puesto se muestra al abrir la app.
- [x] Renombrados/colores: AZUL -> "CULATON" (mayúsculas, azul); CENA y COMIDA -> rosa.
      Migración automática de config por versión (CONFIG_VERSION=3) para móviles con config antigua.
- [x] Exportar/Importar configuración (/transfer): código base64 VIGIA1: con zonas, nombres,
      horarios y festivos; botones Copiar/Compartir e importar pegando el código.

## Backlog priorizado
- P0 (implementado, requiere build): Widget de pantalla de inicio de Android con
  react-native-android-widget. entry index.js registra el task handler (solo Android),
  plugin en app.json (widget "MiPuesto"), src/widget/*. NO testeable en web/Expo Go.
  Disclaimer autor añadido en Ajustes.
- P1: Auto-detección opcional del turno según día de la semana + festivos.
- P1: Notificación/aviso unos minutos antes de cada cambio de zona.
- P2: Compartir/exportar configuración entre los 3 móviles.

## Próximas acciones
1. Confirmar con el usuario que los datos del cuadrante son correctos.
2. Tras validar, implementar el widget nativo de escritorio (Android App Widget).
