# Fase 35.6 — Micrófono bloqueado: guía clara una sola vez, sin errores repetidos

Fecha: 2026-12-06. Parche pequeño sobre la Fase 35.5, sin tocar ninguna
función del POS, el chat de texto, las respuestas Q1–Q10 ni la voz de
lectura.

## Qué pasaba (video de Gerzon, verificado)

El chat de Lubita SÍ abre (la 35.5 funcionó) y el lorito flotante se ve
bien. Pero al tocar el micrófono 4 veces, el chat se llenó de 4 pares
repetidos:

> Escuchando… habla en español.
> No pude escucharte (not-allowed). Escríbeme tu pregunta.

Causa: Gerzon abre el POS en la **vista previa de Acode**, que no da
acceso al micrófono. El reconocimiento de voz (Web Speech API) falla
con el error `not-allowed` en cada intento, y el código viejo agregaba
los dos mensajes por cada intento sin retirar ninguno.

## Qué cambió

- **Guía clara, una sola vez.** Cuando el error es `not-allowed` o
  `service-not-allowed` (permiso denegado o bloqueado), el chat muestra
  UNA sola vez esta guía, sin el código crudo como mensaje principal:

  > El navegador bloqueó el micrófono y por eso no te escucho. Abre el
  > POS en Chrome Android y permite el micrófono cuando Chrome lo pida
  > (o toca el candado junto a la dirección → Permisos → Micrófono →
  > Permitir). La vista previa de Acode no da acceso al micrófono.
  > Puedes escribirme tu pregunta o tocar un chip de ejemplo.

- **Sin apilar errores.** Si el último mensaje ya es esa guía, no se
  agrega otra igual: 4 toques al micrófono con el permiso bloqueado
  dejan UNA guía, no 8 mensajes.
- **Sin interino huérfano.** Al fallar, el mensaje "Escuchando… habla
  en español." se retira en vez de quedarse junto al error.
- **Los demás errores igual que antes.** `no-speech`, `network`,
  `audio-capture` y cualquier otro siguen mostrando su mensaje actual
  ("No pude escucharte (código). Escríbeme tu pregunta."), también sin
  dejar el interino.

## Requisito (importante)

Igual que antes: copia el HTML nuevo y el `sw.js` (caché
`pos-hibrido-v35-6`) en la carpeta del POS en el teléfono y recarga.

## Instalación

1. Copia `POS_HIBRIDO_DESARROLLO_FASE35.html` y `sw.js` en la misma
   carpeta donde están los demás archivos del POS.
2. Recarga la app.
3. Para que la voz escuche de verdad: abre el POS en **Chrome Android**
   (no en la vista previa de Acode) y permite el micrófono cuando
   Chrome lo pida. La vista previa de Acode no da acceso al micrófono.
   El texto siempre funciona en cualquier vista.

## Archivos

- `POS_HIBRIDO_DESARROLLO_FASE35.html` — SHA-256
  `b7518ce03d4a594d08b1c44860cf19558f85cd4353d2909dc994920b38648fd3`
  (709,147 bytes; la 35.5 era `433d56d0…`, 707,480 bytes).
- `sw.js` — caché `pos-hibrido-v35-6`.
- `lubita.png`, `manifest.webmanifest`, `icon-192.png`, `icon-512.png`,
  `firebase.json`, `firestore.rules` — byte-idénticos a Fase 35.5.

## Verificación (harness jsdom propio, `/tmp/harness36/voice-test.js`)

**Fase 35.6: 28/28 PASS, "TODO PASA":**

- `not-allowed` → la guía aparece 1 vez, sin "Escuchando…" huérfano,
  sin el mensaje viejo, 1 sola burbuja en total.
- 4× `not-allowed` seguidos → la guía sigue siendo 1 sola, 1 burbuja.
- `service-not-allowed` → misma guía, sin duplicar.
- `no-speech`, `network`, `audio-capture` → su mensaje actual, sin
  interino huérfano.
- La guía no lleva el código crudo; menciona Chrome Android, el
  candado → Permisos → Micrófono → Permitir, Acode, y que escribir o
  tocar un chip funciona.
- `onresult` (voz que sí funciona) transcribe y Lubita responde; el
  chat de texto (escribir y enviar) responde igual que antes.
- Regresión: el botón flotante sigue abriendo el chat de Lubita.

**Control en Fase 35.5: HAY FALLOS (el harness sí detecta el fallo
viejo):** 4× `not-allowed` dejan 8 burbujas (4 pares repetidos, como
en el video de Gerzon), 0 guías, interinos huérfanos.

Además: diff 35.5 → 35.6 solo con los cambios del manejo de voz;
scripts 24/24 balanceados; el bloque tocado pasa `node --check`;
`sw.js` pasa `node --check`; 0 ids duplicados; 0 referencias a
`lubita.png` en el HTML.

Nota del harness: en jsdom el segundo `.click()` sobre el mismo botón
no dispara su `onclick` (comprobado también con "Enviar"); en el
teléfono real los 4 toques sí intentaron, como muestra el video. Por
eso el harness usa el clic real solo en el primer intento y llamadas
directas a `lubitaHablar33()` en los siguientes (es lo mismo que el
`onclick` ejecuta).

## Límites honestos

- jsdom no es un teléfono Android: Gerzon debe confirmar en su
  teléfono que con el micrófono bloqueado (Acode) ve la guía clara
  una sola vez en vez del error repetido, y que en Chrome, con el
  permiso permitido, el micrófono ya escucha.
- Los errores del harness (`fetch is not defined`,
  `firebase-functions-compat.js`, `innerHTML` en null durante el
  `render()` inicial con Firebase sin cargar) son artefactos de jsdom
  y un error preexistente idéntico en 35.4/35.5; no los introduce esta
  fase y no impiden el chat.
- Esta fase no cambia nada de la voz en sí: si el navegador no da el
  permiso, la voz no puede escuchar; la solución es abrir el POS en
  Chrome Android con el permiso permitido (o escribir la pregunta).
