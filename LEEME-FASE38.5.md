# LEEME — Fase 38.5: el modelo de Gemini fue retirado por Google

## Lo primero, Gerzon: tu clave está bien

El error 404 que te salió en el chat de Lubita ("Gemini devolvió un error (código 404)") **no es tu clave**. Una clave mala da error 400 y una API sin habilitar da 403. El 404 significa que **el modelo ya no existe**: Google apagó `gemini-2.0-flash` el 1 de junio de 2026 y todas las llamadas a ese modelo devuelven 404 NOT_FOUND ("models/gemini-2.0-flash is not found"). Por eso Lubita te contestaba bien con tus datos locales y fallaba solo cuando intentaba usar Gemini.

## Qué cambió (3 cosas y nada más)

1. **El modelo de Gemini.** En el HTML, las dos líneas del modelo pasaron de `gemini-2.0-flash` a **`gemini-3.6-flash`** (la constante `LUBITA_GEMINI_MODELO37` y la URL `LUBITA_GEMINI_URL37`). Es el reemplazo oficial que Google recomienda para `gemini-2.0-flash` en su página de deprecaciones, y sigue siendo gratis: en la página de precios de la API, el nivel gratuito de `gemini-3.6-flash` es "Free of charge" tanto en entrada como en salida. Ojo: `gemini-3.5-flash` también quedó retirado (Google lo enruta automáticamente a `gemini-3.6-flash`), por eso no se usó ese.
   - Fuentes oficiales (consultadas el 2026-12-08): página de deprecaciones de la API de Gemini (`ai.google.dev/gemini-api/docs/deprecations`, sección "Gemini 2.0 models": `gemini-2.0-flash`, apagado el 1 de junio de 2026, reemplazo recomendado `gemini-3.6-flash`; sección "Gemini 3 models": `gemini-3.5-flash`, reemplazo recomendado `gemini-3.6-flash`); página de modelos (`ai.google.dev/gemini-api/docs/models`: Gemini 3.6 Flash con insignia "Stable"); página de precios (`ai.google.dev/gemini-api/docs/pricing`, sección "Gemini 3.6 Flash": nivel gratuito "Free of charge").
2. **Lubita ahora dice por qué falla con un 404.** Antes, el error 404 caía en el mensaje genérico ("Gemini devolvió un error (código 404)... revisa tu clave"), que hacía creer que la clave era el problema. Ahora Lubita dice: "El modelo de Gemini fue retirado por Google (error 404). Tu clave está bien: el modelo que usaba Lubita ya no existe y hay que actualizarlo en el código." Sigue el mismo patrón de los mensajes de 400/403/429 y se agregó en los dos respondedores (el helper `lubitaGeminiErrorTexto384`, igual en el HTML y en `f384-logic.js`).
3. **La caché del service worker.** `sw.js` pasó de `pos-hibrido-v38-4` a `pos-hibrido-v38-5`, para que el teléfono tome la versión nueva y no se quede con la vieja en caché.

## Qué NO cambió

Nada más. Lubita queda exactamente igual: su voz, su chat, su memoria, sus respuestas de negocio, el clima, el icono "POS lubita" y el loro animado no se modificaron. Tampoco cambiaron las reglas de Firestore (v31), las funciones del servidor (ya desplegadas), el plan, ni la clave de Gemini (sigue viviendo solo en tu teléfono, en localStorage). El HTML se llama igual que antes (`POS_HIBRIDO_DESARROLLO_FASE38.html`) y la dirección de GitHub Pages **no cambia**.

## Instalación (igual que antes)

Los mismos 9 archivos a GitHub Pages, misma URL. Sube a tu repositorio `Mi-pos-híbrido` estos archivos (carpeta `POS-HIBRIDO-FASE38.5/` dentro del ZIP `POS-HIBRIDO-FASE38.5-INSTALACION.zip`):

1. `POS_HIBRIDO_DESARROLLO_FASE38.html` (mismo nombre, misma URL)
2. `manifest.webmanifest`
3. `sw.js` (caché `pos-hibrido-v38-5`, para que el teléfono tome la versión nueva)
4. `lubita.png`
5. `icon-192.png`
6. `icon-512.png`
7. `firebase.json`
8. `firestore.rules` (v31, sin cambios)
9. `LEEME-FASE38.5.md` (este archivo)

URL: `https://gerzonalexanderquijanogonzalez-droid.github.io/Mi-pos-hibrido/POS_HIBRIDO_DESARROLLO_FASE38.html`

Si el teléfono sigue mostrando la versión vieja, cierra la app por completo y vuelve a abrirla; si persiste, desinstala la PWA y vuelve a instalarla desde la misma dirección.

## Pruebas (corridas de verdad en esta máquina, TZ=America/Mexico_City)

- **Nuevas Fase 38.5:** 2 casos nuevos en `tests/fase384.test.js` (el 404 dice que el modelo fue retirado y que la clave está bien; el 404 con el cuerpo real de Google `NOT_FOUND` da el mismo mensaje sin culpar a la clave) + el 404 incluido en el bucle "todos los mensajes terminan ofreciendo seguir con el negocio"; test estático actualizado (`tests/html-static384.test.js`: el modelo es `gemini-3.6-flash` en exactamente 2 lugares —constante + URL—, `gemini-2.0-flash` ya no aparece en el HTML, y el mensaje propio del 404 está presente; caché SW `pos-hibrido-v38-5` sin restos de la v38.4).
- **Regresión en serie (`npm test` completo del paquete 38.5, corrido el 2026-12-08, TZ=America/Mexico_City, ~107 minutos): 162 tests, 159 pass, 0 fail, 3 en skip (Emulator).** Las suites nuevas (2 casos 404) pasaron; la regresión re-ejecutó las Fases 31 (42/42), 33 (98/98), 34 (108/108), 35 (74/74), 37 (84 pass), 38 (92 pass), 38.1 (102 pass), 38.2 (104 pass) y 38.3 (105 pass), cada una con su propio `npm test` en serie, no en paralelo. Log `~/workspace/full385.log`.
- **Emulator:** sigue en skip (bloqueo HTTP/2 conocido en esta máquina; requiere PC con Java 21).

## Qué quedó pendiente (solo lo puedes hacer tú, Gerzon)

- **Probar en el teléfono que Gemini ya responde** con tu clave guardada: abre el POS, pregúntale a Lubita algo que use Gemini (por ejemplo "Cómo estás") y verifica que ya no salga el error 404. En esta máquina no se puede probar la llamada real a Google (no hay clave y la clave nunca se escribe en el código ni en las pruebas).
- **Iniciar sesión, activar el plan Avanzado y la primera sincronización** (pendiente desde la Fase 38.4, ahora que las 6 funciones ya están desplegadas y la 38.4 está en línea).

## Datos del paquete

- HTML: `POS_HIBRIDO_DESARROLLO_FASE38.html`, SHA-256 `844b743b055c0c8595340fd9400610d46dd40894cb1d2194594e5216227aa891`, 766,424 bytes, 12,399 líneas.
- Las reglas de Firestore v31 no cambian. La clave de Gemini sigue solo en localStorage. Lubita es tu asistente — nunca se le llama de la otra forma.
