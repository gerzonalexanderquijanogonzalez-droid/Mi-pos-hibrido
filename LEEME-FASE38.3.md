# LEEME — Fase 38.3: el icono de la app es el logo "POS lubita"

## Lo primero, Gerzon: Lubita NO se tocó

Solo cambió el **icono de la app** (el que se ve en la pantalla
principal del teléfono). Lubita, tu asistente, queda **exactamente
igual**: su voz, su chat, su memoria, sus respuestas de negocio, el
clima, Gemini y el lorito animado dentro de la app no se modificaron
nada. El HTML es byte-idéntico al de Fase 38.1 y 38.2 (mismo SHA
`d58ae85a…`). No cambió la lógica, no cambiaron las reglas de
Firestore (v31, sin cambios) y no se tocó ningún botón ni pantalla.

## Qué cambió

- `icon-192.png` e `icon-512.png`: ahora son el logo que Gerzon
  mandó — la lorita plana en el círculo rojo con el listón
  "POS lubita" (archivo fuente: `logo-pos-lubita.webp`, guardado en
  este paquete). Antes era el recorte de la cara de Lubita de la
  Fase 38.2; el cuadro azul "POS" quedó atrás desde la Fase 38.2.
- `sw.js`: la caché pasó a `pos-hibrido-v38-3`, para que el teléfono
  tome los iconos nuevos y no se quede con los de antes.
- `package.json`: versión 38.3.0.
- Tests: `html-static383.test.js` pincha los SHA de los iconos
  nuevos y prohíbe los de Fase 38.2 y los del cuadro azul viejo;
  `regression383.test.js` sigue re-corriendo las fases anteriores.
  (El spawn de Fase 38.2 se añade a la regresión cuando su corrida
  completa confirme los conteos; no se adivinan los números.)

## Instalación (igual que antes)

Sube los 9 archivos del ZIP al mismo repositorio `Mi-pos-híbrido`
(rama `main`), espera 1–2 minutos y abre en Chrome:

https://gerzonalexanderquijanogonzalez-droid.github.io/Mi-pos-hibrido/POS_HIBRIDO_DESARROLLO_FASE38.html

Es la **misma dirección** que la Fase 38, porque el archivo HTML se
llama igual. Después, en Chrome, menú (⋮) → **"Instalar
aplicación"**. En tu pantalla principal aparece el logo de Lubita
con el nombre "Mi POS".

Si ya tenías instalada la app con el icono anterior, desinstálala
de la pantalla principal y vuelve a instalarla, para que tome el
logo nuevo (la caché vieja puede seguir mostrando el icono
anterior).

## Pruebas

- Suites nuevas y heredadas: `fase38` 46/46, `html-static383`
  22/22 (incluye el pin de los iconos del logo nuevo y la
  prohibición de los iconos de Fase 38.2 y del cuadro azul viejo),
  `integration38` 20/20, `fase381` 8/8.
- Regresión completa (`regression383`): re-corre Fase 31 (42/42),
  Fase 33 (98/98), Fase 34 (108/108), Fase 35 (74/74), Fase 37
  (84 pass, 0 fail, 3 en skip), Fase 38 (92 pass, 0 fail, 3 en
  skip) y Fase 38.1 (102 pass, 0 fail, 3 en skip).
- Emulator: en skip (bloqueo HTTP/2 conocido en esta máquina;
  necesita una PC con Java 21).

## Pruebas en el teléfono (pendientes)

- **Icono:** después de instalar, el icono en la pantalla principal
  debe ser el logo "POS lubita" (la lorita en el círculo rojo con
  el listón). Si sale el recorte de antes o el azul, avísame.
- **T-16 (memoria):** decirle su nombre, cerrar la app, reabrir y
  preguntar "¿cómo me llamo?".
- **T-17 (ventas de tarde):** venta hecha después de las 18:00
  contada el mismo día en "¿cuánto vendí hoy?" y en "¿qué debo
  pedir?", y al día siguiente en "ayer" sin duplicar.
